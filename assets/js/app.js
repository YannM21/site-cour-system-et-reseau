/* app.js — routeur par ancre (#/…), rendu, événements globaux, thème. */
(function () {
  "use strict";
  var C = window.COURSE;
  var P = C.progress;
  var main = document.getElementById("main");
  var side = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var menuBtn = document.getElementById("menuBtn");
  var searchInput = document.getElementById("searchInput");
  var route = { view: "home" };
  var SEARCH_DELAY_MS = 300;

  /* ---------- Routage ---------- */
  function parse(hash) {
    var parts = (hash || "").replace(/^#\/?/, "").split("/");
    var head = parts[0] || "";
    switch (head) {
      case "": return { view: "home" };
      case "m": return { view: "module", module: parts[1] };
      case "c": return { view: "chapter", chapter: parts[1], tab: parts[2] || "cours" };
      case "p": return { view: "projet", module: parts[1] };
      case "examen": return { view: "examen" };
      case "glossaire": return { view: "glossaire" };
      case "parametres": return { view: "parametres" };
      case "recherche": return { view: "recherche", q: decodeURIComponent(parts.slice(1).join("/") || "") };
      default: return { view: "404" };
    }
  }

  function pageHtml(r) {
    switch (r.view) {
      case "home": return C.views.home();
      case "module": return C.views.modulePage(r.module);
      case "chapter": return C.getChapterMeta(r.chapter) ? C.pages.chapter(r.chapter, r.tab) : C.views.notFound();
      case "projet": return C.pages.projet(r.module);
      case "examen": return C.pages.examen();
      case "glossaire": return C.views.glossaryPage();
      case "parametres": return C.views.settingsPage();
      case "recherche": return C.views.searchPage(r.q);
      default: return C.views.notFound();
    }
  }

  function title(r) {
    var base = C.manifest.titre;
    if (r.view === "chapter" && C.getChapterMeta(r.chapter)) return C.getChapterMeta(r.chapter).titre + " — " + base;
    if ((r.view === "module" || r.view === "projet") && C.getModule(r.module)) return C.getModule(r.module).titre + " — " + base;
    var names = { examen: "Examen final", glossaire: "Glossaire", parametres: "Progression", recherche: "Recherche" };
    return names[r.view] ? names[r.view] + " — " + base : base;
  }

  function renderSidebar() {
    side.innerHTML = C.views.sidebar(route);
    var active = side.querySelector(".active");
    if (active && active.scrollIntoView && window.innerWidth > 960) active.scrollIntoView({ block: "nearest" });
  }

  function enhance(root) {
    Array.prototype.forEach.call(root.querySelectorAll("pre"), function (pre) {
      if (pre.querySelector(".copy") || pre.classList.contains("schema")) return;
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "copy"; btn.textContent = "Copier";
      btn.setAttribute("aria-label", "Copier le contenu du bloc");
      pre.appendChild(btn);
    });
    Array.prototype.forEach.call(root.querySelectorAll(".prose table"), function (t) {
      if (t.parentNode.classList.contains("table-wrap")) return;
      var w = document.createElement("div"); w.className = "table-wrap";
      t.parentNode.insertBefore(w, t); w.appendChild(t);
    });
  }

  function render(keepScroll) {
    route = parse(location.hash);
    main.innerHTML = pageHtml(route);
    document.title = title(route);
    enhance(main);
    if (route.view === "chapter" && C.getChapterMeta(route.chapter)) C.pages.mountChapter(main, route.chapter, route.tab);
    if (route.view === "examen") C.pages.mountExamen(main);
    if (route.view === "recherche") searchInput.value = route.q;
    renderSidebar();
    closeMenu();
    if (!keepScroll) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }

  /* ---------- Menu mobile ---------- */
  function openMenu() { document.body.classList.add("menu-open"); scrim.hidden = false; menuBtn.setAttribute("aria-expanded", "true"); }
  function closeMenu() { document.body.classList.remove("menu-open"); scrim.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", function () { if (document.body.classList.contains("menu-open")) closeMenu(); else openMenu(); });
  scrim.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Thème ---------- */
  function effectiveTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.getElementById("themeBtn").addEventListener("click", function () {
    var next = effectiveTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("ssr.theme", next); } catch (e) { /* thème non mémorisé */ }
  });

  /* ---------- Recherche ---------- */
  var searchTimer = null;
  function goSearch(q) {
    var target = "#/recherche/" + encodeURIComponent(q.trim());
    if (location.hash === target) return;
    if (route.view === "recherche") history.replaceState(null, "", target); else history.pushState(null, "", target);
    render();
  }
  document.getElementById("searchForm").addEventListener("submit", function (e) { e.preventDefault(); goSearch(searchInput.value); });
  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    var q = searchInput.value;
    if (q.trim().length < 2) return;
    searchTimer = setTimeout(function () { goSearch(q); searchInput.focus(); }, SEARCH_DELAY_MS);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") { e.preventDefault(); searchInput.focus(); }
  });

  /* ---------- Actions dans la page ---------- */
  function downloadProgress() {
    var blob = new Blob([P.exporter()], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "progression-systemes-reseaux-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function copyPre(btn) {
    var pre = btn.parentNode;
    var text = (pre.querySelector("code") || pre).innerText.replace(/Copier$|Copié$/, "").trim();
    function done(ok) { btn.textContent = ok ? "Copié" : "Échec"; setTimeout(function () { btn.textContent = "Copier"; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  }

  main.addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn) return;
    if (btn.classList.contains("copy")) { copyPre(btn); return; }
    var action = btn.getAttribute("data-action");
    if (action === "toggle-lu") { P.setLu(route.chapter, !P.chapter(route.chapter).lu); render(true); }
    else if (action === "toggle-projet") { var m = btn.getAttribute("data-module"); P.setProjet(m, !P.projetFait(m)); render(true); }
    else if (action === "export") downloadProgress();
    else if (action === "reset" && window.confirm("Effacer toute la progression ? Cette action est irréversible.")) { P.reset(); render(); }
  });

  main.addEventListener("change", function (e) {
    var input = e.target;
    if (input.getAttribute("data-action") !== "import" || !input.files || !input.files[0]) return;
    var reader = new FileReader();
    reader.onload = function () {
      var msg = document.getElementById("importMsg");
      try { P.importer(String(reader.result)); msg.textContent = "Progression importée."; renderSidebar(); }
      catch (err) { msg.textContent = "Import impossible : " + err.message; }
    };
    reader.readAsText(input.files[0]);
  });

  main.addEventListener("input", function (e) {
    if (e.target.id !== "glFilter") return;
    var q = C.util.normalize(e.target.value);
    Array.prototype.forEach.call(main.querySelectorAll(".gl-item"), function (it) {
      it.hidden = q && it.getAttribute("data-k").indexOf(q) === -1;
    });
  });

  P.onChange(renderSidebar);
  window.addEventListener("hashchange", function () { render(); });

  /* ---------- Démarrage ---------- */
  C.loadAll(function (missing) {
    C.missing = missing;
    C.search.build();
    render();
  });
})();
