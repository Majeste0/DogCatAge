# 🐾 Âge Réel

Calculateur web ultra-simple qui convertit l'âge d'un chien ou d'un chat en équivalent humain,
basé sur la science récente — pas sur le mythe « 1 an = 7 ans ».

**Zéro backend, zéro dépendance, 100 % statique.** Vanilla HTML/CSS/JS (ES modules), calculs
entièrement côté client : aucune donnée n'est envoyée.

## Fonctionnalités

- 🐶 **Chien** : formule ADN UC San Diego 2020 (`16 × ln(âge) + 31`), interpolation chiot < 1 an,
  correctif par gabarit (petit/moyen/grand/géant) après 5 ans
- 🐱 **Chat** : tables vétérinaires AAHA/AAFP
- ⚡ Résultat **en temps réel** (pas de bouton « Calculer »), animation count-up ~0,8 s
- 🤥 Comparatif « mythe des 7 ans » systématique
- 📈 Courbe SVG interactive science vs mythe, avec le point de ton animal
- 📤 Partage : Web Share API (avec image jointe si supporté), copie de lien,
  image générée en Canvas (carré 1080×1080 + story 1080×1920)
- 🏷️ Prénom de l'animal (optionnel) : personnalise la phrase et l'image partagée
- 🔍 SEO : 2 pages d'intention (`/age-chien-en-age-humain/`, `/age-chat-en-age-humain/`),
  tableaux de conversion statiques, FAQ avec schema.org FAQPage + WebApplication,
  sitemap.xml, robots.txt, Open Graph/Twitter Cards
- 📱 PWA installable (manifest + service worker, fonctionne hors-ligne)
- ♿ Accessibilité : cibles tactiles ≥ 44 px, `aria-pressed`/`aria-live`, navigation clavier
- 📢 Emplacements pub non intrusifs (wireframes 1a + 1e) : bannière mobile sticky fermable
  et skyscraper desktop ≥ 1120 px — le résultat reste le héros

## Structure

```
index.html                        Page principale (les deux espèces)
age-chien-en-age-humain/          Page SEO chien (gabarits, table, FAQ)
age-chat-en-age-humain/           Page SEO chat (table, FAQ)
assets/css/style.css              Styles (thème ambre chien / violet chat)
assets/js/app.js                  UI, rendu temps réel, partage, PWA
assets/js/lib/dogAge.js           Formule chien (pure, testée)
assets/js/lib/catAge.js           Table chat (pure, testée)
assets/js/lib/lifeStage.js        Étapes de vie + phrases fun
assets/js/lib/shareImage.js       Image de partage (Canvas)
assets/fonts/                     Fredoka + Nunito en local (woff2)
manifest.webmanifest, sw.js       PWA
robots.txt, sitemap.xml           SEO
tests/age.test.mjs                Tests unitaires des formules
```

## Développement

```bash
npm test          # tests unitaires (node --test, aucune dépendance)
npm run serve     # serveur statique local sur http://localhost:4173
```

## Déploiement

N'importe quel hébergeur statique (Vercel, Netlify, Cloudflare Pages, GitHub Pages) :
servir la racine du dépôt telle quelle, aucun build.

⚠️ Le domaine `age-reel.app` est un **placeholder** : remplacer dans `index.html`,
`age-chien-en-age-humain/index.html`, `age-chat-en-age-humain/index.html`,
`robots.txt` et `sitemap.xml` (balises `canonical`, `og:url`, `og:image`, sitemap)
par le domaine réel avant la mise en production.

## Sources scientifiques

- Chien : Wang et al., *Quantitative Translation of Dog-to-Human Aging by Conserved
  Remodeling of the DNA Methylome*, Cell Systems, 2020 (UC San Diego)
- Chat : tables AAHA (American Animal Hospital Association) / AAFP (American Association
  of Feline Practitioners)

> Outil indicatif à visée pédagogique. Il ne remplace pas l'avis d'un vétérinaire.
