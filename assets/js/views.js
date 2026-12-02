/* views.js — vues générales : sommaire latéral, tableau de bord, module, recherche, glossaire, paramètres. */
(function () {
  "use strict";
  var C = window.COURSE;
  var P = C.progress;
  var esc = C.util.esc;

  var STATUS_LABEL = { "termine": "Terminé", "en-cours": "En cours", "a-faire": "À faire" };

  function statusDot(status) {
    return '<span class="dot dot-' + status + '" title="' + STATUS_LABEL[status] + '" aria-label="' + STATUS_LABEL[status] + '"></span>';
  }
  function bar(pct, label) {
    return '<div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"' +
      (label ? ' aria-label="' + esc(label) + '"' : "") + '><span style="width:' + pct + '%"></span></div>';
  }
  function ring(pct, size) {
    return '<div class="score-ring' + (size ? " " + size : "") + '" style="--p:' + pct + '"><span>' + pct + "%</span></div>";
  }
  function moduleNumber(mod) { return Number(mod.id.slice(1)); }

  /* ---------- Sommaire latéral ---------- */
  function sidebar(route) {
    var meta = route.chapter ? C.getChapterMeta(route.chapter) : null;
    var currentModule = route.module || (meta ? meta.module.id : null);
    var html = '<div class="side-head"><a href="#/" class="side-link' + (route.view === "home" ? " active" : "") + '">Tableau de bord</a>' +
      '<a href="#/glossaire" class="side-link' + (route.view === "glossaire" ? " active" : "") + '">Glossaire général</a></div>';
    html += C.manifest.modules.map(function (mod) {
      var p = P.module(mod.id);
      var chapters = mod.chapitres.map(function (ch) {
        var active = route.chapter === ch.id ? " active" : "";
        return '<li><a class="side-ch' + active + '" href="#/c/' + ch.id + '">' + statusDot(P.status(ch.id)) +
          "<span>" + esc(ch.titre) + "</span></a></li>";
      }).join("");
      var projActive = route.view === "projet" && route.module === mod.id ? " active" : "";
      chapters += '<li><a class="side-ch projet' + projActive + '" href="#/p/' + mod.id + '">' +
        statusDot(P.projetFait(mod.id) ? "termine" : "a-faire") + "<span>Projet de synthèse</span></a></li>";
      return '<details class="side-mod"' + (currentModule === mod.id ? " open" : "") + ">" +
        '<summary><span class="mod-num">' + moduleNumber(mod) + '</span><span class="mod-title">' + esc(mod.titre) +
        '</span><span class="mod-pct">' + p.pct + "%</span></summary>" +
        '<a class="side-modlink" href="#/m/' + mod.id + '">Présentation du module</a><ol>' + chapters + "</ol></details>";
    }).join("");
    html += '<div class="side-foot"><a href="#/examen" class="side-link' + (route.view === "examen" ? " active" : "") + '">Examen final</a>' +
      '<a href="#/parametres" class="side-link' + (route.view === "parametres" ? " active" : "") + '">Progression et sauvegarde</a></div>';
    return html;
  }

  /* ---------- Tableau de bord ---------- */
  function stats() {
    var chapters = C.flat.length;
    var done = C.flat.filter(function (c) { return P.status(c.id) === "termine"; }).length;
    var quizOk = C.flat.filter(function (c) { var q = P.chapter(c.id).quiz; return q && q.valide; }).length;
    var projets = C.manifest.modules.filter(function (m) { return P.projetFait(m.id); }).length;
    var ex = P.get().examen;
    return [
      { v: done + " / " + chapters, l: "chapitres terminés" },
      { v: quizOk + " / " + chapters, l: "quiz validés" },
      { v: projets + " / " + C.manifest.modules.length, l: "projets réalisés" },
      { v: ex ? ex.meilleur + " %" : "—", l: "examen final" + (ex && ex.valide ? " (validé)" : "") }
    ];
  }

  function nextStep() {
    var last = P.get().dernier;
    if (last && C.getChapterMeta(last) && P.status(last) !== "termine") return C.getChapterMeta(last);
    for (var i = 0; i < C.flat.length; i++) if (P.status(C.flat[i].id) !== "termine") return C.flat[i];
    return null;
  }

  function home() {
    var g = P.global();
    var next = nextStep();
    var resume = next
      ? '<a class="btn primary" href="#/c/' + next.id + '">' + (P.status(next.id) === "a-faire" && g.done === 0 ? "Commencer le parcours" : "Reprendre") +
        " : " + esc(next.titre) + "</a>"
      : '<a class="btn primary" href="#/examen">Passer l\'examen final</a>';
    var statHtml = stats().map(function (s) { return '<div class="stat"><strong>' + s.v + "</strong><span>" + s.l + "</span></div>"; }).join("");
    var cards = C.manifest.modules.map(function (mod) {
      var p = P.module(mod.id);
      return '<a class="mod-card" href="#/m/' + mod.id + '">' +
        '<div class="mod-card-head"><span class="mod-num big">' + moduleNumber(mod) + '</span><span class="badge">' + esc(mod.niveau) + "</span></div>" +
        "<h3>" + esc(mod.titre) + "</h3><p>" + esc(mod.description) + "</p>" +
        '<div class="mod-card-foot">' + bar(p.pct, "Progression " + mod.titre) + "<span>" + p.done + " / " + p.total + "</span></div></a>";
    }).join("");
    var warn = P.storageOk ? "" : '<div class="callout warn"><strong>Sauvegarde indisponible</strong><p>Votre navigateur bloque le stockage local pour les fichiers ouverts en local. La progression ne sera pas conservée. Essayez un autre navigateur (Firefox, Chrome ou Edge) ou exportez régulièrement votre progression.</p></div>';
    return warn + '<section class="hero">' + ring(g.pct, "xl") +
      '<div class="hero-text"><p class="eyebrow">' + esc(C.manifest.sousTitre) + "</p><h1>" + esc(C.manifest.titre) + "</h1>" +
      "<p>" + C.manifest.modules.length + " modules, " + C.flat.length + " chapitres, " + C.manifest.modules.length +
      " projets de synthèse et un examen final. Chaque chapitre est validé lorsque vous l'avez marqué comme lu et réussi son quiz.</p>" +
      '<div class="hero-actions">' + resume + "</div></div></section>" +
      '<section class="stats">' + statHtml + "</section>" +
      '<section><h2 class="section-title">Modules</h2><div class="mod-grid">' + cards + "</div></section>" +
      '<section class="howto"><h2 class="section-title">Méthode de travail conseillée</h2><ol>' +
      "<li><strong>Lisez le cours</strong> en entier, schémas compris, puis relisez les points clés et le glossaire.</li>" +
      "<li><strong>Faites les exercices</strong> sur papier avant d'ouvrir la correction.</li>" +
      "<li><strong>Passez le quiz</strong> : 70 % minimum pour valider le chapitre. Lisez chaque explication, même pour les bonnes réponses.</li>" +
      "<li><strong>Réalisez le TP</strong> sur machine virtuelle : c'est là que les notions s'ancrent.</li>" +
      "<li><strong>Terminez chaque module par son projet</strong>, puis l'examen final quand tous les modules sont validés.</li></ol></section>";
  }

  /* ---------- Page module ---------- */
  function modulePage(modId) {
    var mod = C.getModule(modId);
    if (!mod) return notFound();
    var p = P.module(mod.id);
    var rows = mod.chapitres.map(function (ch, i) {
      var st = P.status(ch.id);
      var q = P.chapter(ch.id).quiz;
      return '<li><a class="ch-row" href="#/c/' + ch.id + '">' + statusDot(st) +
        '<span class="ch-idx">' + moduleNumber(mod) + "." + (i + 1) + '</span><span class="ch-title">' + esc(ch.titre) + "</span>" +
        '<span class="ch-meta">' + esc(ch.duree) + (q ? " · quiz " + q.meilleur + " %" : "") + "</span></a></li>";
    }).join("");
    var proj = C.data.projets[mod.id];
    return '<nav class="crumbs"><a href="#/">Tableau de bord</a><span>/</span><span>Module ' + moduleNumber(mod) + "</span></nav>" +
      '<header class="page-head"><p class="eyebrow">Module ' + moduleNumber(mod) + " · " + esc(mod.niveau) + "</p><h1>" + esc(mod.titre) + "</h1>" +
      '<p class="lead">' + esc(mod.description) + "</p>" + '<div class="head-progress">' + bar(p.pct) + "<span>" + p.pct + " % (" + p.done + " / " + p.total + ")</span></div></header>" +
      '<h2 class="section-title">Chapitres</h2><ol class="ch-list">' + rows + "</ol>" +
      '<h2 class="section-title">Projet de synthèse</h2><a class="mod-card wide" href="#/p/' + mod.id + '"><h3>' +
      esc(proj ? proj.titre : mod.projet) + "</h3><p>" + (proj ? "Durée estimée : " + esc(proj.duree) + ". " : "") +
      "Mobilise l'ensemble des notions du module dans une situation d'entreprise.</p>" +
      '<span class="badge">' + (P.projetFait(mod.id) ? "Réalisé" : "À réaliser") + "</span></a>";
  }

  /* ---------- Recherche ---------- */
  function searchPage(q) {
    var results = q ? C.search.query(q) : [];
    var terms = C.util.normalize(q).split(/\s+/).filter(function (t) { return t.length > 1; });
    var list = results.map(function (r) {
      return '<li><a class="result" href="' + r.lien + '"><span class="badge">' + esc(r.type) + "</span>" +
        "<strong>" + C.search.highlight(r.titre, terms) + '</strong><span class="ctx">' + esc(r.contexte || "") + "</span>" +
        "<p>" + C.search.highlight(r.extrait, terms) + "</p></a></li>";
    }).join("");
    return '<header class="page-head"><h1>Recherche</h1><p class="lead">' +
      (q ? results.length + " résultat(s) pour « " + esc(q) + " »" : "Saisissez un terme dans la barre de recherche.") + "</p></header>" +
      (results.length ? '<ol class="results">' + list + "</ol>" : (q ? "<p>Aucun résultat. Essayez un terme plus court ou sans accent.</p>" : ""));
  }

  /* ---------- Glossaire général ---------- */
  function glossaryPage() {
    var all = [];
    C.flat.forEach(function (meta) {
      var ch = C.data.chapters[meta.id];
      (ch && ch.glossaire || []).forEach(function (g) { all.push({ terme: g.terme, def: g.definition, id: meta.id, titre: meta.titre }); });
    });
    all.sort(function (a, b) { return a.terme.localeCompare(b.terme, "fr", { sensitivity: "base" }); });
    var items = all.map(function (g) {
      return '<div class="gl-item" data-k="' + esc(C.util.normalize(g.terme + " " + g.def)) + '"><dt>' + esc(g.terme) + "</dt><dd>" + esc(g.def) +
        ' <a href="#/c/' + g.id + '" class="gl-src">' + esc(g.id) + "</a></dd></div>";
    }).join("");
    return '<header class="page-head"><h1>Glossaire général</h1><p class="lead">' + all.length + " termes issus de tous les chapitres.</p>" +
      '<input type="search" class="filter" id="glFilter" placeholder="Filtrer les termes" aria-label="Filtrer le glossaire"></header>' +
      '<dl class="glossary">' + items + "</dl>";
  }

  /* ---------- Paramètres ---------- */
  function settingsPage() {
    return '<header class="page-head"><h1>Progression et sauvegarde</h1><p class="lead">Votre progression est enregistrée dans le stockage local de ce navigateur, pour ce dossier. ' +
      "Changer de navigateur, d'ordinateur ou déplacer le dossier repart de zéro : exportez-la pour la conserver.</p></header>" +
      '<div class="settings">' +
      '<div class="card"><h3>Exporter</h3><p>Télécharge un fichier JSON contenant toute votre progression.</p><button class="btn" data-action="export">Exporter la progression</button></div>' +
      '<div class="card"><h3>Importer</h3><p>Restaure une progression exportée. Elle remplace la progression actuelle.</p><label class="btn">Choisir un fichier<input type="file" accept="application/json,.json" data-action="import" hidden></label><p class="msg" id="importMsg" role="status"></p></div>' +
      '<div class="card danger"><h3>Réinitialiser</h3><p>Efface toute la progression de ce navigateur. Action irréversible sans export préalable.</p><button class="btn danger" data-action="reset">Tout effacer</button></div></div>';
  }

  function notFound() {
    return '<header class="page-head"><h1>Page introuvable</h1><p class="lead">Ce lien ne correspond à aucune page du parcours.</p><a class="btn" href="#/">Retour au tableau de bord</a></header>';
  }

  C.views = {
    sidebar: sidebar, home: home, modulePage: modulePage, searchPage: searchPage,
    glossaryPage: glossaryPage, settingsPage: settingsPage, notFound: notFound,
    helpers: { statusDot: statusDot, bar: bar, ring: ring, moduleNumber: moduleNumber, STATUS_LABEL: STATUS_LABEL }
  };
})();
