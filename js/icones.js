// =====================================================================
//  icones.js : les icônes Icons8 (les mêmes PNG que dans l'app).
//  Un élément <span class="icone" data-icone="play"> reçoit l'adresse de
//  son image ; le CSS la peint avec la couleur du texte (thème clair/sombre).
// =====================================================================
window.Icones = {
  appliquer(racine = document) {
    racine.querySelectorAll("[data-icone]").forEach((el) => {
      const donnees = window.ICONES?.[el.dataset.icone];
      el.style.setProperty("--src", `url("${donnees ?? `assets/icones/${el.dataset.icone}.png`}")`);
    });
  },
};
