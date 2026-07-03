/**
 * Étapes de vie + phrases fun contextuelles.
 * Seuils senior/gériatrique selon l'espèce et le gabarit
 * (les grands chiens deviennent seniors plus tôt).
 */

/**
 * @param {'dog'|'cat'} species
 * @param {number} months âge de l'animal en mois
 * @param {'small'|'medium'|'large'|'giant'} [size] gabarit (chien)
 * @returns {{label: string, emoji: string}}
 */
export function lifeStage(species, months, size = 'medium') {
  const years = months / 12;
  const cat = species === 'cat';
  const big = size === 'large' || size === 'giant';
  const seniorAt = cat ? 11 : big ? 6 : 8;
  const geriAt = cat ? 15 : big ? 9 : 11;
  if (years < 1) return { label: cat ? 'Chaton' : 'Chiot', emoji: '🍼' };
  if (years < 3) return { label: 'Jeune adulte', emoji: '⚡' };
  if (years < seniorAt) return { label: 'Adulte', emoji: '💪' };
  if (years < geriAt) return { label: 'Senior', emoji: '☕' };
  return { label: 'Gériatrique', emoji: '👑' };
}

/** Tranches d'âge humain → phrases fun par espèce. {nom} = prénom ou "ton chien/chat". */
const PHRASES = [
  {
    max: 15,
    dog: [
      'Un vrai bébé — pleine d’énergie et de bêtises à venir.',
      '{nom} découvre le monde une chaussette à la fois. 🧦',
      'Tout est nouveau, tout se mâchouille. Profite, ça grandit vite !',
    ],
    cat: [
      'Un vrai bébé — griffes neuves et curiosité sans limite.',
      '{nom} découvre le monde un rideau à la fois. 🧗',
      'Stade « tornade de poils » : rien n’est à l’abri sur les étagères.',
    ],
  },
  {
    max: 25,
    dog: [
      'L’âge de faire la fête toute la nuit… enfin, de courir après la balle.',
      '{nom} est en pleine crise de la vingtaine : zoomies garantis. 🌀',
      'Jeune, fougueux, et convaincu que la laisse est une suggestion.',
    ],
    cat: [
      'L’âge de faire la fête toute la nuit… littéralement, à 4 h du matin.',
      '{nom} est en pleine crise de la vingtaine : sprint dans le couloir à minuit. 🌀',
      'Jeune adulte assumé : la gravité, c’est pour les autres.',
    ],
  },
  {
    max: 40,
    dog: [
      '{nom} est dans la fleur de l’âge. Solide et joueur !',
      'La trentaine épanouie : encore fou de la balle, mais avec du style.',
      'Un adulte accompli — mais toujours partant pour une bêtise.',
    ],
    cat: [
      '{nom} est dans la fleur de l’âge. Souple et souverain !',
      'La trentaine épanouie : chasse, sieste, contemplation. L’équilibre parfait.',
      'Un adulte accompli — qui daigne encore jouer, si le jouet en vaut la peine.',
    ],
  },
  {
    max: 55,
    dog: [
      'L’âge de la sagesse : encore vif, mais commence à apprécier la sieste.',
      '{nom} a passé le cap de la quarantaine avec panache. 🎩',
      'Moins de sprints, plus de flair : la maturité a du bon.',
    ],
    cat: [
      'L’âge de la sagesse : encore vif, mais la sieste devient un art.',
      '{nom} a passé le cap de la quarantaine avec une élégance féline. 🎩',
      'La maturité : ronrons profonds et opinions bien arrêtées.',
    ],
  },
  {
    max: 70,
    dog: [
      '{nom} a l’âge de prendre sa retraite. Les coussins deviennent sérieux.',
      'L’heure des balades tranquilles et des siestes au soleil. ☀️',
      'Retraité actif : la balle, oui, mais au ralenti et avec dignité.',
    ],
    cat: [
      '{nom} a l’âge de prendre sa retraite. Le radiateur devient stratégique.',
      'L’heure des longues siestes au soleil et des câlins choisis. ☀️',
      'Retraité de luxe : le monde peut attendre la fin de la sieste.',
    ],
  },
  {
    max: 90,
    dog: [
      'Un ancien plein de charme. Traite-le comme le trésor qu’il est. 💛',
      '{nom} a des histoires plein la truffe. Respect, doyen. 🫡',
      'Grand âge, grand cœur : chaque jour ensemble compte double.',
    ],
    cat: [
      'Un ancien plein de charme. Traite-le comme le trésor qu’il est. 💛',
      '{nom} a des histoires plein les moustaches. Respect, doyen. 🫡',
      'Grand âge, grand cœur : chaque ronron compte double.',
    ],
  },
  {
    max: Infinity,
    dog: [
      'Un record de longévité ! Chapeau bas. 🏆',
      'Record du monde ?! {nom} devrait entrer au panthéon des bons chiens. 🏆',
    ],
    cat: [
      'Un record de longévité ! Chapeau bas. 🏆',
      'Record du monde ?! {nom} a clairement plus de 9 vies. 🏆',
    ],
  },
];

/* Variante choisie une fois par session : stable pendant qu'on fait
   glisser le curseur, différente d'une visite à l'autre. */
const sessionPick = Math.random();

/**
 * @param {'dog'|'cat'} species
 * @param {number} humanAge âge humain arrondi
 * @param {string} [name] prénom de l'animal (optionnel)
 * @returns {string} phrase fun contextuelle
 */
export function funPhrase(species, humanAge, name = '') {
  const cat = species === 'cat';
  const fallback = cat ? 'ton chat' : 'ton chien';
  if (humanAge === 0) {
    return `Glisse pour découvrir l’âge réel de ${name || fallback} !`;
  }
  const bracket = PHRASES.find((p) => humanAge < p.max) || PHRASES[PHRASES.length - 1];
  const list = cat ? bracket.cat : bracket.dog;
  const raw = list[Math.floor(sessionPick * list.length)];
  const subject = name || (cat ? 'Ton chat' : 'Ton chien');
  const phrase = raw.replace('{nom}', subject);
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}
