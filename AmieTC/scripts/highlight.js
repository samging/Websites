// Colors the code boxes that name their language: <code class="lang-kotlin">, lang-java, lang-xml, lang-json,
// lang-shell (every line typed but those data-out numbers) or lang-prompt (lines typed at amie's >>> prompt, in Kotlin).
// A box with no lang- class is left as it is. No library: one pattern a language, run once on load.
(function () {
  var KOTLIN_KEYWORDS = "package|import|fun|val|var|if|else|when|for|while|do|return|class|object|interface|" +
    "try|catch|finally|throw|in|is|as|null|true|false|this|private|public|internal|override|data|enum|companion";
  var JAVA_KEYWORDS = "package|import|public|private|protected|class|interface|enum|static|final|void|throws|throw|new|" +
    "try|catch|finally|return|if|else|for|while|do|var|null|true|false|this|extends|implements|int|long|boolean";

  // Kotlin and Java share their marks but for the keywords
  function cLike(keywords) {
    return [
      ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
      ["string", /"(?:\\.|[^"\\\n])*"/],
      ["annotation", /@[A-Za-z_]\w*/],
      ["keyword", new RegExp("\\b(?:" + keywords + ")\\b")],
      ["number", /\b\d+(?:\.\d+)?[fFL]?\b/],
      ["type", /\b[A-Z]\w*\b/],
      ["call", /\b[a-z_]\w*(?=\s*[({<])/]
    ];
  }

  var LANGS = {
    kotlin: cLike(KOTLIN_KEYWORDS),
    java: cLike(JAVA_KEYWORDS),
    xml: [
      ["comment", /<!--[\s\S]*?-->/],
      ["tag", /<\/?[\w:.-]+|\/?>/],
      ["attr", /\b[\w:-]+(?==)/],
      ["string", /"[^"]*"/],
      ["property", /\$\{[^}]*\}/]
    ],
    shell: [
      ["prompt", /^\$ /m],
      ["comment", /(?:^|\s)#[^\n]*/],
      ["string", /"(?:\\.|[^"\\])*"|'[^']*'/],
      ["property", /\$\([^)]*\)|\$\{?\w+\}?/],
      ["flag", /(?:^|\s)--?[\w.-]+(?:=\S*)?/]
    ],
    json: [
      ["attr", /"(?:\\.|[^"\\])*"(?=\s*:)/],
      ["string", /"(?:\\.|[^"\\])*"/],
      ["number", /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/],
      ["keyword", /\b(?:true|false|null)\b/]
    ]
  };

  function escape(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function span(kind, text) {
    return '<span class="hl-' + kind + '">' + escape(text) + "</span>";
  }

  // One pass over the text: at each place, the rule listed first that matches there wins
  function color(text, rules) {
    var joined = new RegExp(rules.map(function (r) { return "(" + r[1].source + ")"; }).join("|"), "gm");
    var out = "", last = 0, m;
    while ((m = joined.exec(text)) !== null) {
      if (m[0] === "") { joined.lastIndex++; continue; }
      out += escape(text.slice(last, m.index));
      for (var i = 1; i < m.length; i++) {
        if (m[i] !== undefined) { out += span(rules[i - 1][0], m[0]); break; }
      }
      last = m.index + m[0].length;
    }
    return out + escape(text.slice(last));
  }

  // A shell box: every line is typed but the lines amie prints back, which data-out numbers (from 1) and are kept quiet
  function colorShell(text, out) {
    var quiet = {};
    (out || "").split(",").forEach(function (n) { if (n) quiet[n] = true; });
    return text.split("\n").map(function (line, i) {
      if (quiet[i + 1]) return line === "" ? "" : span("output", line);
      if (/^\s*(#|$)/.test(line)) return line === "" ? "" : span("comment", line);
      var cmd = line.match(/^\S+/);
      return (cmd ? span("command", cmd[0]) : "") + color(line.slice(cmd ? cmd[0].length : 0), LANGS.shell.slice(1));
    }).join("\n");
  }

  // A prompt box: a line typed at >>> (or continued at ...) is Kotlin, or a :command; the rest is what amie printed
  function colorPrompt(text) {
    return text.split("\n").map(function (line) {
      var m = line.match(/^(\s*)(>>> ?|\.\.\.(?: |$))(.*)$/);
      if (!m) return line.trim() === "" ? line : span("output", line);
      var typed = /^:/.test(m[3]) ? span("command", m[3]) : color(m[3], LANGS.kotlin);
      return m[1] + span("prompt", m[2]) + typed;
    }).join("\n");
  }

  function all() {
    document.querySelectorAll("pre code[class*='lang-']").forEach(function (code) {
      var lang = (code.className.match(/lang-(\w+)/) || [])[1];
      var text = code.textContent;
      if (lang === "shell") code.innerHTML = colorShell(text, code.getAttribute("data-out"));
      else if (lang === "prompt") code.innerHTML = colorPrompt(text);
      else if (LANGS[lang]) code.innerHTML = color(text, LANGS[lang]);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
