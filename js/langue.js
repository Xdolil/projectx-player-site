// =====================================================================
//  langue.js : les 4 langues du site (comme dans l'app).
//  Chaque élément <… data-t="cle"> reçoit son texte ; l'arabe passe le
//  site de droite à gauche. Les fonctions, les addons et la FAQ sont dessinés ici.
// =====================================================================
window.Langue = (() => {
  let langue = localStorage.getItem("projectx_site_langue") || "en";

  /** Le texte d'une clé dans la langue choisie (l'anglais sert de secours). */
  const texte = (cle) => TEXTES[langue]?.[cle] ?? TEXTES.en[cle] ?? cle;

  // Les addons du guide « Best Stremio Addons » : les adresses restent les
  // mêmes dans les 4 langues, seuls les textes changent.
  const ADDONS = [
    { nom: "Torrentio", icone: "torrent", cat: "addons.catStreaming", desc: "addon.torrentio", manifest: "https://torrentio.strem.fun/manifest.json", config: "https://torrentio.strem.fun/configure" },
    { nom: "AIOStreams", icone: "addons", cat: "addons.catStreaming", desc: "addon.aiostreams", config: "https://aiostreams.elfhosted.com/configure" },
    { nom: "Comet", icone: "hasard", cat: "addons.catStreaming", desc: "addon.comet", manifest: "https://comet.elfhosted.com/manifest.json", config: "https://comet.elfhosted.com/configure" },
    { nom: "MediaFusion", icone: "tele", cat: "addons.catStreaming", desc: "addon.mediafusion", manifest: "https://mediafusion.elfhosted.com/manifest.json", config: "https://mediafusion.elfhosted.com/configure" },
    { nom: "Peerflix", icone: "liens", cat: "addons.catStreaming", desc: "addon.peerflix", manifest: "https://peerflix.mov/manifest.json", config: "https://peerflix.mov/configure" },
    { nom: "AIOMetadata", icone: "bande-annonce", cat: "addons.catCatalogues", desc: "addon.aiometadata", config: "https://aiometadata.elfhosted.com/configure" },
    { nom: "Streaming Catalogs", icone: "grille", cat: "addons.catCatalogues", desc: "addon.streamingCatalogs", manifest: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/manifest.json" },
    { nom: "Anime Kitsu", icone: "coeur", cat: "addons.catCatalogues", desc: "addon.animeKitsu", manifest: "https://anime-kitsu.strem.fun/manifest.json" },
    { nom: "Torrent Catalogs", icone: "playlist", cat: "addons.catCatalogues", desc: "addon.torrentCatalogs", manifest: "https://torrent-catalogs.strem.fun/manifest.json" },
    { nom: "OpenSubtitles v3", icone: "sous-titres", cat: "addons.catSousTitres", desc: "addon.opensubtitles", manifest: "https://opensubtitles-v3.strem.io/manifest.json" },
    { nom: "SubSense", icone: "recherche", cat: "addons.catSousTitres", desc: "addon.subsense", page: "https://stremio-addons.net/addons/subsense" },
  ];

  const lienAddon = (url, cle, nom) => `
    <span class="lien-copie">
      <a href="${url}" target="_blank" rel="noopener" aria-label="${texte(cle)} — ${nom}">${texte(cle)}</a>
      <button type="button" class="bouton-copie" data-copie="${url}" data-cle-label="addons.copier" data-cle-fait="addons.copie" data-cle-echec="addons.copieEchec" aria-label="${texte("addons.copier")} — ${texte(cle)} — ${nom}">
        <span class="icone" data-icone="coller"></span>
        <span class="copier-texte" aria-live="polite">${texte("addons.copier")}</span>
      </button>
    </span>`;

  function addons() {
    document.getElementById("grille-addons").innerHTML = ADDONS
      .map((a, i) => {
        const liens = [
          a.manifest && lienAddon(a.manifest, "addons.manifest", a.nom),
          a.config && lienAddon(a.config, "addons.configurer", a.nom),
          a.page && lienAddon(a.page, "addons.page", a.nom),
        ].filter(Boolean).join("");
        return `
        <article class="fonction revele" style="--i:${i}">
          <span class="fonction-icone"><span class="icone" data-icone="${a.icone}"></span></span>
          <p class="addon-categorie">${texte(a.cat)}</p>
          <h3>${a.nom}</h3><p>${texte(a.desc)}</p>
          <p class="addon-liens">${liens}</p>
        </article>`;
      })
      .join("");
  }

  function fonctions() {
    document.getElementById("grille-fonctions").innerHTML = texte("fonctions.liste")
      .map(([icone, titre, description], i) => `
        <article class="fonction revele" style="--i:${i}">
          <span class="fonction-icone"><span class="icone" data-icone="${icone}"></span></span>
          <h3>${titre}</h3><p>${description}</p>
        </article>`)
      .join("");
  }

  function faq() {
    document.getElementById("liste-faq").innerHTML = texte("faq.liste")
      .map(([q, r]) => `<details class="question revele"><summary>${q}</summary><p>${r}</p></details>`)
      .join("");
  }

  function appliquer(nouvelle = langue) {
    langue = nouvelle;
    localStorage.setItem("projectx_site_langue", langue);
    document.documentElement.lang = langue;
    document.documentElement.dir = langue === "ar" ? "rtl" : "ltr";
    document.title = texte("page.titre");
    document.querySelector('meta[name="description"]').content = texte("page.description");
    document.getElementById("langue").value = langue;
    document.querySelectorAll("[data-t]").forEach((el) => {
      const valeur = texte(el.dataset.t);
      if (typeof valeur === "string") el.textContent = valeur;
    });
    document.querySelectorAll("[data-t-aria]").forEach((el) => el.setAttribute("aria-label", texte(el.dataset.tAria)));
    fonctions();
    addons();
    faq();
    Icones.appliquer();
    document.dispatchEvent(new CustomEvent("langue"));
  }

  return { texte, appliquer, actuelle: () => langue };
})();
