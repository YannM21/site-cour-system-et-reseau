// Applique un rapport de relecture docs/notes-agents/relecture-mXX.md.
// Usage : node tools/apply-relecture.js docs/notes-agents/relecture-m09.md [--dry-run]
// Format attendu d'une ligne : - [gravité …] chemin/fichier — `ancien` → `nouveau` — raison
// Chaque passage « ancien » doit apparaître exactement une fois ; sinon rien n'est écrit.
'use strict';
const fs = require('fs');
const path = require('path');

const LINE = /^- \[[^\]]*\] (\S+) — `(.*?)` → `(.*?)`(?: — .*)?$/;

function parseReport(text) {
  const items = [];
  const skipped = [];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.startsWith('- [')) continue;
    const m = raw.match(LINE);
    if (m) items.push({ file: m[1], from: m[2], to: m[3] });
    else skipped.push(raw.slice(0, 120));
  }
  return { items, skipped };
}

function main() {
  const report = process.argv[2];
  const dryRun = process.argv.includes('--dry-run');
  if (!report) {
    console.error('Usage : node tools/apply-relecture.js <rapport.md> [--dry-run]');
    process.exit(2);
  }
  const root = path.resolve(__dirname, '..');
  const { items, skipped } = parseReport(fs.readFileSync(report, 'utf8'));
  const files = {};
  let errors = 0;
  for (const it of items) {
    const abs = path.join(root, it.file);
    if (!(abs in files)) {
      if (!fs.existsSync(abs)) { console.log('FICHIER ABSENT', it.file); errors++; continue; }
      files[abs] = fs.readFileSync(abs, 'utf8');
    }
    const count = files[abs].split(it.from).length - 1;
    if (count !== 1) {
      console.log('ÉCART', it.file, JSON.stringify(it.from).slice(0, 80), 'trouvé', count);
      errors++;
      continue;
    }
    files[abs] = files[abs].split(it.from).join(it.to);
  }
  for (const s of skipped) console.log('LIGNE NON RECONNUE (à traiter à la main) :', s);
  if (errors) { console.log(errors, 'écart(s) : aucun fichier écrit.'); process.exit(1); }
  if (!dryRun) for (const abs in files) fs.writeFileSync(abs, files[abs]);
  console.log((dryRun ? 'SIMULATION ' : '') + 'OK :', items.length, 'corrections,', Object.keys(files).length, 'fichiers,', skipped.length, 'ligne(s) non reconnue(s).');
}

main();
