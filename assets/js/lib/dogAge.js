/**
 * Âge humain d'un chien — formule scientifique UC San Diego 2020
 * (méthylation ADN, Wang et al., Cell Systems) :
 *
 *   âge_humain = 16 × ln(âge_chien_en_années) + 31   (chien ≥ 1 an)
 *
 * Pour les chiots < 1 an la formule log diverge : interpolation linéaire
 * par morceaux entre points de référence (0 → 0, 2 mois → 3, 6 mois → 10,
 * 12 mois → 31, raccord exact avec la formule log à 1 an).
 *
 * Correctif gabarit (la formule ADN a été établie sur des Labradors) :
 * après 5 ans, les grands chiens vieillissent plus vite. On amplifie ou
 * réduit la part d'âge humain accumulée au-delà de 5 ans de chien :
 *   âge_final = âge_base + facteur × (âge_base − âge_base(5 ans))
 * L'important est l'ordre de grandeur (tables vétérinaires), pas le dixième.
 */

/** Points d'interpolation chiot < 1 an : [années, âge humain] */
const PUPPY_POINTS = [
  [0, 0],
  [2 / 12, 3],
  [6 / 12, 10],
  [1, 31],
];

/** Facteurs correctifs par gabarit, appliqués au-delà de 5 ans de chien. */
export const SIZE_FACTORS = {
  small: -0.10, // < 10 kg
  medium: 0,    // 10–25 kg (référence)
  large: 0.10,  // 25–45 kg
  giant: 0.20,  // > 45 kg
};

export const DOG_MAX_MONTHS = 25 * 12;

/**
 * @param {number} months âge du chien en mois (0 … 300)
 * @param {'small'|'medium'|'large'|'giant'} [size]
 * @returns {number} âge humain équivalent (années, non arrondi)
 */
export function dogHumanAge(months, size = 'medium') {
  const years = Math.min(Math.max(months, 0), DOG_MAX_MONTHS) / 12;
  if (years <= 0) return 0;

  if (years < 1) {
    for (let i = 0; i < PUPPY_POINTS.length - 1; i++) {
      const [x0, v0] = PUPPY_POINTS[i];
      const [x1, v1] = PUPPY_POINTS[i + 1];
      if (years >= x0 && years <= x1) {
        return v0 + ((v1 - v0) * (years - x0)) / (x1 - x0);
      }
    }
  }

  let base = 16 * Math.log(years) + 31;
  if (years > 5) {
    const factor = SIZE_FACTORS[size] ?? 0;
    const atFive = 16 * Math.log(5) + 31;
    base += factor * (base - atFive);
  }
  return base;
}
