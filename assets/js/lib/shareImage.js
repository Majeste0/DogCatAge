/**
 * Génération de l'image de partage — Canvas API côté client, aucun service
 * externe. Formats : carré 1080×1080 (feed) et story 1080×1920.
 */

const THEMES = {
  dog: { from: '#FDB33A', to: '#F97362', emoji: '🐶' },
  cat: { from: '#A78BFA', to: '#8B6FE0', emoji: '🐱' },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * @param {object} opts
 * @param {'dog'|'cat'} opts.species
 * @param {string} [opts.name] prénom de l'animal
 * @param {number} opts.humanAge âge humain arrondi
 * @param {string} opts.ageLabel ex. « 4 ans » ou « 4 ans 3 mois »
 * @param {number} opts.mythAge âge selon le mythe des 7 ans
 * @param {string} opts.stageLabel ex. « Adulte »
 * @param {string} opts.stageEmoji
 * @param {string} opts.siteUrl URL affichée en bas de l'image
 * @param {'square'|'story'} [opts.format]
 * @returns {Promise<Blob>} PNG
 */
export async function generateShareImage(opts) {
  const { species, name, humanAge, ageLabel, mythAge, stageLabel, stageEmoji, siteUrl } = opts;
  const story = opts.format === 'story';
  const W = 1080;
  const H = story ? 1920 : 1080;
  const t = THEMES[species] || THEMES.dog;

  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch { /* fontes système en secours */ }
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Fond dégradé de marque
  const grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
  grad.addColorStop(0, t.from);
  grad.addColorStop(1, t.to);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Emoji filigrane
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.font = '520px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t.emoji, W - 130, story ? 480 : 320);
  ctx.restore();

  const cx = W / 2;
  // Positions verticales (baselines) par format
  const P = story
    ? { brand: 240, subject: 620, number: 1030, numberSize: 430, unit: 1160, badge: 1240, myth: 1450, url: 1740 }
    : { brand: 120, subject: 240, number: 620, numberSize: 380, unit: 740, badge: 795, myth: 975, url: 1042 };
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';

  // Marque
  ctx.font = '600 64px "Fredoka", "Nunito", sans-serif';
  ctx.fillText('🐾 Âge Réel', cx, P.brand);

  // Ligne d'accroche : « Rex a » / « Mon chien a »
  const subject = (name && name.trim())
    ? `${name.trim()} a`
    : species === 'cat' ? 'Mon chat a' : 'Mon chien a';
  ctx.font = '800 76px "Nunito", sans-serif';
  ctx.fillText(subject, cx, P.subject);

  // Chiffre géant
  ctx.font = `700 ${P.numberSize}px "Fredoka", "Nunito", sans-serif`;
  ctx.fillText(String(humanAge), cx, P.number);
  ctx.font = '500 88px "Fredoka", "Nunito", sans-serif';
  ctx.fillText('ans en âge humain 🤯', cx, P.unit);

  // Badge étape de vie
  const badge = `${stageEmoji} ${stageLabel} · ${ageLabel} en âge ${species === 'cat' ? 'chat' : 'chien'}`;
  ctx.font = '800 42px "Nunito", sans-serif';
  const bw = ctx.measureText(badge).width + 90;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, cx - bw / 2, P.badge, bw, 94, 47);
  ctx.fill();
  ctx.restore();
  ctx.fillText(badge, cx, P.badge + 61);

  // Comparatif mythe
  ctx.font = '700 42px "Nunito", sans-serif';
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillText(`Le mythe des « 7 ans » dirait ${mythAge} ans — c'est faux !`, cx, P.myth);
  ctx.restore();

  // URL du site
  ctx.font = '800 46px "Nunito", sans-serif';
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillText(siteUrl, cx, P.url);
  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob a échoué'))), 'image/png');
  });
}
