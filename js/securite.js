// =====================================================================
//  securite.js : le bloc « Version officielle » sous le bouton Télécharger.
//  On n'affiche QUE des informations vérifiables : le lien vers la release
//  GitHub, l'empreinte SHA-256 réelle de l'installateur et le lien VirusTotal.
// =====================================================================
(() => {
  const SHA256 = "6714912f9a631e018291d13969b614bb6aff85849b8d5f77e627a4f91237a273";
  const RELEASE = "https://github.com/Xdolil/projectx-player/releases/tag/v0.1.0";

  const bloc = document.getElementById("securite");

  function dessiner() {
    const t = Langue.texte;
    bloc.innerHTML = `
      <p class="badge-securise"><span class="icone" data-icone="bouclier"></span> ${t("sec.titre")}</p>
      <div class="analyses">
        <a class="analyse" href="${RELEASE}" target="_blank" rel="noopener">
          <b>GitHub</b>
          <span class="verdict">${t("sec.github")} ↗</span>
          <small>${t("sec.githubDetail")}</small>
        </a>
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
