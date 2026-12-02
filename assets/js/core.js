/* core.js — registre du contenu, progression (localStorage), utilitaires, chargeur de scripts.
   Compatible file:// : aucun fetch, aucun module ES. */
(function () {
  "use strict";

  var manifest = window.COURSE_MANIFEST || { modules: [] };
  var data = { chapters: {}, exos: {}, projets: {}, examen: null };
  var PROGRESS_KEY = "ssr.progress.v1";

  /* ---------- Registre (appelé par les fichiers de contenu) ---------- */
  function registerChapter(obj) { if (obj && obj.id) data.chapters[obj.id] = obj; }
  function registerExos(obj) { if (obj && obj.id) data.exos[obj.id] = obj; }
  function registerProjet(obj) { if (obj && obj.module) data.projets[obj.module] = obj; }
  function registerExamen(obj) { if (obj) data.examen = obj; }

  /* ---------- Structure du parcours ---------- */
  var flat = [];
  manifest.modules.forEach(function (mod, mi) {
    mod.chapitres.forEach(function (ch, ci) {
      flat.push({ id: ch.id, titre: ch.titre, duree: ch.duree, module: mod, moduleIndex: mi, index: ci });
    });
  });
  var byId = {};
  flat.forEach(function (c, i) { c.pos = i; byId[c.id] = c; });

  function getModule(id) {
    for (var i = 0; i < manifest.modules.length; i++) if (manifest.modules[i].id === id) return manifest.modules[i];
    return null;
  }
  function getChapterMeta(id) { return byId[id] || null; }
  function prevChapter(id) { var c = byId[id]; return c && c.pos > 0 ? flat[c.pos - 1] : null; }
  function nextChapter(id) { var c = byId[id]; return c && c.pos < flat.length - 1 ? flat[c.pos + 1] : null; }

  /* ---------- Stockage sûr ---------- */
  function safeGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function safeSet(key, val) {
    try { window.localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }

  function emptyProgress() { return { chapitres: {}, projets: {}, examen: null, dernier: null }; }

  function sanitize(p) {
    if (!p || typeof p !== "object") return emptyProgress();
    return {
      chapitres: p.chapitres && typeof p.chapitres === "object" ? p.chapitres : {},
      projets: p.projets && typeof p.projets === "object" ? p.projets : {},
      examen: p.examen && typeof p.examen === "object" ? p.examen : null,
      dernier: typeof p.dernier === "string" ? p.dernier : null
    };
  }

  function loadProgress() {
    var raw = safeGet(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    try { return sanitize(JSON.parse(raw)); } catch (e) { return emptyProgress(); }
  }

  var progress = loadProgress();
  var storageOk = safeSet("ssr.test", "1");
  var listeners = [];

  function persist() { safeSet(PROGRESS_KEY, JSON.stringify(progress)); }
  function save() { persist(); listeners.forEach(function (fn) { fn(); }); }
  function onChange(fn) { listeners.push(fn); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function withKey(obj, key, value) { var o = Object.assign({}, obj); o[key] = value; return o; }

  function chapterProgress(id) {
    var c = progress.chapitres[id];
    return c ? { lu: !!c.lu, quiz: c.quiz || null } : { lu: false, quiz: null };
  }

  function updateChapter(id, patch) {
    var next = Object.assign({}, progress.chapitres[id] || {}, patch);
    progress = Object.assign({}, progress, { chapitres: withKey(progress.chapitres, id, next) });
    save();
  }

  function setLu(id, value) { updateChapter(id, { lu: !!value }); }

  function scoreRecord(prev, score, seuil) {
    var p = prev || { meilleur: 0, valide: false, tentatives: 0 };
    return {
      meilleur: Math.max(p.meilleur || 0, score),
      valide: !!p.valide || score >= seuil,
      tentatives: (p.tentatives || 0) + 1,
      dernier: score,
      date: today()
    };
  }

  function recordQuiz(id, score, seuil) {
    updateChapter(id, { quiz: scoreRecord(chapterProgress(id).quiz, score, seuil) });
  }

  function setProjet(modId, fait) {
    progress = Object.assign({}, progress, { projets: withKey(progress.projets, modId, { fait: !!fait, date: today() }) });
    save();
  }
  function projetFait(modId) { return !!(progress.projets[modId] && progress.projets[modId].fait); }

  function recordExamen(score, seuil) {
    progress = Object.assign({}, progress, { examen: scoreRecord(progress.examen, score, seuil) });
    save();
  }

  function setDernier(id) {
    if (progress.dernier === id) return;
    progress = Object.assign({}, progress, { dernier: id });
    persist();
  }

  /* Statut : "termine" (lu + quiz validé), "en-cours" (lu ou quiz tenté), "a-faire". */
  function chapterStatus(id) {
    var p = chapterProgress(id);
    var quizOk = p.quiz && p.quiz.valide;
    if (p.lu && quizOk) return "termine";
    if (p.lu || p.quiz) return "en-cours";
    return "a-faire";
  }

  /* Progression d'un module : chaque chapitre = 1 unité, le projet = 1 unité. */
  function moduleProgress(modId) {
    var mod = getModule(modId);
    if (!mod) return { done: 0, total: 0, pct: 0 };
    var done = mod.chapitres.filter(function (c) { return chapterStatus(c.id) === "termine"; }).length;
    var total = mod.chapitres.length + 1;
    if (projetFait(modId)) done += 1;
    return { done: done, total: total, pct: Math.round((done / total) * 100) };
  }

  function globalProgress() {
    var done = 0, total = 1;
    manifest.modules.forEach(function (m) { var p = moduleProgress(m.id); done += p.done; total += p.total; });
    if (progress.examen && progress.examen.valide) done += 1;
    return { done: done, total: total, pct: Math.round((done / total) * 100) };
  }

  function exportProgress() { return JSON.stringify(progress, null, 2); }
  function importProgress(text) {
    var p = JSON.parse(text);
    if (!p || typeof p !== "object" || !p.chapitres || typeof p.chapitres !== "object") {
      throw new Error("Format de fichier invalide.");
    }
    progress = sanitize(p);
    save();
  }
  function resetProgress() { progress = emptyProgress(); save(); }

  /* ---------- Utilitaires ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function normalize(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function stripHtml(html) {
    return String(html || "").replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&#96;/g, "`").replace(/&#123;/g, "{").replace(/&#39;/g, "'").replace(/&quot;/g, "\"")
      .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  }

  /* ---------- Chargeur : injecte tous les fichiers de contenu ---------- */
  function contentFiles() {
    var files = [];
    manifest.modules.forEach(function (m) {
      m.chapitres.forEach(function (c) {
        files.push("content/" + m.id + "/" + c.id + ".cours.js");
        files.push("content/" + m.id + "/" + c.id + ".exos.js");
      });
      files.push("content/" + m.id + "/" + m.id + "-projet.js");
    });
    files.push("content/examen/examen-final.js");
    return files;
  }

  function loadAll(done) {
    var files = contentFiles();
    var remaining = files.length;
    var missing = [];
    function finish() { remaining -= 1; if (remaining === 0) done(missing); }
    files.forEach(function (src) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = finish;
      s.onerror = function () { missing.push(src); finish(); };
      document.body.appendChild(s);
    });
  }

  window.COURSE = {
    manifest: manifest, data: data, flat: flat,
    registerChapter: registerChapter, registerExos: registerExos,
    registerProjet: registerProjet, registerExamen: registerExamen,
    getModule: getModule, getChapterMeta: getChapterMeta,
    prevChapter: prevChapter, nextChapter: nextChapter,
    progress: {
      get: function () { return progress; }, chapter: chapterProgress, status: chapterStatus,
      setLu: setLu, recordQuiz: recordQuiz, setProjet: setProjet, projetFait: projetFait,
      recordExamen: recordExamen, setDernier: setDernier,
      module: moduleProgress, global: globalProgress, onChange: onChange,
      exporter: exportProgress, importer: importProgress, reset: resetProgress,
      storageOk: storageOk
    },
    util: { esc: esc, normalize: normalize, stripHtml: stripHtml },
    loadAll: loadAll
  };
})();
