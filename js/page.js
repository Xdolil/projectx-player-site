// =====================================================================
//  page.js : la vie de la page.
//   - thème clair / cinéma (retenu), langue (retenue) ;
//   - la mascotte qui suit la souris des yeux, cligne, et parle si on clique ;
//   - la « machine à écrire » de l'accueil ;
//   - les apparitions au défilement et les compteurs qui montent ;
//   - le message selon le système (Windows ou non).
// =====================================================================
(() => {
  // ---------- Thème ----------
  const boutonTheme = document.getElementById("theme");
  const appliquerTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("projectx_site_theme", theme);
    boutonTheme.querySelector(".icone").dataset.icone = theme === "sombre" ? "soleil" : "lune";
    Icones.appliquer(boutonTheme);
  };
  const themeSysteme = matchMedia("(prefers-color-scheme: dark)").matches ? "sombre" : "clair";
  appliquerTheme(localStorage.getItem("projectx_site_theme") || themeSysteme);
  boutonTheme.addEventListener("click", () => appliquerTheme(document.documentElement.dataset.theme === "sombre" ? "clair" : "sombre"));

  // ---------- Langue ----------
  document.getElementById("langue").addEventListener("change", (e) => Langue.appliquer(e.target.value));
  Langue.appliquer();
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- La mascotte ----------
  const mascotte = document.getElementById("mascotte");
  const bulle = document.querySelector(".bulle-bd");
  if (!reduit) {
    window.addEventListener("mousemove", (e) => {
      const miroir = document.documentElement.dir === "rtl" ? -1 : 1;
      mascotte.querySelectorAll(".pupille").forEach((p) => {
        const o = p.parentElement.getBoundingClientRect();
        const angle = Math.atan2(e.clientY - (o.top + o.height / 2), e.clientX - (o.left + o.width / 2));
        const r = o.width * 0.22;
        p.style.transform = `translate(calc(-50% + ${Math.cos(angle) * r * miroir}px), calc(-50% + ${Math.sin(angle) * r}px))`;
      });
    });
    setInterval(() => {
      mascotte.classList.add("cligne");
      setTimeout(() => mascotte.classList.remove("cligne"), 140);
    }, 3800);
  }
  let phrase = 0;
  mascotte.addEventListener("click", () => {
    const phrases = Langue.texte("hero.bulles");
    bulle.textContent = phrases[phrase++ % phrases.length];
    mascotte.classList.remove("saute");
    void mascotte.offsetWidth;
    mascotte.classList.add("saute");
  });

  // ---------- La machine à écrire ----------
  const machine = document.getElementById("machine");
  if (reduit) {
    const fixe = () => (machine.textContent = Langue.texte("hero.machine")[0]);
    fixe();
    document.addEventListener("langue", fixe);
  } else {
    let mot = 0, lettre = 0, efface = false;
    (function taper() {
      const mots = Langue.texte("hero.machine");
      const cible = mots[mot % mots.length];
      lettre += efface ? -1 : 1;
      machine.textContent = cible.slice(0, lettre);
      let pause = efface ? 35 : 70;
      if (!efface && lettre >= cible.length) { efface = true; pause = 1600; }
      if (efface && lettre <= 0) { efface = false; mot++; pause = 300; }
      setTimeout(taper, pause);
    })();
  }

  // ---------- Apparitions et compteurs ----------
  const compter = (el) => {
    const fin = Number(el.dataset.compte), dec = Number(el.dataset.decimales || 0);
    const ecrire = (v) => (el.textContent = v.toFixed(dec).replace(".", Langue.actuelle() === "en" ? "." : ",") + el.dataset.suffixe);
    if (reduit) { ecrire(fin); return; }
    const debut = performance.now();
    (function pas(t) {
      const a = Math.min(1, (t - debut) / 1400), v = fin * (1 - (1 - a) ** 3);
      ecrire(v);
      if (a < 1) requestAnimationFrame(pas);
    })(debut);
  };
  const observateur = new IntersectionObserver((entrees) => {
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("vu");
      e.target.querySelectorAll("[data-compte]").forEach(compter);
      observateur.unobserve(e.target);
    }
  }, { threshold: 0.15 });
  const observerTout = () => document.querySelectorAll(".revele:not(.vu)").forEach((el) => observateur.observe(el));
  observerTout();
  document.addEventListener("langue", observerTout); // les cartes redessinées
  document.addEventListener("langue", () => { if (reduit) document.querySelectorAll("[data-compte]").forEach(compter); });

  // ---------- Windows ou pas ? ----------
  const windows = /Windows/i.test(navigator.userAgent);
  const majOs = () => (document.getElementById("os-message").textContent = Langue.texte(windows ? "dl.windows" : "dl.autre"));
  majOs();
  document.addEventListener("langue", majOs);

  // ---------- Copier un lien d'un clic (addons, playlist IPTV) ----------
  const copier = async (contenu) => {
    try {
      await navigator.clipboard.writeText(contenu);
      return true;
    } catch {
      // Ancien navigateur ou page ouverte en file:// : copie classique.
      const zone = document.createElement("textarea");
      zone.value = contenu;
      zone.setAttribute("readonly", "");
      zone.style.position = "fixed";
      zone.style.top = "0";
      zone.style.opacity = "0";
      document.body.appendChild(zone);
      zone.focus();
      zone.select();
      zone.setSelectionRange(0, zone.value.length);
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      zone.remove();
      return ok;
    }
  };
  document.addEventListener("click", async (e) => {
    const bouton = e.target.closest("[data-copie]");
    if (!bouton) return;
    const fait = await copier(bouton.dataset.copie);
    const etiquette = bouton.querySelector(".copier-texte");
    bouton.classList.toggle("copie", fait);
    bouton.classList.toggle("echec", !fait);
    if (etiquette) {
      etiquette.textContent = Langue.texte(fait ? (bouton.dataset.cleFait || "addons.copie") : (bouton.dataset.cleEchec || "addons.copieEchec"));
    }
    clearTimeout(bouton._minuteur);
    bouton._minuteur = setTimeout(() => {
      bouton.classList.remove("copie", "echec");
      if (etiquette) etiquette.textContent = Langue.texte(bouton.dataset.cleLabel || "addons.copier");
    }, 1800);
  });
})();
