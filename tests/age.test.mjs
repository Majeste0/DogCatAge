import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dogHumanAge, DOG_MAX_MONTHS } from '../assets/js/lib/dogAge.js';
import { catHumanAge, CAT_MAX_MONTHS } from '../assets/js/lib/catAge.js';
import { lifeStage, funPhrase } from '../assets/js/lib/lifeStage.js';

const close = (actual, expected, tol = 0.5) =>
  assert.ok(Math.abs(actual - expected) <= tol, `attendu ≈${expected}, obtenu ${actual}`);

// ---- Chien : valeurs de référence des specs ----
test('chien 1 an = 31 ans humains (raccord formule log)', () => {
  close(dogHumanAge(12), 31, 1e-9);
});

test('chien 4 ans ≈ 53 ans humains', () => {
  close(dogHumanAge(48), 53.2); // 16·ln(4)+31 = 53.18
});

test('chiot : interpolation linéaire (0, 2 mois, 6 mois)', () => {
  assert.equal(dogHumanAge(0), 0);
  close(dogHumanAge(2), 3, 1e-9);
  close(dogHumanAge(6), 10, 1e-9);
  // monotone entre les points
  close(dogHumanAge(4), 6.5, 1e-9); // milieu de [3, 10]
});

test('chiot : pas de valeur négative ni aberrante avant 1 an', () => {
  for (let m = 0; m <= 12; m++) {
    const h = dogHumanAge(m);
    assert.ok(h >= 0 && h <= 31, `mois=${m} → ${h}`);
  }
});

test('correctif gabarit : neutre avant 5 ans, ordonné après', () => {
  // Aucun effet à 5 ans ou avant
  assert.equal(dogHumanAge(60, 'small'), dogHumanAge(60, 'giant'));
  // À 10 ans : petit < moyen < grand < géant
  const small = dogHumanAge(120, 'small');
  const medium = dogHumanAge(120, 'medium');
  const large = dogHumanAge(120, 'large');
  const giant = dogHumanAge(120, 'giant');
  assert.ok(small < medium && medium < large && large < giant);
  // Ordre de grandeur : ±10 % / +20 % de la part au-delà de 5 ans
  const atFive = dogHumanAge(60);
  close(giant - medium, 0.2 * (medium - atFive), 1e-9);
  close(medium - small, 0.1 * (medium - atFive), 1e-9);
});

test('chien : cap à 25 ans, jamais NaN', () => {
  assert.equal(dogHumanAge(DOG_MAX_MONTHS + 120), dogHumanAge(DOG_MAX_MONTHS));
  assert.ok(!Number.isNaN(dogHumanAge(-5)));
  assert.equal(dogHumanAge(-5), 0);
});

// ---- Chat : valeurs de référence des specs ----
test('chat 1 an = 15, 2 ans = 24, 10 ans = 56', () => {
  close(catHumanAge(12), 15, 1e-9);
  close(catHumanAge(24), 24, 1e-9);
  close(catHumanAge(120), 56, 1e-9);
});

test('chat : interpolation linéaire la première année', () => {
  assert.equal(catHumanAge(0), 0);
  close(catHumanAge(6), 7.5, 1e-9);
});

test('chat : cap à 30 ans, entrées invalides sans erreur', () => {
  assert.equal(catHumanAge(CAT_MAX_MONTHS + 60), catHumanAge(CAT_MAX_MONTHS));
  assert.equal(catHumanAge(-10), 0);
});

// ---- Étapes de vie ----
test('étapes de vie : chiot/chaton puis progression', () => {
  assert.equal(lifeStage('dog', 6).label, 'Chiot');
  assert.equal(lifeStage('cat', 6).label, 'Chaton');
  assert.equal(lifeStage('dog', 24).label, 'Jeune adulte');
  assert.equal(lifeStage('dog', 60).label, 'Adulte');
  // Les grands chiens deviennent seniors plus tôt
  assert.equal(lifeStage('dog', 7 * 12, 'giant').label, 'Senior');
  assert.equal(lifeStage('dog', 7 * 12, 'small').label, 'Adulte');
  assert.equal(lifeStage('cat', 16 * 12).label, 'Gériatrique');
});

// ---- Phrases ----
test('phrase fun : placeholder engageant à 0, personnalisation du prénom', () => {
  assert.match(funPhrase('dog', 0), /Glisse/);
  assert.match(funPhrase('cat', 0, 'Mia'), /Mia/);
  assert.equal(typeof funPhrase('dog', 45, 'Rex'), 'string');
  assert.ok(funPhrase('dog', 45).length > 10);
});
