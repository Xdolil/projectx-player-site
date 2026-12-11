// =====================================================================
//  lecteur.js : la copie interactive du lecteur de ProjectX Player.
//  Mêmes boutons jaunes, mêmes icônes Icons8, même barre jaune, même
//  « ambilight » (la lueur autour qui prend la couleur du film).
//  Tout marche : lecture/pause, ±10 s, barre de temps, volume, sous-titres
//  personnalisables, plein écran, et la démo « connexion lente ».
// =====================================================================
(() => {
  const racine = document.getElementById("lecteur-demo");
  const ic = (nom) => `<span class="icone" data-icone="${nom}"></span>`;
  racine.innerHTML = `
    <div class="ambilight"></div>
    <div class="lecteur" tabindex="0" data-t-aria="demo.lecteur">
      <canvas></canvas>
      <div class="lecteur-haut">
        <span class="lecteur-titre">LE VOYAGE DE X</span>
        <span class="pastille-mode">${ic("torrent")} TORRENT</span>
        <span class="pastille-mode stats"></span>
      </div>
      <div class="sous-titres"><span></span></div>
      <div class="bulle-osd"></div>
      <div class="alerte" role="alert" hidden><span data-t="demo.alerte"></span><button class="bouton-icone mini" data-action="fermer-alerte" data-t-aria="demo.fermerAlerte">${ic("fermer")}</button></div>
      <div class="menu-st" id="menu-st" hidden>
        <p><b data-t="demo.taille"></b><input type="range" min="60" max="180" value="100" data-st="taille" data-t-aria="demo.taille" /></p>
        <p><b data-t="demo.couleur"></b>${[["#ffffff", "demo.couleurBlanche"], ["#ffd21f", "demo.couleurJaune"], ["#9be7ff", "demo.couleurBleue"], ["#ff9f1c", "demo.couleurOrange"]].map(([c, cle]) => `<button type="button" class="pastille-couleur" style="background:${c}" data-couleur="${c}" data-t-aria="${cle}"></button>`).join("")}</p>
        <p><b data-t="demo.fond"></b><input type="range" min="0" max="100" value="45" data-st="fond" data-t-aria="demo.fond" /></p>
      </div>
      <div class="lecteur-controles">
        <input class="barre-temps" type="range" min="0" max="${Film.DUREE}" step="0.1" value="0" data-t-aria="demo.barre" />
        <div class="ligne-controles">
          <button class="bouton-icone" data-action="lecture" data-t-aria="demo.lecture">${ic("play")}</button>
          <button class="bouton-icone" data-action="recul" data-t-aria="demo.recul">${ic("recul")}</button>
          <button class="bouton-icone" data-action="avance" data-t-aria="demo.avance">${ic("avance")}</button>
          <span class="temps">00:00 / 01:30</span>
          <span class="espace"></span>
          <button class="bouton-icone" data-action="muet" data-t-aria="demo.muet">${ic("volume")}</button>
          <input class="volume" type="range" min="0" max="100" value="70" data-t-aria="demo.volume" />
          <button class="bouton-icone" data-action="sous-titres" data-t-aria="demo.sousTitresBouton" aria-expanded="false" aria-controls="menu-st">${ic("sous-titres")}</button>
          <button class="bouton-icone" data-action="plein-ecran" data-t-aria="demo.pleinEcran">${ic("plein-ecran")}</button>
        </div>
      </div>
    </div>
    <div class="sous-lecteur">
      <button class="bouton bouton-blanc" data-action="lente">${ic("torrent")} <span data-t="demo.simuler"></span></button>
      <span class="petit-texte" data-t="demo.astuce"></span>
    </div>`;

  const $ = (s) => racine.querySelector(s);
  const lecteur = $(".lecteur"), canvas = $("canvas"), ctx = canvas.getContext("2d");
  const barre = $(".barre-temps"), volume = $(".volume"), temps = $(".temps"), bulle = $(".bulle-osd");
  const st = $(".sous-titres span"), stats = $(".stats"), ambilight = $(".ambilight");
  let t = 0, enLecture = false, muet = false, dernier = performance.now(), lent = false;
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function montrer(texte) {
    bulle.textContent = texte;
    bulle.classList.remove("visible");
    void bulle.offsetWidth; // relance l'animation
    bulle.classList.add("visible");
  }
  function basculer() {
    enLecture = !enLecture;
    $('[data-action="lecture"] .icone').dataset.icone = enLecture ? "pause" : "play";
    Icones.appliquer(racine);
    montrer(enLecture ? "▶" : "⏸");
    if (reduit) {
      if (enLecture) relancer();
      else { cancelAnimationFrame(raf); raf = 0; dessiner(performance.now()); }
    }
  }
  function sauter(s) {
    t = Math.min(Film.DUREE, Math.max(0, t + s));
    montrer(s > 0 ? `⏩ +${s} s` : `⏪ ${s} s`);
    redessiner();
  }

  racine.addEventListener("click", (e) => {
    const action = e.target.closest("[data-action]")?.dataset.action;
    const couleur = e.target.closest("[data-couleur]")?.dataset.couleur;
    if (couleur) st.style.color = couleur;
    if (action === "lecture") basculer();
    if (action === "recul") sauter(-10);
    if (action === "avance") sauter(10);
    if (action === "muet") { muet = !muet; montrer(muet ? "🔇" : `🔊 ${volume.value} %`); }
    if (action === "sous-titres") {
      const menu = $(".menu-st");
      menu.hidden = !menu.hidden;
      $('[data-action="sous-titres"]').setAttribute("aria-expanded", String(!menu.hidden));
    }
    if (action === "plein-ecran") document.fullscreenElement ? document.exitFullscreen() : lecteur.requestFullscreen();
    if (action === "fermer-alerte") $(".alerte").hidden = true;
    if (action === "lente") { lent = !lent; $(".alerte").hidden = !lent; if (lent) montrer("🐢"); }
  });
  canvas.addEventListener("click", basculer);
  barre.addEventListener("input", () => { t = Number(barre.value); redessiner(); });
  volume.addEventListener("input", () => { muet = false; montrer(`🔊 ${volume.value} %`); });
  document.addEventListener("langue", redessiner);
  document.addEventListener("fullscreenchange", redessiner);
  addEventListener("resize", redessiner);
  $('[data-st="taille"]').addEventListener("input", (e) => (st.style.fontSize = `${e.target.value}%`));
  $('[data-st="fond"]').addEventListener("input", (e) => (st.style.background = `rgba(0,0,0,${e.target.value / 100})`));
  lecteur.addEventListener("keydown", (e) => {
    if (e.target !== lecteur) return; // les boutons et curseurs gardent leurs touches
    if (e.code === "Space") { e.preventDefault(); basculer(); }
    if (e.code === "ArrowRight") sauter(10);
    if (e.code === "ArrowLeft") sauter(-10);
  });

  // La boucle d'animation : avance le temps, dessine, met tout à jour.
  // En mode « moins d'animations », une seule image est dessinée et la
  // lecture ne démarre que si l'utilisateur appuie sur ▶.
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  function dessiner(maintenant) {
    const dt = Math.min(0.1, (maintenant - dernier) / 1000);
    dernier = maintenant;
    if (enLecture) t = (t + dt * (lent ? 0.35 : 1)) % Film.DUREE;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    const [r, g, b] = Film.dessiner(ctx, w, h, t);
    Film.musique(enLecture, muet ? 0 : volume.value / 100);
    barre.value = t;
    barre.style.setProperty("--rempli", `${(t / Film.DUREE) * 100}%`);
    temps.textContent = `${fmt(t)} / ${fmt(Film.DUREE)}`;
    const lignes = Langue.texte("demo.sousTitres");
    st.textContent = lignes[Math.floor(t / 7.5) % lignes.length];
    const v = lent ? 0.4 + Math.random() * 0.3 : 21 + Math.sin(maintenant / 900) * 3;
    stats.textContent = `${v.toFixed(1)} Mo/s · ${lent ? 1 : 10 + Math.round(Math.sin(maintenant / 3000) * 2)} ${Langue.texte("demo.pairs")}`;
    // Ambilight : la couleur dominante du film, en lueur derrière le lecteur
    ambilight.style.background = `rgb(${r},${g},${b})`;
  }
  function image(maintenant) {
    raf = 0;
    if (visible) dessiner(maintenant);
    if (!reduit || enLecture) raf = requestAnimationFrame(image);
  }
  function relancer() { if (!raf) raf = requestAnimationFrame(image); }
  function redessiner() { if (!raf) dessiner(performance.now()); }

  if (reduit) dessiner(performance.now()); else relancer();
})();
