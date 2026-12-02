/* quiz.js — moteur de quiz : correction immédiate (chapitres) ou différée (examen). */
(function () {
  "use strict";
  var C = window.COURSE;
  var esc = C.util.esc;
  var LETTERS = ["A", "B", "C", "D", "E", "F"];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function questionHtml(q, i, total) {
    var tag = q.module ? '<span class="q-tag">' + esc(q.module.toUpperCase()) + "</span>" : "";
    var choices = q.choix.map(function (c, ci) {
      return '<button type="button" class="choice" data-q="' + i + '" data-c="' + ci + '">' +
        '<span class="choice-letter">' + LETTERS[ci] + "</span><span>" + esc(c) + "</span></button>";
    }).join("");
    return '<fieldset class="question" id="q' + i + '">' +
      '<legend><span class="q-num">Question ' + (i + 1) + " / " + total + "</span>" + tag +
      '<span class="q-text">' + esc(q.q) + "</span></legend>" +
      '<div class="choices">' + choices + "</div>" +
      '<div class="feedback" hidden></div></fieldset>';
  }

  function showFeedback(root, q, i, chosen) {
    var box = root.querySelector("#q" + i);
    var ok = chosen === q.bonne;
    box.classList.add(ok ? "is-correct" : "is-wrong");
    Array.prototype.forEach.call(box.querySelectorAll(".choice"), function (b) {
      var ci = Number(b.getAttribute("data-c"));
      b.disabled = true;
      if (ci === q.bonne) b.classList.add("good");
      if (ci === chosen && !ok) b.classList.add("bad");
    });
    var fb = box.querySelector(".feedback");
    fb.hidden = false;
    fb.innerHTML = "<strong>" + (ok ? "Bonne réponse." : "Réponse incorrecte. La bonne réponse est " + LETTERS[q.bonne] + ".") +
      "</strong> " + esc(q.explication || "");
  }

  function resultHtml(score, seuil, good, total, best) {
    var passed = score >= seuil;
    return '<div class="quiz-result ' + (passed ? "pass" : "fail") + '">' +
      '<div class="score-ring" style="--p:' + score + '"><span>' + score + "%</span></div>" +
      "<div><h3>" + (passed ? "Quiz validé" : "Quiz non validé") + "</h3>" +
      "<p>" + good + " bonne(s) réponse(s) sur " + total + ". Seuil de validation : " + seuil + " %." +
      (best != null ? " Meilleur score : " + best + " %." : "") + "</p>" +
      "<p>" + (passed ? "Vous pouvez passer à la suite." : "Relisez les explications ci-dessus et les sections du cours concernées, puis recommencez.") + "</p>" +
      '<button type="button" class="btn" data-action="restart">Recommencer (questions mélangées)</button></div></div>';
  }

  /* opts : { seuil, immediate (bool), onFinish(scorePct) -> meilleur score éventuel } */
  function render(container, questions, opts) {
    var seuil = opts.seuil || 70;
    var immediate = opts.immediate !== false;
    var list = opts.shuffled ? shuffle(questions) : questions.slice();
    var answers = {};

    container.innerHTML = '<div class="quiz">' +
      '<div class="quiz-bar"><span class="quiz-count">0 / ' + list.length + ' répondue(s)</span>' +
      '<div class="bar"><span style="width:0%"></span></div></div>' +
      list.map(function (q, i) { return questionHtml(q, i, list.length); }).join("") +
      (immediate ? "" : '<button type="button" class="btn primary" data-action="submit" disabled>Valider l\'examen</button>') +
      '<div class="quiz-out"></div></div>';
    var root = container.querySelector(".quiz");

    function answeredCount() { return Object.keys(answers).length; }
    function updateBar() {
      var n = answeredCount();
      root.querySelector(".quiz-count").textContent = n + " / " + list.length + " répondue(s)";
      root.querySelector(".bar span").style.width = Math.round((n / list.length) * 100) + "%";
      var submit = root.querySelector('[data-action="submit"]');
      if (submit) submit.disabled = n < list.length;
    }
    function finish() {
      var good = list.filter(function (q, i) { return answers[i] === q.bonne; }).length;
      var score = Math.round((good / list.length) * 100);
      var best = opts.onFinish ? opts.onFinish(score, list, answers) : null;
      var out = root.querySelector(".quiz-out");
      out.innerHTML = resultHtml(score, seuil, good, list.length, best);
      out.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    root.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button");
      if (!btn || !root.contains(btn)) return;
      var action = btn.getAttribute("data-action");
      if (action === "restart") { render(container, questions, Object.assign({}, opts, { shuffled: true })); container.scrollIntoView({ behavior: "smooth" }); return; }
      if (action === "submit") {
        list.forEach(function (q, i) { showFeedback(root, q, i, answers[i]); });
        btn.disabled = true;
        finish();
        return;
      }
      if (!btn.classList.contains("choice")) return;
      var qi = Number(btn.getAttribute("data-q"));
      var ci = Number(btn.getAttribute("data-c"));
      if (immediate) {
        if (answers[qi] !== undefined) return;
        answers[qi] = ci;
        showFeedback(root, list[qi], qi, ci);
        updateBar();
        if (answeredCount() === list.length) finish();
      } else {
        answers[qi] = ci;
        Array.prototype.forEach.call(root.querySelectorAll("#q" + qi + " .choice"), function (b) {
          b.classList.toggle("selected", Number(b.getAttribute("data-c")) === ci);
        });
        updateBar();
      }
    });
  }

  C.quiz = { render: render, shuffle: shuffle };
})();
