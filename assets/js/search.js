/* search.js — index plein texte construit en mémoire après chargement du contenu. */
(function () {
  "use strict";
  var C = window.COURSE;
  var U = C.util;
  var index = [];
  var SNIPPET_RADIUS = 90;
  var MAX_RESULTS = 40;

  function addEntry(entry) {
    index.push(Object.assign({}, entry, {
      nTitre: U.normalize(entry.titre),
      nTexte: U.normalize(entry.texte)
    }));
  }

  function build() {
    index = [];
    C.flat.forEach(function (meta) {
      var ch = C.data.chapters[meta.id];
      var ex = C.data.exos[meta.id];
      var parts = [];
      if (ch) {
        parts.push((ch.objectifs || []).join(" "), U.stripHtml(ch.cours), (ch.resume || []).join(" "));
        (ch.glossaire || []).forEach(function (g) {
          addEntry({ type: "Glossaire", titre: g.terme, texte: g.definition, lien: "#/c/" + meta.id + "/cours", contexte: meta.titre });
        });
      }
      if (ex) {
        (ex.exercices || []).forEach(function (e) { parts.push(e.titre, U.stripHtml(e.enonce)); });
        if (ex.tp) parts.push(ex.tp.titre, ex.tp.objectif);
      }
      addEntry({ type: "Chapitre", titre: meta.titre, texte: parts.join(" "), lien: "#/c/" + meta.id, contexte: meta.module.titre });
    });
    Object.keys(C.data.projets).forEach(function (mid) {
      var p = C.data.projets[mid];
      addEntry({ type: "Projet", titre: p.titre, texte: U.stripHtml(p.contexte), lien: "#/p/" + mid, contexte: (C.getModule(mid) || {}).titre });
    });
  }

  function scoreEntry(e, terms) {
    var score = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var inTitle = e.nTitre.indexOf(t) !== -1;
      var inText = e.nTexte.indexOf(t) !== -1;
      if (!inTitle && !inText) return 0;
      if (inTitle) score += e.type === "Glossaire" ? 12 : 10;
      if (inText) score += Math.min(8, e.nTexte.split(t).length - 1);
    }
    return score;
  }

  function snippet(e, terms) {
    var pos = -1;
    for (var i = 0; i < terms.length && pos === -1; i++) pos = e.nTexte.indexOf(terms[i]);
    if (pos === -1) return e.texte.slice(0, SNIPPET_RADIUS * 2);
    var start = Math.max(0, pos - SNIPPET_RADIUS);
    var end = Math.min(e.texte.length, pos + SNIPPET_RADIUS);
    return (start > 0 ? "… " : "") + e.texte.slice(start, end) + (end < e.texte.length ? " …" : "");
  }

  /* Surligne les termes dans un texte brut, en restant échappé. Normalisation NFD = même longueur hors accents combinés. */
  function highlight(text, terms) {
    var safe = U.esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp("(" + t.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&") + ")", "gi");
      safe = safe.replace(re, "<mark>$1</mark>");
    });
    return safe;
  }

  function search(query) {
    var terms = U.normalize(query).split(/\s+/).filter(function (t) { return t.length > 1; });
    if (!terms.length) return [];
    return index
      .map(function (e) { return { e: e, s: scoreEntry(e, terms) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, MAX_RESULTS)
      .map(function (r) {
        return { type: r.e.type, titre: r.e.titre, lien: r.e.lien, contexte: r.e.contexte, extrait: snippet(r.e, terms) };
      });
  }

  C.search = { build: build, query: search, highlight: highlight };
})();
