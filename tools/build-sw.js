// Génère sw.js : service worker qui met en cache, dès l'installation, TOUS les fichiers du site
// (index.html, manifest.json, CSS, JS, contenu des chapitres, icônes).
// À relancer après toute modification du contenu : node tools/build-sw.js
// La version du cache est une empreinte du contenu : toute modification déclenche une mise à jour chez les utilisateurs.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
// Fichiers et dossiers publiés et mis en cache (chemins relatifs à la racine du site).
const INCLUDE = ['index.html', 'manifest.json', 'assets', 'content'];
const EXTENSIONS = new Set(['.html', '.json', '.css', '.js', '.png', '.svg', '.ico', '.webp', '.jpg', '.woff2']);

function walk(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) throw new Error('Introuvable : ' + rel);
  if (fs.statSync(abs).isFile()) return [rel];
  return fs.readdirSync(abs).sort().flatMap(name => walk(path.posix.join(rel, name)));
}

function main() {
  const files = INCLUDE.flatMap(walk).filter(f => EXTENSIONS.has(path.extname(f).toLowerCase()));
  const hash = crypto.createHash('sha256');
  for (const f of files) hash.update(f).update(fs.readFileSync(path.join(ROOT, f)));
  const version = hash.digest('hex').slice(0, 12);
  const urls = ['./'].concat(files);
  const template = fs.readFileSync(path.join(__dirname, 'sw.template.js'), 'utf8');
  const out = template
    .replace('__VERSION__', version)
    .replace('__FILES__', JSON.stringify(urls, null, 2));
  fs.writeFileSync(path.join(ROOT, 'sw.js'), out);
  console.log(`sw.js généré : ${urls.length} URL en cache, version ${version}`);
}

main();
