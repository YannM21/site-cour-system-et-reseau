// Met à jour PLAN.md et ETAT.md sans éditer à la main.
// Usage :
//   node tools/plan-status.js fait <id,id,...>            passe des chapitres [~] en [x] (cours + exercices validés)
//   node tools/plan-status.js projet "<début du titre>"   passe un projet [ ] en [x]
//   node tools/plan-status.js relu <mXX> <nbCorrections>  passe un module en [R] et note la relecture dans docs/CORRECTIONS.md
//   node tools/plan-status.js agents "<texte>"            remplace la liste des agents en cours dans ETAT.md
//   node tools/plan-status.js stats                       recalcule seulement les compteurs
// Après chaque commande, les compteurs de ETAT.md (chapitres, cours, projets, modules relus) sont recalculés.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PLAN = path.join(ROOT, 'PLAN.md');
const ETAT = path.join(ROOT, 'ETAT.md');
const CORR = path.join(ROOT, 'docs', 'CORRECTIONS.md');
const EXAM = path.join(ROOT, 'content', 'examen', 'examen-final.js');

function setChapters(lines, ids) {
  return lines.map(l => {
    if (l.startsWith('- [~] ') && ids.includes(l.slice(6, 13))) return '- [x] ' + l.slice(6).split(' — cours fait')[0];
    return l;
  });
}

function setProject(lines, title) {
  return lines.map(l => (l.startsWith('- [ ] Projet de synthèse — ') && l.includes(title) ? '- [x]' + l.slice(5) : l));
}

function setReviewed(lines, mod) {
  let inside = false;
  return lines.map(l => {
    if (l.startsWith('## ')) inside = l.startsWith('## ' + mod);
    return inside && l.startsWith('- [x] ') ? '- [R] ' + l.slice(6) : l;
  });
}

function replaceLine(text, prefix, newLine) {
  const a = text.indexOf(prefix);
  if (a < 0) return text;
  const b = text.indexOf('\n', a);
  return text.slice(0, a) + newLine + (b < 0 ? '' : text.slice(b));
}

function refreshEtat(lines, agents) {
  const count = pre => lines.filter(l => l.startsWith(pre)).length;
  const chapters = count('- [x] m') + count('- [R] m');
  const courses = chapters + count('- [~] m');
  const projects = count('- [x] Projet') + count('- [R] Projet');
  const modules = [];
  let cur = null;
  for (const l of lines) {
    if (l.startsWith('## ')) {
      cur = l.startsWith('## m') ? { id: l.slice(3, 6), all: true, any: false } : null;
      if (cur) modules.push(cur);
    }
    else if (cur && l.startsWith('- [')) { cur.any = true; if (!l.startsWith('- [R]')) cur.all = false; }
  }
  const reviewed = modules.filter(m => m.any && m.all).map(m => m.id).join(', ') || 'aucun';
  const exam = fs.existsSync(EXAM) ? 'rédigé' : 'non commencé';
  let s = fs.readFileSync(ETAT, 'utf8');
  s = replaceLine(s, '- Chapitres terminés', `- Chapitres terminés (cours + exercices) : ${chapters} / 81 ; cours valides : ${courses} / 81 ; projets : ${projects} / 15 ; examen final : ${exam} (détail dans PLAN.md).`);
  s = replaceLine(s, '- Relecture : ', `- Relecture : modules relus ${reviewed}. Erreurs signalées pour m01, m02, m03, m05 et suites de relecture : docs/CORRECTIONS.md.`);
  if (agents) {
    const a = s.indexOf('Agents en cours');
    const b = s.indexOf('. Rendus', a);
    if (a >= 0 && b > a) s = s.slice(0, a) + 'Agents en cours : ' + agents + s.slice(b);
    else console.log('Ligne « Agents en cours … . Rendus » introuvable dans ETAT.md : non modifiée.');
  }
  fs.writeFileSync(ETAT, s);
  console.log(`chapitres ${chapters}/81, cours ${courses}/81, projets ${projects}/15, relus : ${reviewed}, examen : ${exam}`);
}

function main() {
  const [cmd, arg1, arg2] = process.argv.slice(2);
  let lines = fs.readFileSync(PLAN, 'utf8').split('\n');
  let agents = '';
  if (cmd === 'fait') lines = setChapters(lines, (arg1 || '').split(',').filter(Boolean));
  else if (cmd === 'projet') lines = setProject(lines, arg1 || '');
  else if (cmd === 'relu') {
    lines = setReviewed(lines, arg1);
    fs.appendFileSync(CORR, `\n## ${arg1} (relecture, rapport : docs/notes-agents/relecture-${arg1}.md)\n- FAIT ${new Date().toISOString().slice(0, 10)} — ${arg2} corrections appliquées par tools/apply-relecture.js.\n`);
  } else if (cmd === 'agents') agents = arg1 || '';
  else if (cmd !== 'stats') {
    console.error("Commandes : fait | projet | relu | agents | stats (voir l'en-tête du fichier).");
    process.exit(2);
  }
  fs.writeFileSync(PLAN, lines.join('\n'));
  refreshEtat(lines, agents);
}

main();
