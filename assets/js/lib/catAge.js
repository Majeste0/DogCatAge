/**
 * Âge humain d'un chat — table vétérinaire standard (AAHA/AAFP) :
 *   1 an de chat ≈ 15 ans humains
 *   2 ans ≈ 24 ans humains
 *   puis +4 ans humains par année de chat supplémentaire.
 * Interpolation linéaire à l'intérieur de chaque segment.
 * Pas de correctif par race en v1.
 */

export const CAT_MAX_MONTHS = 30 * 12;

/**
 * @param {number} months âge du chat en mois (0 … 360)
 * @returns {number} âge humain équivalent (années, non arrondi)
 */
export function catHumanAge(months) {
  const years = Math.min(Math.max(months, 0), CAT_MAX_MONTHS) / 12;
  if (years <= 0) return 0;
  if (years <= 1) return years * 15;
  if (years <= 2) return 15 + (years - 1) * 9;
  return 24 + (years - 2) * 4;
}
