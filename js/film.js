// =====================================================================
//  film.js : le « film » de la démo, dessiné en direct sur un canvas.
//  Un court-métrage cartoon de 90 s : la mascotte traverse collines et
//  ville, du coucher de soleil à la nuit étoilée. Pas de vidéo à
//  télécharger : tout est calculé à chaque image (60 images/s).
//  Plus une petite mélodie jouée par le navigateur (Web Audio), pour que
//  le bouton volume serve vraiment à quelque chose.
// =====================================================================
window.Film = (() => {
  const DUREE = 90;
  const logo = new Image();
  logo.src = "assets/logo.png";
  const etoiles = Array.from({ length: 90 }, (_, i) => ({ x: (i * 97) % 1000 / 1000, y: ((i * 53) % 470) / 1000, t: (i % 7) / 7 }));

  // Mélange de deux couleurs [r,g,b] (a = 0 → c1, a = 1 → c2)
  const melange = (c1, c2, a) => c1.map((v, i) => Math.round(v + (c2[i] - v) * a));
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

  function collines(ctx, w, h, decalage, hauteur, couleur, vague) {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) {
      const y = h - hauteur - Math.sin((x + decalage) / vague) * 22 - Math.sin((x + decalage) / (vague * 0.43)) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.fill();
    ctx.strokeStyle = "#141414";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  /** Dessine l'image du film à l'instant `t` (secondes). */
  function dessiner(ctx, w, h, t) {
    const nuit = Math.min(1, Math.max(0, (t - 25) / 40)); // le soir tombe doucement
    const haut = melange([255, 196, 92], [18, 20, 48], nuit);
    const bas = melange([255, 240, 200], [52, 40, 92], nuit);
    const ciel = ctx.createLinearGradient(0, 0, 0, h);
    ciel.addColorStop(0, rgb(haut));
    ciel.addColorStop(1, rgb(bas));
    ctx.fillStyle = ciel;
    ctx.fillRect(0, 0, w, h);

    // Étoiles (la nuit) et soleil / lune
    ctx.fillStyle = `rgba(255,255,230,${nuit})`;
    for (const e of etoiles) {
      const s = 1 + Math.sin(t * 3 + e.t * 6) * 0.8;
      ctx.fillRect(e.x * w, e.y * h, s * 1.6, s * 1.6);
    }
    const astre = melange([255, 160, 40], [250, 245, 220], nuit);
    ctx.fillStyle = rgb(astre);
    ctx.strokeStyle = "#141414";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.78, h * (0.22 + 0.1 * Math.sin(t / 20)), h * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Nuages qui passent
    ctx.fillStyle = `rgba(255,255,255,${0.9 - nuit * 0.6})`;
    for (let i = 0; i < 4; i++) {
      const x = ((i * 330 + t * (18 + i * 6)) % (w + 240)) - 120;
      const y = h * (0.12 + i * 0.07);
      for (const [dx, dy, r] of [[0, 0, 26], [28, -10, 30], [58, 0, 24]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Trois rangées de collines (parallaxe : les plus proches défilent plus vite)
    collines(ctx, w, h, t * 30, h * 0.36, rgb(melange([255, 159, 28], [70, 60, 120], nuit)), 140);
    const milieu = melange([255, 210, 31], [50, 70, 110], nuit);
    collines(ctx, w, h, t * 60, h * 0.24, rgb(milieu), 110);
    collines(ctx, w, h, t * 110, h * 0.12, rgb(melange([47, 191, 113], [30, 80, 70], nuit)), 90);

    // La mascotte qui rebondit
    const taille = h * 0.3;
    const saut = Math.abs(Math.sin(t * 2.6)) * h * 0.12;
    const x = w * 0.18 + Math.sin(t / 6) * w * 0.12;
    const y = h * 0.86 - taille - saut;
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(x + taille / 2, h * 0.9, taille * (0.42 - saut / h), taille * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    if (logo.complete) {
      ctx.save();
      ctx.translate(x + taille / 2, y + taille / 2);
      ctx.rotate(Math.sin(t * 2.6) * 0.12);
      ctx.drawImage(logo, -taille / 2, -taille / 2, taille, taille);
      ctx.restore();
    }
    return melange(milieu, haut, 0.35); // la couleur dominante, pour l'ambilight
  }

  // ---------- La mélodie (un petit air joyeux en boucle) ----------
  const NOTES = [0, 4, 7, 12, 7, 4, 2, 5, 9, 14, 9, 5, 4, 7, 11, 16, 11, 7, 5, 9, 12, 17, 12, 9];
  let audio = null;
  let gain = null;
  let prochaine = 0;
  let index = 0;

  function musique(enLecture, volume) {
    if (!audio && enLecture) {
      audio = new AudioContext();
      gain = audio.createGain();
      gain.connect(audio.destination);
      prochaine = audio.currentTime;
    }
    if (!audio) return;
    gain.gain.value = enLecture ? volume * 0.18 : 0;
    // On programme les notes un peu à l'avance (sinon ça grésille)
    while (enLecture && prochaine < audio.currentTime + 0.3) {
      const osc = audio.createOscillator();
      const env = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = 392 * 2 ** (NOTES[index % NOTES.length] / 12);
      env.gain.setValueAtTime(0.9, prochaine);
      env.gain.exponentialRampToValueAtTime(0.01, prochaine + 0.24);
      osc.connect(env).connect(gain);
      osc.start(prochaine);
      osc.stop(prochaine + 0.25);
      prochaine += 0.25;
      index++;
    }
    if (!enLecture) prochaine = audio.currentTime;
  }

  return { DUREE, dessiner, musique };
})();
