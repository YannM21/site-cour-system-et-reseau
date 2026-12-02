# Parcours Systèmes & Réseaux

Plateforme d'auto-formation en systèmes et réseaux, du grand débutant au technicien junior avancé (technicien systèmes et réseaux, helpdesk) : 15 modules, 81 chapitres, exercices corrigés, quiz notés, TP sur machine virtuelle, 15 projets de synthèse et un examen final.

## Utilisation

- **En ligne / installable** : ouvrez le site publié sur GitHub Pages, puis « Installer l'application » dans le navigateur (Chrome, Edge) ou « Sur l'écran d'accueil » (Safari, Android). Après le premier chargement, tout le parcours fonctionne **hors ligne**.
- **Sur PC sans installation** : téléchargez le dépôt (Code → Download ZIP), décompressez-le et ouvrez `index.html` par double-clic.

La progression est enregistrée dans le navigateur (localStorage, clés `ssr.*`) et peut être exportée ou importée depuis la page Paramètres.

## Technique

HTML, CSS et JavaScript natifs, sans dépendance ni CDN. Tous les chemins sont relatifs : le site fonctionne à la racine d'un domaine, dans un sous-dossier (GitHub Pages) et en `file://`.

- `index.html` : application à page unique (routage par ancre `#/…`).
- `content/` : cours, exercices, projets et examen (scripts `COURSE.register*`).
- `manifest.json`, `sw.js`, `assets/icons/` : application web progressive (PWA). Le service worker met en cache tout le site dès l'installation ; il n'est enregistré qu'en `http(s)`.
- `tools/validate.js` : contrôle du contenu (`node tools/validate.js --strict`).
- `tools/build-sw.js` : régénère `sw.js` (liste des fichiers et version du cache) — **à relancer après toute modification du contenu**.
- `tools/serve.js` : serveur de test local (`node tools/serve.js . 8765`).

Documentation de rédaction : `CLAUDE.md`, `docs/CAHIER-DES-CHARGES.md`, `PLAN.md`, `ETAT.md`.
