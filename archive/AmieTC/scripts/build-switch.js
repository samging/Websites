// Three picks for the whole page: the build tool (data-build: gradle, maven), the language (data-lang: kotlin, java)
// and the system a shell box is for (data-os: mac, linux, windows; the visitor's own at first).
// A tab with data-build, data-lang or data-os picks it everywhere; a .build-panel shows when every pick it names is the current one.
// The picks are kept for the next visit.
(function () {
  var KINDS = ["build", "lang", "os"];
  function system() {
    var agent = navigator.userAgent;
    return /Windows/.test(agent) ? "windows" : /Linux|X11/.test(agent) && !/Android/.test(agent) ? "linux" : "mac";
  }
  var state = {};

  function read(kind) {
    try { return localStorage.getItem("amie-" + kind); } catch (e) { return null; }
  }
  function keep(kind, value) {
    try { localStorage.setItem("amie-" + kind, value); } catch (e) { /* a private window keeps no pick */ }
  }

  function show() {
    document.querySelectorAll(".build-tabs button").forEach(function (tab) {
      var on = KINDS.some(function (k) { return tab.hasAttribute("data-" + k) && tab.getAttribute("data-" + k) === state[k]; });
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".build-panel").forEach(function (panel) {
      panel.hidden = !KINDS.every(function (k) {
        return !panel.hasAttribute("data-" + k) || panel.getAttribute("data-" + k) === state[k];
      });
    });
  }

  function all() {
    KINDS.forEach(function (kind) {
      var tabs = document.querySelectorAll(".build-tabs button[data-" + kind + "]");
      if (!tabs.length) return;
      var kept = read(kind), known = false;
      tabs.forEach(function (tab) {
        if (tab.getAttribute("data-" + kind) === kept) known = true;
        tab.addEventListener("click", function () {
          state[kind] = tab.getAttribute("data-" + kind);
          keep(kind, state[kind]);
          show();
        });
      });
      state[kind] = known ? kept : kind === "os" ? system() : tabs[0].getAttribute("data-" + kind);
    });
    show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
