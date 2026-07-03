/**
 * Âge Réel — application. 100 % côté client : aucune donnée envoyée.
 * Le calculateur est rendu dans #app ; le reste de la page est statique (SEO).
 */
import { dogHumanAge, DOG_MAX_MONTHS } from './lib/dogAge.js';
import { catHumanAge, CAT_MAX_MONTHS } from './lib/catAge.js';
import { lifeStage, funPhrase } from './lib/lifeStage.js';
import { generateShareImage } from './lib/shareImage.js';

const SIZES = [
  { key: 'small', label: 'Petit', weight: '< 10 kg', emojiSize: 20, param: 'petit' },
  { key: 'medium', label: 'Moyen', weight: '10–25 kg', emojiSize: 26, param: 'moyen' },
  { key: 'large', label: 'Grand', weight: '25–45 kg', emojiSize: 32, param: 'grand' },
  { key: 'giant', label: 'Géant', weight: '> 45 kg', emojiSize: 40, param: 'geant' },
];

const CHART = { maxDog: 25, maxCat: 30, X0: 46, X1: 452, Y0: 212, YH: 192, hMax: 110 };

const state = {
  species: 'dog',
  ageMonths: 36,
  size: 'medium',
  name: '',
  display: 0, // valeur animée du chiffre héros
};

// ---------- Initialisation depuis la page et l'URL ----------
state.species = document.body.dataset.species === 'cat' ? 'cat' : 'dog';
{
  const p = new URLSearchParams(location.search);
  if (p.get('espece') === 'chat') state.species = 'cat';
  else if (p.get('espece') === 'chien') state.species = 'dog';
  const mois = parseInt(p.get('mois') || '', 10);
  if (Number.isFinite(mois)) state.ageMonths = Math.max(0, Math.min(mois, maxMonths()));
  const g = SIZES.find((s) => s.param === p.get('gabarit'));
  if (g) state.size = g.key;
  const prenom = (p.get('prenom') || '').slice(0, 20);
  if (prenom) state.name = prenom;
}

function maxMonths() {
  return state.species === 'cat' ? CAT_MAX_MONTHS : DOG_MAX_MONTHS;
}
function humanAgeExact() {
  return state.species === 'cat'
    ? catHumanAge(state.ageMonths)
    : dogHumanAge(state.ageMonths, state.size);
}
function humanAge() {
  return Math.max(0, Math.round(humanAgeExact()));
}
function ageLabel() {
  const m = state.ageMonths;
  if (m < 12) return `${m} mois`;
  const yr = Math.floor(m / 12);
  const rem = m % 12;
  return `${yr} an${yr > 1 ? 's' : ''}${rem ? ` ${rem} mois` : ''}`;
}
function mythAge() {
  return Math.round((state.ageMonths / 12) * 7);
}

// ---------- Rendu initial ----------
const app = document.getElementById('app');
app.innerHTML = `
  <div class="species-toggle" role="group" aria-label="Espèce">
    <button type="button" data-species-btn="dog" aria-pressed="false">
      <span class="emoji" aria-hidden="true">🐶</span><span class="lbl">Chien</span>
    </button>
    <button type="button" data-species-btn="cat" aria-pressed="false">
      <span class="emoji" aria-hidden="true">🐱</span><span class="lbl">Chat</span>
    </button>
  </div>

  <div class="card">
    <div class="age-head">
      <label class="field-label" for="age-slider">Son âge</label>
      <span class="age-value" id="age-value">3 ans</span>
    </div>
    <div class="steppers">
      <div class="stepper">
        <button type="button" class="step-btn" id="dec-year" aria-label="Moins un an">–</button>
        <div class="num"><div class="val" id="years-val">3</div><div class="unit">ANS</div></div>
        <button type="button" class="step-btn" id="inc-year" aria-label="Plus un an">+</button>
      </div>
      <div class="stepper">
        <button type="button" class="step-btn" id="dec-month" aria-label="Moins un mois">–</button>
        <div class="num"><div class="val" id="months-val">0</div><div class="unit">MOIS</div></div>
        <button type="button" class="step-btn" id="inc-month" aria-label="Plus un mois">+</button>
      </div>
    </div>
    <input type="range" id="age-slider" min="0" max="300" step="1" value="36"
      aria-label="Âge de l'animal en mois">
    <div class="slider-scale"><span>naissance</span><span id="slider-max-label">25 ans</span></div>
  </div>

  <div class="size-picker" id="size-picker">
    <span class="field-label" id="size-label">Son gabarit</span>
    <div class="size-grid" role="group" aria-labelledby="size-label">
      ${SIZES.map((s) => `
        <button type="button" data-size-btn="${s.key}" aria-pressed="false">
          <span class="emoji" aria-hidden="true" style="font-size:${s.emojiSize}px">🐕</span>
          <span class="lbl">${s.label}</span>
          <span class="kg">${s.weight}</span>
        </button>`).join('')}
    </div>
  </div>

  <div class="hero-result">
    <div class="watermark" aria-hidden="true" id="pet-emoji">🐶</div>
    <div class="kicker">En âge humain</div>
    <div class="figure" aria-live="polite">
      <span class="big" id="human-age">0</span>
      <span class="unit">ans</span>
    </div>
    <div class="stage"><span class="emoji" id="stage-emoji">🍼</span> <span id="stage-label">Chiot</span></div>
    <p class="phrase" id="fun-phrase"></p>
  </div>

  <div class="card share-card">
    <div class="name-field">
      <label class="field-label" for="pet-name">Prénom de l'animal <span style="font-weight:600;color:var(--ghost)">(optionnel)</span></label>
      <input type="text" id="pet-name" maxlength="20" autocomplete="off"
        placeholder="Rex, Mia, Caramel…">
    </div>
    <div class="share-actions">
      <button type="button" class="btn btn-primary" id="btn-share">📤 Partager</button>
      <button type="button" class="btn btn-secondary" id="btn-copy">🔗 Copier le lien</button>
    </div>
    <p class="privacy-note">
      Image générée sur ton appareil —
      <a href="#" id="dl-square" style="color:var(--muted)">carré</a> ·
      <a href="#" id="dl-story" style="color:var(--muted)">story</a>.
      100 % privé : rien n'est envoyé, tout se calcule ici.
    </p>
  </div>

  <div class="myth-card">
    <div class="emoji" aria-hidden="true">🤥</div>
    <div class="body">
      <div class="caption">Le vieux mythe « 1 an = 7 ans » dirait</div>
      <div class="verdict"><s><span id="myth-value">21</span> ans</s> <span class="faux">— c'est faux !</span></div>
    </div>
  </div>

  <div class="curve-card">
    <div class="title">La courbe du vieillissement</div>
    <div class="subtitle">Âge de l'animal (bas) → âge humain (hauteur). Le point, c'est le tien.</div>
    <svg viewBox="0 0 460 250" role="img" aria-label="Courbe de conversion âge animal vers âge humain">
      <line x1="46" y1="20" x2="46" y2="212" stroke="#EFE3D2" stroke-width="2"/>
      <line x1="46" y1="212" x2="452" y2="212" stroke="#EFE3D2" stroke-width="2"/>
      <text x="8" y="26" font-family="Nunito" font-size="12" font-weight="700" fill="#C4B29A">100</text>
      <text x="14" y="120" font-family="Nunito" font-size="12" font-weight="700" fill="#C4B29A">50</text>
      <text x="24" y="216" font-family="Nunito" font-size="12" font-weight="700" fill="#C4B29A">0</text>
      <polyline id="myth-line" fill="none" stroke="#E86A5A" stroke-width="2.5" stroke-dasharray="6 6" opacity="0.55" stroke-linecap="round"/>
      <polyline id="sci-line" fill="none" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle id="cur-dot" r="9" fill="var(--accent)" stroke="#fff" stroke-width="4"/>
      <text x="230" y="240" font-family="Nunito" font-size="12" font-weight="700" fill="#C4B29A" text-anchor="middle">âge de l'animal (années) →</text>
    </svg>
    <div class="curve-legend">
      <span class="sci"><span class="swatch"></span>Science (méthylation ADN)</span>
      <span class="myth"><span class="swatch"></span>Mythe des 7 ans</span>
    </div>
  </div>
`;

const $ = (id) => document.getElementById(id);
const el = {
  speciesBtns: app.querySelectorAll('[data-species-btn]'),
  sizeBtns: app.querySelectorAll('[data-size-btn]'),
  ageValue: $('age-value'),
  yearsVal: $('years-val'),
  monthsVal: $('months-val'),
  slider: $('age-slider'),
  sliderMaxLabel: $('slider-max-label'),
  sizePicker: $('size-picker'),
  petEmoji: $('pet-emoji'),
  humanAgeEl: $('human-age'),
  stageEmoji: $('stage-emoji'),
  stageLabel: $('stage-label'),
  phrase: $('fun-phrase'),
  mythValue: $('myth-value'),
  mythLine: $('myth-line'),
  sciLine: $('sci-line'),
  dot: $('cur-dot'),
  petName: $('pet-name'),
};

// ---------- Animation count-up (~0,8 s) ----------
let raf = 0;
function animateTo(target) {
  cancelAnimationFrame(raf);
  const from = state.display;
  const dur = 800;
  const t0 = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    state.display = from + (target - from) * ease(p);
    el.humanAgeEl.textContent = String(Math.round(state.display));
    if (p < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// ---------- Courbe SVG ----------
function chartPoints(myth) {
  const maxAge = state.species === 'cat' ? CHART.maxCat : CHART.maxDog;
  const pts = [];
  for (let m = 0; m <= maxAge * 12; m += 3) {
    const y = m / 12;
    const h = myth
      ? y * 7
      : state.species === 'cat'
        ? catHumanAge(m)
        : dogHumanAge(m, state.size);
    const px = CHART.X0 + (y / maxAge) * (CHART.X1 - CHART.X0);
    const py = CHART.Y0 - (Math.min(h, CHART.hMax) / 100) * CHART.YH;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

// ---------- Rendu (mises à jour ciblées, temps réel) ----------
let lastHuman = -1;
let firstRender = true;

function render() {
  const cat = state.species === 'cat';
  document.body.dataset.species = state.species;

  el.speciesBtns.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.speciesBtn === state.species)));
  el.sizePicker.hidden = cat;
  el.sizeBtns.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.sizeBtn === state.size)));

  el.slider.max = String(maxMonths());
  el.slider.value = String(state.ageMonths);
  el.sliderMaxLabel.textContent = cat ? '30 ans' : '25 ans';
  el.ageValue.textContent = ageLabel();
  el.yearsVal.textContent = String(Math.floor(state.ageMonths / 12));
  el.monthsVal.textContent = String(state.ageMonths % 12);

  const h = humanAge();
  const stage = lifeStage(state.species, state.ageMonths, state.size);
  el.petEmoji.textContent = cat ? '🐱' : '🐶';
  el.stageEmoji.textContent = stage.emoji;
  el.stageLabel.textContent = stage.label;
  el.phrase.textContent = funPhrase(state.species, h, state.name.trim());
  el.mythValue.textContent = String(mythAge());

  if (h !== lastHuman) {
    lastHuman = h;
    animateTo(h);
    if (firstRender) {
      firstRender = false;
      el.stageEmoji.classList.add('wiggle');
      el.stageEmoji.addEventListener('animationend', () => el.stageEmoji.classList.remove('wiggle'), { once: true });
    }
  }

  el.mythLine.setAttribute('points', chartPoints(true));
  el.sciLine.setAttribute('points', chartPoints(false));
  const maxAge = cat ? CHART.maxCat : CHART.maxDog;
  const y = state.ageMonths / 12;
  el.dot.setAttribute('cx', (CHART.X0 + (y / maxAge) * (CHART.X1 - CHART.X0)).toFixed(1));
  el.dot.setAttribute('cy', (CHART.Y0 - (Math.min(humanAgeExact(), CHART.hMax) / 100) * CHART.YH).toFixed(1));

  syncUrl();
}

// ---------- URL partageable (replaceState débouncé : Safari limite la fréquence) ----------
let urlTimer = 0;
function syncUrl() {
  clearTimeout(urlTimer);
  urlTimer = setTimeout(() => {
    const p = new URLSearchParams();
    const preset = document.body.dataset.presetSpecies; // 'dog' | 'cat' | absent (index)
    if (!preset || preset !== state.species) {
      p.set('espece', state.species === 'cat' ? 'chat' : 'chien');
    }
    p.set('mois', String(state.ageMonths));
    if (state.species === 'dog' && state.size !== 'medium') {
      p.set('gabarit', SIZES.find((s) => s.key === state.size).param);
    }
    try {
      history.replaceState(null, '', `${location.pathname}?${p}`);
    } catch { /* quota replaceState atteint : l'URL sera resynchronisée au prochain appel */ }
  }, 250);
}

// ---------- Événements ----------
el.speciesBtns.forEach((b) =>
  b.addEventListener('click', () => {
    state.species = b.dataset.speciesBtn;
    state.ageMonths = Math.min(state.ageMonths, maxMonths());
    render();
  }));

el.sizeBtns.forEach((b) =>
  b.addEventListener('click', () => {
    state.size = b.dataset.sizeBtn;
    render();
  }));

let lastYear = Math.floor(state.ageMonths / 12);
el.slider.addEventListener('input', () => {
  state.ageMonths = parseInt(el.slider.value, 10) || 0;
  const yr = Math.floor(state.ageMonths / 12);
  if (yr !== lastYear && navigator.vibrate) navigator.vibrate(8); // retour haptique
  lastYear = yr;
  render();
});

const bump = (delta) => () => {
  state.ageMonths = Math.max(0, Math.min(maxMonths(), state.ageMonths + delta));
  render();
};
$('inc-year').addEventListener('click', bump(12));
$('dec-year').addEventListener('click', bump(-12));
$('inc-month').addEventListener('click', bump(1));
$('dec-month').addEventListener('click', bump(-1));

el.petName.value = state.name;
el.petName.addEventListener('input', () => {
  state.name = el.petName.value;
  render();
});

// ---------- Partage ----------
const toast = document.getElementById('toast');
let toastTimer = 0;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function siteHost() {
  return /^https?:$/.test(location.protocol) ? location.host : 'age-reel.app';
}
function shareText() {
  const who = state.name.trim() || (state.species === 'cat' ? 'Mon chat' : 'Mon chien');
  return `${who} a ${humanAge()} ans en âge humain 🤯 (et non ${mythAge()} ans comme le dit le mythe des 7 ans !)`;
}
async function buildImage(format) {
  const stage = lifeStage(state.species, state.ageMonths, state.size);
  return generateShareImage({
    species: state.species,
    name: state.name,
    humanAge: humanAge(),
    ageLabel: ageLabel(),
    mythAge: mythAge(),
    stageLabel: stage.label,
    stageEmoji: stage.emoji,
    siteUrl: siteHost(),
    format,
  });
}
function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.href);
    showToast('Lien copié ! 🐾');
  } catch {
    showToast(location.href);
  }
}

$('btn-share').addEventListener('click', async () => {
  const data = { title: 'Âge Réel', text: shareText(), url: location.href };
  try {
    const blob = await buildImage('square');
    const file = new File([blob], 'age-reel.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ ...data, files: [file] });
      return;
    }
    if (navigator.share) {
      await navigator.share(data);
      return;
    }
    downloadBlob(blob, 'age-reel.png');
    await copyLink();
  } catch (err) {
    if (err && err.name === 'AbortError') return; // partage annulé
    await copyLink();
  }
});
$('btn-copy').addEventListener('click', copyLink);
$('dl-square').addEventListener('click', async (e) => {
  e.preventDefault();
  downloadBlob(await buildImage('square'), 'age-reel-1080x1080.png');
});
$('dl-story').addEventListener('click', async (e) => {
  e.preventDefault();
  downloadBlob(await buildImage('story'), 'age-reel-1080x1920.png');
});

// ---------- Emplacements pub (fermables) ----------
document.querySelectorAll('[data-ad-close]').forEach((btn) =>
  btn.addEventListener('click', () => btn.closest('[data-ad]').remove()));

// ---------- PWA ----------
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* hors-ligne indisponible, sans gravité */ });
  });
}

render();
