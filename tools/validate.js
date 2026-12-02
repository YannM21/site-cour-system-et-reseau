#!/usr/bin/env node
/* validate.js — contrôle mécanique du contenu du parcours.
   Usage : node tools/validate.js [m05] [--strict]
     m05       : ne contrôle que ce module
     --strict  : les fichiers manquants comptent comme erreurs (contrôle final) */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const STRICT = args.includes("--strict");
const ONLY = args.find((a) => /^m\d\d$/.test(a)) || null;

const errors = [];
const warnings = [];
const missing = [];
const stats = { mots: 0, chapitres: 0, questions: 0, exercices: 0 };
const err = (f, m) => errors.push(`${f} : ${m}`);
const warn = (f, m) => warnings.push(`${f} : ${m}`);

/* « etc » interdit, sauf le répertoire Linux /etc (précédé ou suivi de /). */
const FORBIDDEN = [/(?<![\/\w])etc\b(?!\/)\.?/i, /à compléter/i, /\bTODO\b/, /\bTBD\b/, /lorem ipsum/i, /\bXXX\b/];

/* Balises autorisées dans les champs HTML (contenu + SVG). */
const ALLOWED_TAGS = new Set(["h2", "h3", "h4", "p", "ul", "ol", "li", "strong", "em", "b", "i", "u", "code", "pre", "kbd", "sub", "sup",
  "table", "thead", "tbody", "tr", "th", "td", "div", "span", "figure", "figcaption", "details", "summary", "dl", "dt", "dd", "br", "hr",
  "blockquote", "abbr", "mark", "small",
  "svg", "g", "rect", "circle", "ellipse", "line", "polyline", "polygon", "path", "text", "tspan", "defs", "marker", "title", "desc"]);
const VOID_TAGS = new Set(["br", "hr"]);
const HTML_KEYS = new Set(["cours", "enonce", "correction", "html", "pourAllerPlusLoin", "contexte", "corrige"]);
/* Dans un champ texte brut, « <utilisateur> » est légitime (le site échappe) ; une vraie balise HTML ou une entité ne l'est pas. */
const ENTITY_OR_TAG = /<\/?(strong|em|code|p|br|b|i|u|ul|ol|li|span|div|a|pre|table|tr|td|h[1-6])\b[^>]*>|&(#\d+|#x[0-9a-f]+|[a-z]+);/i;
const between = (n, min, max) => typeof n === "number" && n >= min && n <= max;

/* ---------- Chargement du manifeste ---------- */
function loadManifest() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "content/manifest.js"), "utf8"), sandbox);
  return sandbox.window.COURSE_MANIFEST;
}
const manifest = loadManifest();
const allIds = new Set();
manifest.modules.forEach((m) => m.chapitres.forEach((c) => allIds.add(c.id)));

/* ---------- Cohérence PLAN.md / manifeste ---------- */
function checkPlan() {
  const plan = fs.readFileSync(path.join(ROOT, "PLAN.md"), "utf8");
  const planIds = new Set([...plan.matchAll(/^(?:\| |- \[[ ~xR]\] )(m\d\d-c\d\d)\b/gm)].map((x) => x[1]));
  planIds.forEach((id) => { if (!allIds.has(id)) err("PLAN.md", `${id} absent du manifeste`); });
  allIds.forEach((id) => { if (!planIds.has(id)) err("content/manifest.js", `${id} absent de PLAN.md`); });
}

/* ---------- Exécution d'un fichier de contenu dans un bac à sable ---------- */
function runContent(rel) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) { missing.push(rel); return null; }
  const src = fs.readFileSync(file, "utf8");
  const captured = {};
  const COURSE = {
    registerChapter: (o) => { captured.chapter = o; },
    registerExos: (o) => { captured.exos = o; },
    registerProjet: (o) => { captured.projet = o; },
    registerExamen: (o) => { captured.examen = o; }
  };
  try { vm.runInNewContext(src, { COURSE }, { filename: rel }); }
  catch (e) { err(rel, `erreur JavaScript : ${e.message}`); return null; }
  checkSource(rel, src);
  return captured;
}

/* Contrôles sur le texte brut : barres obliques inverses dans les gabarits, appels interdits. */
function checkSource(rel, src) {
  let inTpl = false;
  let line = 1;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\n") line++;
    if (ch === "`") { inTpl = !inTpl; continue; }
    if (inTpl && ch === "\\") { err(rel, `ligne ${line} : barre oblique inverse dans un gabarit littéral (écrire &#92;)`); break; }
    if (inTpl && ch === "$" && src[i + 1] === "{") { err(rel, `ligne ${line} : séquence \${ dans un gabarit littéral (écrire $&#123;)`); break; }
  }
  if (/\bfetch\s*\(|\bimport\s*\(|type\s*=\s*["']module/.test(src)) err(rel, "appel interdit (fetch, import, module)");
}

/* Parcourt récursivement un objet de contenu : champs HTML contrôlés (balises connues et équilibrées),
   champs texte brut contrôlés (aucune balise ni entité, car le site les échappe). */
function checkFields(rel, value, key, where) {
  if (typeof value === "string") {
    if (HTML_KEYS.has(key)) checkHtml(rel, value, where);
    else if (ENTITY_OR_TAG.test(value)) err(rel, `${where} : champ texte brut contenant une balise ou une entité HTML (« ${value.match(ENTITY_OR_TAG)[0]} »)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => checkFields(rel, v, key, `${where}[${i}]`)); return; }
  if (!value || typeof value !== "object") return;
  Object.keys(value).forEach((k) => checkFields(rel, value[k], k, where ? `${where}.${k}` : k));
}

function checkHtml(rel, html, where) {
  const stack = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    const [, closing, rawName, selfClose] = m;
    const name = rawName.toLowerCase();
    if (!ALLOWED_TAGS.has(name)) { err(rel, `${where} : balise inconnue <${rawName}> (un « < » non échappé ? écrire &lt;)`); return; }
    if (VOID_TAGS.has(name) || selfClose) continue;
    if (!closing) { stack.push(name); continue; }
    const open = stack.pop();
    if (open !== name) { err(rel, `${where} : balise </${name}> fermant <${open || "rien"}>`); return; }
  }
  if (stack.length) err(rel, `${where} : balise(s) non fermée(s) : ${stack.join(", ")}`);
  const bareLt = html.replace(re, "").match(/<[^\s=]/);
  if (bareLt) err(rel, `${where} : « < » non échappé (« ${bareLt[0]} »)`);
}

function textOf(o) { return JSON.stringify(o); }
function forbidden(rel, text) {
  FORBIDDEN.forEach((re) => { const m = text.match(re); if (m) err(rel, `mot interdit « ${m[0]} »`); });
}
function refs(rel, text) {
  const found = new Set(text.match(/\bm\d\d-c\d\d\b/g) || []);
  found.forEach((id) => { if (!allIds.has(id)) err(rel, `renvoi vers un chapitre inexistant : ${id}`); });
}
function wordCount(html) {
  return html.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter((w) => /[a-zA-Zà-ü0-9]/.test(w)).length;
}

/* ---------- Chapitre (cours) ---------- */
function checkCours(rel, id, c) {
  if (!c) return err(rel, "registerChapter non appelé");
  if (c.id !== id) err(rel, `id « ${c.id} » différent du nom de fichier (${id})`);
  const lists = [["objectifs", 4, 7], ["prerequis", 1, 5], ["resume", 6, 12], ["glossaire", 8, 20], ["videos", 3, 6]];
  lists.forEach(([k, min, max]) => {
    if (!Array.isArray(c[k])) return err(rel, `champ ${k} manquant`);
    if (!between(c[k].length, min, max)) warn(rel, `${k} : ${c[k].length} élément(s), attendu ${min} à ${max}`);
  });
  (c.glossaire || []).forEach((g, i) => { if (!g.terme || !g.definition) err(rel, `glossaire[${i}] incomplet`); });
  (c.videos || []).forEach((v, i) => {
    if (!["chaine", "recherche"].includes(v.type) || !v.titre) err(rel, `videos[${i}] invalide`);
  });
  if (typeof c.cours !== "string" || !c.cours.trim()) return err(rel, "cours vide");
  const words = wordCount(c.cours);
  stats.mots += words;
  stats.chapitres += 1;
  if (words < 1800) err(rel, `cours trop court : ${words} mots (minimum 2 500 visé)`);
  else if (words < 2500) warn(rel, `cours un peu court : ${words} mots (2 500 visés)`);
  const schemas = (c.cours.match(/class="schema"/g) || []).length;
  if (schemas < 2) err(rel, `${schemas} schéma(s), 2 minimum`);
  const cas = (c.cours.match(/class="callout cas"/g) || []).length;
  if (cas < 2) err(rel, `${cas} cas réel(s), 2 minimum`);
  if (/<h1[\s>]/i.test(c.cours)) err(rel, "balise <h1> interdite dans le cours");
  if (/<script/i.test(c.cours)) err(rel, "balise <script> interdite");
  if (/href\s*=\s*["']https?:/i.test(c.cours)) err(rel, "lien externe interdit dans le cours");
  if (!/<h2[\s>]/i.test(c.cours)) err(rel, "aucune section <h2>");
}

/* ---------- Quiz (commun chapitres et examen) ---------- */
function checkQuestions(rel, qs, min, max, needModule) {
  if (!Array.isArray(qs)) return err(rel, "questions manquantes");
  if (!between(qs.length, min, max)) err(rel, `${qs.length} question(s), attendu ${min} à ${max}`);
  const pos = {};
  qs.forEach((q, i) => {
    const where = `question ${i + 1}`;
    if (!q.q) err(rel, `${where} : énoncé vide`);
    if (!Array.isArray(q.choix) || !between(q.choix.length, 3, 4)) err(rel, `${where} : 3 ou 4 choix attendus`);
    else if (!Number.isInteger(q.bonne) || q.bonne < 0 || q.bonne >= q.choix.length) err(rel, `${where} : index de bonne réponse hors limites`);
    if (!q.explication || q.explication.length < 30) err(rel, `${where} : explication absente ou trop courte`);
    if (needModule && !manifest.modules.some((m) => m.id === q.module)) err(rel, `${where} : champ module invalide (${q.module})`);
    pos[q.bonne] = (pos[q.bonne] || 0) + 1;
    stats.questions += 1;
  });
  const maxShare = Math.max(...Object.values(pos)) / qs.length;
  if (qs.length >= 8 && maxShare > 0.5) warn(rel, "bonnes réponses trop souvent à la même position");
}

/* ---------- Exercices / quiz / TP ---------- */
function checkExos(rel, id, x) {
  if (!x) return err(rel, "registerExos non appelé");
  if (x.id !== id) err(rel, `id « ${x.id} » différent du nom de fichier (${id})`);
  if (!Array.isArray(x.exercices) || !between(x.exercices.length, 3, 6)) err(rel, "3 à 6 exercices attendus");
  (x.exercices || []).forEach((e, i) => {
    if (!e.titre || !e.enonce || !e.correction) err(rel, `exercice ${i + 1} incomplet`);
    if (![1, 2, 3].includes(e.niveau)) err(rel, `exercice ${i + 1} : niveau 1, 2 ou 3 attendu`);
    if (e.correction && wordCount(e.correction) < 30) warn(rel, `exercice ${i + 1} : correction très courte`);
    stats.exercices += 1;
  });
  if (!x.quiz) err(rel, "quiz manquant");
  else {
    if (!between(x.quiz.seuil, 50, 100)) err(rel, "seuil du quiz invalide");
    checkQuestions(rel, x.quiz.questions, 10, 15, false);
  }
  const tp = x.tp;
  if (!tp) return err(rel, "TP manquant");
  ["titre", "duree", "objectif"].forEach((k) => { if (!tp[k]) err(rel, `tp.${k} manquant`); });
  if (!Array.isArray(tp.materiel) || !tp.materiel.length) err(rel, "tp.materiel vide");
  if (!Array.isArray(tp.etapes) || !between(tp.etapes.length, 4, 10)) err(rel, "tp : 4 à 10 étapes attendues");
  (tp.etapes || []).forEach((s, i) => { if (!s.titre || !s.html) err(rel, `tp étape ${i + 1} incomplète`); });
  if (!Array.isArray(tp.verification) || tp.verification.length < 2) err(rel, "tp.verification : 2 critères minimum");
}

/* ---------- Projet ---------- */
function checkProjet(rel, modId, p) {
  if (!p) return err(rel, "registerProjet non appelé");
  if (p.module !== modId) err(rel, `module « ${p.module} » différent du fichier (${modId})`);
  ["titre", "duree", "contexte", "corrige"].forEach((k) => { if (!p[k]) err(rel, `${k} manquant`); });
  ["cahierDesCharges", "livrables", "etapes", "grille"].forEach((k) => { if (!Array.isArray(p[k]) || !p[k].length) err(rel, `${k} vide`); });
  const total = (p.grille || []).reduce((s, g) => s + (g.points || 0), 0);
  if (total !== 20) err(rel, `grille sur ${total} points (20 attendus)`);
  if (p.corrige && wordCount(p.corrige) < 300) warn(rel, "corrigé court (moins de 300 mots)");
}

/* ---------- Examen ---------- */
function checkExamen(rel, e) {
  if (!e) return err(rel, "registerExamen non appelé");
  checkQuestions(rel, e.questions, 50, 80, true);
  const covered = new Set((e.questions || []).map((q) => q.module));
  manifest.modules.forEach((m) => { if (!covered.has(m.id)) err(rel, `aucune question sur ${m.id}`); });
  if (!Array.isArray(e.casPratiques) || e.casPratiques.length < 3) err(rel, "3 cas pratiques minimum");
  (e.casPratiques || []).forEach((c, i) => { if (!c.titre || !c.enonce || !c.corrige) err(rel, `cas pratique ${i + 1} incomplet`); });
}

/* ---------- Contrôles du socle (site) ---------- */
function checkSite() {
  ["index.html", "assets/css/style.css", "assets/js/core.js", "assets/js/search.js", "assets/js/quiz.js",
    "assets/js/views.js", "assets/js/chapter.js", "assets/js/app.js"].forEach((rel) => {
    const f = path.join(ROOT, rel);
    if (!fs.existsSync(f)) return err(rel, "fichier du site manquant");
    const src = fs.readFileSync(f, "utf8");
    if (/\bfetch\s*\(|type\s*=\s*["']module|^\s*import\s/m.test(src)) err(rel, "incompatible file:// (fetch / module)");
    if (/(src|href)\s*=\s*["']https?:/i.test(src)) err(rel, "ressource externe");
  });
}

function common(rel, obj) {
  if (!obj) return;
  forbidden(rel, textOf(obj));
  refs(rel, textOf(obj));
  checkFields(rel, obj, "", "");
}

/* ---------- Programme principal ---------- */
checkPlan();
if (!ONLY) checkSite();
manifest.modules.filter((m) => !ONLY || m.id === ONLY).forEach((m) => {
  m.chapitres.forEach((c) => {
    const coursRel = `content/${m.id}/${c.id}.cours.js`;
    const exosRel = `content/${m.id}/${c.id}.exos.js`;
    const cours = runContent(coursRel);
    if (cours) { checkCours(coursRel, c.id, cours.chapter); common(coursRel, cours.chapter); }
    const exos = runContent(exosRel);
    if (exos) { checkExos(exosRel, c.id, exos.exos); common(exosRel, exos.exos); }
  });
  const pRel = `content/${m.id}/${m.id}-projet.js`;
  const p = runContent(pRel);
  if (p) { checkProjet(pRel, m.id, p.projet); common(pRel, p.projet); }
});
if (!ONLY) {
  const eRel = "content/examen/examen-final.js";
  const e = runContent(eRel);
  if (e) { checkExamen(eRel, e.examen); common(eRel, e.examen); }
}

if (STRICT) missing.forEach((f) => errors.push(`${f} : fichier manquant`));
console.log(`Chapitres contrôlés : ${stats.chapitres} · mots de cours : ${stats.mots} · exercices : ${stats.exercices} · questions : ${stats.questions}`);
if (!STRICT && missing.length) console.log(`Fichiers non encore rédigés : ${missing.length}`);
warnings.forEach((w) => console.log("AVERTISSEMENT  " + w));
errors.forEach((e) => console.log("ERREUR         " + e));
console.log(errors.length ? `\n${errors.length} erreur(s).` : "\nAucune erreur.");
process.exit(errors.length ? 1 : 0);
