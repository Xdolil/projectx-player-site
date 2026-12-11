// =====================================================================
//  outils.js : les deux petites expériences interactives du site.
//   1. « Ta connexion suffit-elle ? » : comme le test de connexion de
//      l'app, on compare ton débit à celui dont chaque qualité a besoin.
//   2. Le Garde-place : un disque virtuel où le cache rétrécit tout seul
//      pour garder 10 Go libres (la vraie règle de l'app).
// =====================================================================
(() => {
  // ---------- 1. Le calculateur de connexion ----------
  const debit = document.getElementById("debit");
  const debitTexte = document.getElementById("debit-texte");
  const qualites = document.getElementById("qualites");

  // Le curseur est « logarithmique » : 1 à 1000 Mbit/s sur une seule barre.
  const mbps = () => Math.round(Math.exp((Number(debit.value) / 1000) * Math.log(1000)));

  function connexion() {
    const v = mbps();
    debitTexte.textContent = `${v} Mbit/s`;
    qualites.innerHTML = Langue.texte("connexion.qualites")
      .map(([nom, besoin]) => {
        // Marge de 30 % (comme l'app) : en dessous, ça risque de couper.
        const etat = v >= besoin * 1.3 ? "ok" : v >= besoin ? "limite" : "non";
        const pct = Math.min(100, (v / (besoin * 1.3)) * 100);
        return `<div class="qualite ${etat}">
          <div class="qualite-haut"><b>${nom}</b><span>${Langue.texte(`connexion.${etat}`)}</span></div>
          <div class="jauge"><span style="width:${pct}%"></span></div>
          <small>${besoin} Mbit/s</small>
        </div>`;
      })
      .join("");
  }
  debit.value = 566; // ≈ 50 Mbit/s au départ
  debit.addEventListener("input", connexion);

  // ---------- 2. Le Garde-place ----------
  const TOTAL = 100; // un disque de 100 Go, pour l'exemple
  const MARGE = 10;
  const CACHE_MAX = 12; // la limite choisie dans les réglages
  const libre = document.getElementById("libre");
  const disque = document.getElementById("disque");
  const message = document.getElementById("garde-message");

  function gardePlace() {
    const l = Number(libre.value);
    // Sans le gardien, le cache occuperait CACHE_MAX ; avec lui, il cède la place manquante.
    const manque = Math.max(0, MARGE - l);
    const cache = Math.max(0, CACHE_MAX - manque);
    const libreReel = l + (CACHE_MAX - cache);
    const autres = TOTAL - cache - libreReel;
    const [elAutres, elCache, elMarge] = disque.children;
    elAutres.style.width = `${autres}%`;
    elCache.style.width = `${cache}%`;
    elMarge.style.width = `${MARGE}%`;
    elCache.textContent = cache >= 3 ? `${cache} Go` : "";
    const rendu = CACHE_MAX - cache;
    document.getElementById("libre-texte").textContent =
      Langue.texte("garde.libre").replace("{n}", libreReel) + (rendu > 0 ? Langue.texte("garde.rendu").replace("{n}", rendu) : "");
    message.textContent = Langue.texte(manque > 0 ? "garde.serre" : "garde.ok");
    message.classList.toggle("serre", manque > 0);
  }
  libre.addEventListener("input", gardePlace);

  document.addEventListener("langue", () => {
    connexion();
    gardePlace();
  });
})();
