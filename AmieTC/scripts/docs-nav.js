// The docs' side menu: its pointer marks the section you are reading. It follows the page as it scrolls, and a click
// on an entry moves it at once. The pointers of the other entries are hidden but keep their place, so nothing shifts.
(function () {
  let items = [];
  let holdUntil = 0;

  function collect() {
    items = [];
    for (const block of document.querySelectorAll(".navbar-docs .dbg-block")) {
      const icon = block.querySelector(".nav-icon");
      const link = block.querySelector('a[href^="#"]');
      if (!icon || !link) continue;
      const target = document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1)));
      if (target) items.push({ icon, link, target });
    }
    items.sort((a, b) => a.target.getBoundingClientRect().top - b.target.getBoundingClientRect().top);
  }

  function show(icon) {
    for (const it of items) {
      const on = it.icon === icon;
      it.icon.style.display = "inline-block";
      it.icon.style.visibility = on ? "visible" : "hidden";
      it.icon.classList.toggle("nav-icon-active", on);
    }
  }

  // the entries' onclick="moveArrow('<icon id>')" call this
  window.moveArrow = function (id) {
    const icon = document.getElementById(id);
    if (!icon) return;
    show(icon);
    holdUntil = Date.now() + 600;   // the jump to the section scrolls the page: don't let that move it again
  };

  function follow() {
    if (!items.length || Date.now() < holdUntil) return;
    const line = 140;                // a section counts as read once its top passes this far below the window's top
    let current = items[0];
    for (const it of items) {
      if (it.target.getBoundingClientRect().top <= line) current = it;
    }
    const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (bottom) current = items[items.length - 1];
    show(current.icon);
  }

  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; follow(); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    collect();
    const hashed = items.find(it => "#" + it.target.id === location.hash);
    if (hashed) show(hashed.icon); else follow();
    // the menu is a box that scrolls when it is taller than its room: it opens at the page you are on
    const menu = document.querySelector(".navbar-docs");
    const here = menu && menu.querySelector(".nav-current");
    if (here && menu.scrollHeight > menu.clientHeight) {
      const top = here.getBoundingClientRect().top - menu.getBoundingClientRect().top;
      if (top > menu.clientHeight / 2) menu.scrollTop += top - menu.clientHeight / 3;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", () => {
      const it = items.find(x => "#" + x.target.id === location.hash);
      if (it) { show(it.icon); holdUntil = Date.now() + 600; }
    });
  });
})();
