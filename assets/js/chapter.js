/* chapter.js — pages chapitre (onglets), projet de synthèse et examen final. */
(function () {
  "use strict";
  var C = window.COURSE;
  var P = C.progress;
  var H = C.views.helpers;
  var esc = C.util.esc;
  var NOTES_PREFIX = "ssr.notes.";
  var TABS = [
    { id: "cours", label: "Cours" },
    { id: "exercices", label: "Exercices" },
    { id: "quiz", label: "Quiz" },
    { id: "tp", label: "TP" },
    { id: "videos", label: "Vidéos" }
  ];

  function list(items, cls) {
    return '<ul' + (cls ? ' class="' + cls + '"' : "") + ">" + (items || []).map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  }
  function missing(what) {
    return '<div class="callout warn"><strong>Contenu en cours de rédaction</strong><p>' + esc(what) + " de ce chapitre n'est pas encore disponible.</p></div>";
  }
  function safeNotesGet(id) { try { return localStorage.getItem(NOTES_PREFIX + id) || ""; } catch (e) { return ""; } }
  function safeNotesSet(id, v) { try { localStorage.setItem(NOTES_PREFIX + id, v); return true; } catch (e) { return false; } }

  /* ---------- Onglets ---------- */
  function tabCours(id, ch) {
    if (!ch) return missing("Le cours");
    var lu = P.chapter(id).lu;
    var gloss = (ch.glossaire || []).map(function (g) { return "<dt>" + esc(g.terme) + "</dt><dd>" + esc(g.definition) + "</dd>"; }).join("");
    return '<div class="intro-grid"><section class="card"><h2>Objectifs</h2>' + list(ch.objectifs, "checks") + "</section>" +
      '<section class="card"><h2>Prérequis</h2>' + list(ch.prerequis) + "</section></div>" +
      '<article class="prose">' + ch.cours + "</article>" +
      '<section class="card keypoints"><h2>Points clés à retenir</h2>' + list(ch.resume) + "</section>" +
      '<section class="card"><h2>Glossaire du chapitre</h2><dl class="glossary">' + gloss + "</dl></section>" +
      '<div class="read-toggle"><button class="btn ' + (lu ? "" : "primary") + '" data-action="toggle-lu">' +
      (lu ? "Marqué comme lu (annuler)" : "J'ai lu et compris ce cours") + '</button>' +
      '<a class="btn" href="#/c/' + id + '/exercices">Passer aux exercices</a></div>';
  }

  function tabExercices(id, ex) {
    if (!ex || !ex.exercices) return missing("Les exercices");
    var niveaux = { 1: "Facile", 2: "Moyen", 3: "Difficile" };
    return '<p class="lead">Cherchez chaque exercice par écrit avant d\'ouvrir la correction.</p>' +
      ex.exercices.map(function (e, i) {
        return '<section class="card exo"><header><span class="exo-num">Exercice ' + (i + 1) + '</span><span class="badge lvl-' + e.niveau + '">' +
          (niveaux[e.niveau] || "") + "</span></header><h3>" + esc(e.titre) + '</h3><div class="prose">' + e.enonce + "</div>" +
          '<details class="correction"><summary>Afficher la correction</summary><div class="prose">' + e.correction + "</div></details></section>";
      }).join("") + '<div class="read-toggle"><a class="btn primary" href="#/c/' + id + '/quiz">Passer au quiz</a></div>';
  }

  function tabQuiz(id, ex) {
    if (!ex || !ex.quiz) return missing("Le quiz");
    var q = P.chapter(id).quiz;
    return '<p class="lead">' + ex.quiz.questions.length + " questions, correction immédiate. Seuil de validation : " + ex.quiz.seuil + " %." +
      (q ? " Meilleur score : " + q.meilleur + " % (" + q.tentatives + " tentative(s))." : "") + "</p>" + '<div id="quizMount"></div>';
  }

  function tabTp(id, ex) {
    if (!ex || !ex.tp) return missing("Le TP");
    var tp = ex.tp;
    var steps = tp.etapes.map(function (s, i) {
      return '<li class="tp-step"><h3><span>' + (i + 1) + "</span>" + esc(s.titre) + '</h3><div class="prose">' + s.html + "</div></li>";
    }).join("");
    return '<header class="tp-head"><h2>' + esc(tp.titre) + '</h2><p><span class="badge">Durée : ' + esc(tp.duree) + "</span></p>" +
      "<p><strong>Objectif :</strong> " + esc(tp.objectif) + "</p></header>" +
      '<section class="card"><h3>Matériel et prérequis</h3>' + list(tp.materiel) + "</section>" +
      '<ol class="tp-steps">' + steps + "</ol>" +
      '<section class="card keypoints"><h3>Vérifiez votre travail</h3>' + list(tp.verification, "checks") + "</section>" +
      (tp.pourAllerPlusLoin ? '<section class="card"><h3>Pour aller plus loin</h3><div class="prose">' + tp.pourAllerPlusLoin + "</div></section>" : "");
  }

  function tabVideos(id, ch) {
    var items = (ch && ch.videos || []).map(function (v) {
      var url = v.type === "recherche" ? "https://www.youtube.com/results?search_query=" + encodeURIComponent(v.titre) : null;
      return '<li class="video"><span class="badge">' + (v.type === "chaine" ? "Chaîne" : "Recherche") + "</span><div><strong>" + esc(v.titre) +
        "</strong><p>" + esc(v.detail || "") + "</p>" +
        (url ? '<a href="' + url + '" target="_blank" rel="noopener noreferrer">Lancer la recherche sur YouTube (connexion Internet requise)</a>' : "") + "</div></li>";
    }).join("");
    return '<p class="lead">Suggestions de chaînes et de recherches francophones. Vérifiez toujours la date de publication : privilégiez les vidéos récentes.</p>' +
      '<ul class="videos">' + (items || "<li>Aucune suggestion pour ce chapitre.</li>") + "</ul>" +
      '<section class="card"><h3>Mes vidéos et notes</h3><p>Collez ici les liens des vidéos que vous avez retenues et vos notes. Enregistrement automatique dans ce navigateur.</p>' +
      '<textarea id="notes" rows="8" placeholder="https://… — titre de la vidéo — ce que j\'en retiens">' + esc(safeNotesGet(id)) + '</textarea><p class="msg" id="notesMsg" role="status"></p></section>';
  }

  /* ---------- Page chapitre ---------- */
  function chapterPage(id, tab) {
    var meta = C.getChapterMeta(id);
    if (!meta) return C.views.notFound();
    var ch = C.data.chapters[id];
    var ex = C.data.exos[id];
    var current = TABS.some(function (t) { return t.id === tab; }) ? tab : "cours";
    var num = H.moduleNumber(meta.module) + "." + (meta.index + 1);
    var st = P.status(id);
    var tabs = TABS.map(function (t) {
      var count = t.id === "exercices" && ex && ex.exercices ? ' <span class="count">' + ex.exercices.length + "</span>" : "";
      return '<a role="tab" aria-selected="' + (t.id === current) + '" class="tab' + (t.id === current ? " active" : "") + '" href="#/c/' + id + "/" + t.id + '">' + t.label + count + "</a>";
    }).join("");
    var body = { cours: tabCours, exercices: tabExercices, quiz: tabQuiz, tp: tabTp, videos: tabVideos }[current](id, current === "cours" || current === "videos" ? ch : ex);
    var prev = C.prevChapter(id), next = C.nextChapter(id);
    var pager = '<nav class="pager">' +
      (prev ? '<a class="pager-prev" href="#/c/' + prev.id + '"><small>Chapitre précédent</small><span>' + esc(prev.titre) + "</span></a>" : "<span></span>") +
      (meta.index === meta.module.chapitres.length - 1 ? '<a class="pager-next" href="#/p/' + meta.module.id + '"><small>Fin du module</small><span>Projet de synthèse</span></a>' :
        (next ? '<a class="pager-next" href="#/c/' + next.id + '"><small>Chapitre suivant</small><span>' + esc(next.titre) + "</span></a>" : "<span></span>")) + "</nav>";
    return '<nav class="crumbs"><a href="#/">Tableau de bord</a><span>/</span><a href="#/m/' + meta.module.id + '">Module ' + H.moduleNumber(meta.module) +
      "</a><span>/</span><span>Chapitre " + num + "</span></nav>" +
      '<header class="page-head"><p class="eyebrow">' + esc(meta.module.titre) + "</p><h1><span class=\"h-num\">" + num + "</span> " + esc(meta.titre) + "</h1>" +
      '<p class="meta">' + H.statusDot(st) + " " + H.STATUS_LABEL[st] + " · Durée estimée : " + esc(meta.duree) + "</p></header>" +
      '<div class="tabs" role="tablist">' + tabs + "</div>" + '<div class="tab-body">' + body + "</div>" + pager;
  }

  function mountChapter(root, id, tab) {
    var ex = C.data.exos[id];
    var mount = root.querySelector("#quizMount");
    if (mount && ex && ex.quiz) {
      C.quiz.render(mount, ex.quiz.questions, {
        seuil: ex.quiz.seuil, immediate: true,
        onFinish: function (score) { P.recordQuiz(id, score, ex.quiz.seuil); return P.chapter(id).quiz.meilleur; }
      });
    }
    var notes = root.querySelector("#notes");
    if (notes) {
      var timer = null;
      notes.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          var ok = safeNotesSet(id, notes.value);
          root.querySelector("#notesMsg").textContent = ok ? "Enregistré." : "Impossible d'enregistrer : stockage local bloqué.";
        }, 400);
      });
    }
    P.setDernier(id);
  }

  /* ---------- Projet de synthèse ---------- */
  function projetPage(modId) {
    var mod = C.getModule(modId);
    if (!mod) return C.views.notFound();
    var p = C.data.projets[modId];
    var head = '<nav class="crumbs"><a href="#/">Tableau de bord</a><span>/</span><a href="#/m/' + mod.id + '">Module ' + H.moduleNumber(mod) +
      "</a><span>/</span><span>Projet</span></nav>";
    if (!p) return head + '<header class="page-head"><h1>' + esc(mod.projet) + "</h1></header>" + missing("Le projet");
    var total = (p.grille || []).reduce(function (s, g) { return s + g.points; }, 0);
    var fait = P.projetFait(modId);
    return head + '<header class="page-head"><p class="eyebrow">Projet de synthèse · Module ' + H.moduleNumber(mod) + "</p><h1>" + esc(p.titre) + "</h1>" +
      '<p class="meta">Durée estimée : ' + esc(p.duree) + "</p></header>" +
      '<section class="card"><h2>Contexte</h2><div class="prose">' + p.contexte + "</div></section>" +
      '<div class="intro-grid"><section class="card"><h2>Cahier des charges</h2>' + list(p.cahierDesCharges, "checks") + "</section>" +
      '<section class="card"><h2>Livrables attendus</h2>' + list(p.livrables) + "</section></div>" +
      '<h2 class="section-title">Démarche proposée</h2><ol class="tp-steps">' + p.etapes.map(function (s, i) {
        return '<li class="tp-step"><h3><span>' + (i + 1) + "</span>" + esc(s.titre) + '</h3><div class="prose">' + s.html + "</div></li>";
      }).join("") + "</ol>" +
      '<section class="card"><h2>Grille d\'évaluation (' + total + ' points)</h2><table><thead><tr><th>Critère</th><th>Points</th></tr></thead><tbody>' +
      (p.grille || []).map(function (g) { return "<tr><td>" + esc(g.critere) + "</td><td>" + g.points + "</td></tr>"; }).join("") + "</tbody></table></section>" +
      '<details class="correction big"><summary>Afficher le corrigé (après avoir réalisé le projet)</summary><div class="prose">' + p.corrige + "</div></details>" +
      '<div class="read-toggle"><button class="btn ' + (fait ? "" : "primary") + '" data-action="toggle-projet" data-module="' + modId + '">' +
      (fait ? "Projet réalisé (annuler)" : "J'ai réalisé ce projet") + "</button></div>" + projetPager(mod);
  }

  function projetPager(mod) {
    var mods = C.manifest.modules;
    var i = mods.indexOf(mod);
    var lastCh = mod.chapitres[mod.chapitres.length - 1];
    var next = mods[i + 1];
    return '<nav class="pager"><a class="pager-prev" href="#/c/' + lastCh.id + '"><small>Chapitre précédent</small><span>' + esc(lastCh.titre) + "</span></a>" +
      (next ? '<a class="pager-next" href="#/m/' + next.id + '"><small>Module suivant</small><span>' + esc(next.titre) + "</span></a>"
        : '<a class="pager-next" href="#/examen"><small>Fin du parcours</small><span>Examen final</span></a>') + "</nav>";
  }

  /* ---------- Examen final ---------- */
  function examenPage() {
    var e = C.data.examen;
    var head = '<nav class="crumbs"><a href="#/">Tableau de bord</a><span>/</span><span>Examen final</span></nav>';
    if (!e) return head + '<header class="page-head"><h1>Examen final</h1></header>' + missing("L'examen");
    var prev = P.get().examen;
    return head + '<header class="page-head"><p class="eyebrow">Validation du parcours</p><h1>Examen final</h1>' +
      '<p class="lead">' + e.questions.length + " questions couvrant les " + C.manifest.modules.length + " modules, puis " + (e.casPratiques || []).length +
      " cas pratiques. Durée conseillée : " + esc(e.duree) + ". Seuil de réussite : " + e.seuil + " %. La correction s'affiche une fois toutes les réponses validées." +
      (prev ? " Meilleur score : " + prev.meilleur + " %." : "") + "</p></header>" +
      '<h2 class="section-title">Partie 1 — Questionnaire</h2><div id="examMount"></div><div id="examDetail"></div>' +
      '<h2 class="section-title">Partie 2 — Cas pratiques</h2>' + (e.casPratiques || []).map(function (c, i) {
        return '<section class="card exo"><header><span class="exo-num">Cas ' + (i + 1) + "</span></header><h3>" + esc(c.titre) + '</h3><div class="prose">' + c.enonce + "</div>" +
          '<details class="correction"><summary>Afficher le corrigé</summary><div class="prose">' + c.corrige + "</div></details></section>";
      }).join("");
  }

  function examDetail(list, answers) {
    var byMod = {};
    list.forEach(function (q, i) {
      var m = q.module || "autre";
      byMod[m] = byMod[m] || { ok: 0, n: 0 };
      byMod[m].n += 1;
      if (answers[i] === q.bonne) byMod[m].ok += 1;
    });
    var rows = Object.keys(byMod).sort().map(function (m) {
      var mod = C.getModule(m);
      var r = byMod[m];
      var pct = Math.round((r.ok / r.n) * 100);
      return "<tr><td>" + esc(mod ? mod.titre : m) + "</td><td>" + r.ok + " / " + r.n + "</td><td>" + H.bar(pct) + "</td><td>" +
        (pct < 60 && mod ? '<a href="#/m/' + m + '">Réviser</a>' : "") + "</td></tr>";
    }).join("");
    return '<section class="card"><h3>Résultats par module</h3><table><thead><tr><th>Module</th><th>Score</th><th>Niveau</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></section>";
  }

  function mountExamen(root) {
    var e = C.data.examen;
    var mount = root.querySelector("#examMount");
    if (!e || !mount) return;
    C.quiz.render(mount, e.questions, {
      seuil: e.seuil, immediate: false,
      onFinish: function (score, list, answers) {
        P.recordExamen(score, e.seuil);
        root.querySelector("#examDetail").innerHTML = examDetail(list, answers);
        return P.get().examen.meilleur;
      }
    });
  }

  C.pages = { chapter: chapterPage, mountChapter: mountChapter, projet: projetPage, examen: examenPage, mountExamen: mountExamen };
})();
