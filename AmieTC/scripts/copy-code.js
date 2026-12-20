// A copy button on every code box. A box of prompt lines (>>> ...) or shell lines ($ ...) copies only what is typed,
// without the prompt and without what amie prints back; any other box copies as it is.
(function () {
  // The same marks as the install box's copy button on the home page
  var COPY = "\u2750", COPIED = "\u29C9";
  function typed(pre) {
    var text = pre.innerText.replace(/\n$/, "");
    var lines = text.split("\n");
    var prompt = lines.filter(function (l) { return /^\s*>>> /.test(l); });
    if (prompt.length) return prompt.map(function (l) { return l.replace(/^\s*>>> /, ""); }).join("\n");
    var shell = lines.filter(function (l) { return /^\s*\$ /.test(l); });
    if (shell.length) return shell.map(function (l) { return l.replace(/^\s*\$ /, ""); }).join("\n");
    return text;
  }
  function add(pre) {
    if (pre.parentNode.classList && pre.parentNode.classList.contains("code-box")) return;
    var box = document.createElement("div");
    box.className = "code-box";
    pre.parentNode.insertBefore(box, pre);
    box.appendChild(pre);
    var button = document.createElement("button");
    button.className = "copy-code";
    button.type = "button";
    button.textContent = COPY;
    button.title = "Copy";
    button.setAttribute("aria-label", "Copy the code");
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(typed(pre)).then(function () {
        button.textContent = COPIED;
        setTimeout(function () { button.textContent = COPY; }, 1200);
      }, function () {
        button.title = "Can't copy";
        setTimeout(function () { button.title = "Copy"; }, 1200);
      });
    });
    box.appendChild(button);
  }
  function all() { document.querySelectorAll(".center-content pre, pre.library-code").forEach(add); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
