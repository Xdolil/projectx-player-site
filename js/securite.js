// =====================================================================
//  securite.js : le bloc « Fichier vérifié » sous le bouton Télécharger.
//  On n'affiche QUE des analyses réellement faites.
// =====================================================================
(() => {
  const SHA256 = "4a3e93665fe9ba2e24351ab58f609e7f950015044e7a9304cd58c303d9bf34e2";
  const ANALYSES = {
    // Analyse locale ESET (ecls, mode strict : virus + applications indésirables
    // ou dangereuses), installateur : 21 éléments, 0 menace.
    eset: { date: "2026-12-10", elements: 21, detections: 0 },
  };

  const bloc = document.getElementById("securite");
  const date = (iso) => new Date(iso).toLocaleDateString(Langue.actuelle(), { day: "numeric", month: "long", year: "numeric" });

  function dessiner() {
    const t = Langue.texte;
    const e = ANALYSES.eset;
    bloc.innerHTML = `
      <p class="badge-securise"><span class="icone" data-icone="bouclier"></span> ${t("sec.titre")}</p>
      <div class="analyses">
        <div class="analyse ok">
          <b>ESET</b>
          <span class="verdict">✔ ${e.detections} ${t("sec.menace")}</span>
          <small>${t("sec.esetDetail").replace("{n}", e.elements)} · ${date(e.date)}</small>
        </div>
        <a class="analyse" href="https://www.virustotal.com/gui/file/${SHA256}" target="_blank" rel="noopener">
          <b>VirusTotal</b>
          <span class="verdict">${t("sec.vtVoir")} ↗</span>
          <small>SHA-256 · ${SHA256.slice(0, 12).toUpperCase()}…</small>
        </a>
      </div>
      <p class="empreinte">${t("sec.empreinte")} <code>${SHA256.toUpperCase()}</code></p>`;
    Icones.appliquer(bloc);
  }
  document.addEventListener("langue", dessiner);
})();
