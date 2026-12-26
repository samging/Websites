import { Fragment } from "react";

/*
 * The colors of the code boxes, with no library: a list of patterns for each language, tried in order at every place.
 */
const KOTLIN = "package|import|fun|val|var|if|else|when|for|while|do|return|class|object|interface|try|catch|finally|throw|in|is|as|null|true|false|this|private|public|internal|override|data|enum|companion";
const JAVA = "package|import|public|private|protected|class|interface|enum|static|final|void|throws|throw|new|try|catch|finally|return|if|else|for|while|do|var|null|true|false|this|extends|implements|int|long|boolean";

const cLike = (keywords) => [
  ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
  ["string", /"(?:\\.|[^"\\\n])*"/],
  ["annotation", /@[A-Za-z_]\w*/],
  ["keyword", new RegExp(`\\b(?:${keywords})\\b`)],
  ["number", /\b\d+(?:\.\d+)?[fFL]?\b/],
  ["type", /\b[A-Z]\w*\b/],
  ["call", /\b[a-z_]\w*(?=\s*[({<])/],
];

const LANGUAGES = {
  kotlin: cLike(KOTLIN),
  java: cLike(JAVA),
  xml: [
    ["comment", /<!--[\s\S]*?-->/],
    ["tag", /<\/?[\w:.-]+|\/?>/],
    ["attr", /\b[\w:-]+(?==)/],
    ["string", /"[^"]*"/],
    ["property", /\$\{[^}]*\}/],
  ],
  json: [
    ["attr", /"(?:\\.|[^"\\])*"(?=\s*:)/],
    ["string", /"(?:\\.|[^"\\])*"/],
    ["number", /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/],
    ["keyword", /\b(?:true|false|null)\b/],
  ],
  shell: [
    ["comment", /(?:^|\s)#[^\n]*/],
    ["string", /"(?:\\.|[^"\\])*"|'[^']*'/],
    ["property", /\$\([^)]*\)|\$\{?\w+\}?/],
    ["flag", /(?:^|\s)--?[\w.-]+(?:=\S*)?/],
  ],
};

/** [text] in pieces, [kind, piece], the kind null where nothing matched */
function pieces(text, rules) {
  const joined = new RegExp(rules.map(([, pattern]) => `(${pattern.source})`).join("|"), "gm");
  const found = [];
  let last = 0;
  for (const match of text.matchAll(joined)) {
    if (!match[0]) continue;
    if (match.index > last) found.push([null, text.slice(last, match.index)]);
    found.push([rules[match.slice(1).findIndex((group) => group !== undefined)][0], match[0]]);
    last = match.index + match[0].length;
  }
  if (last < text.length) found.push([null, text.slice(last)]);
  return found;
}

/** A shell line: the command, then its words; a line the program printed is quiet */
function shellLine(line, printed) {
  if (!line) return [];
  if (printed) return [["output", line]];
  if (/^\s*#/.test(line)) return [["comment", line]];
  const command = line.match(/^\S+/)?.[0] ?? "";
  return [["command", command], ...pieces(line.slice(command.length), LANGUAGES.shell)];
}

/** A line of the interpreter's prompt: Kotlin, or a :command, after >>>; the rest was printed */
function promptLine(line) {
  const match = line.match(/^(\s*)(>>> ?|\.\.\.(?: |$))(.*)$/);
  if (!match) return [["output", line]];
  const [, indent, prompt, rest] = match;
  return [[null, indent], ["prompt", prompt], ...(rest.startsWith(":") ? [["command", rest]] : pieces(rest, LANGUAGES.kotlin))];
}

export function Highlighted({ lang, out, text }) {
  const byLine = lang === "shell" ? (line, i) => shellLine(line, out.includes(i + 1)) : lang === "prompt" ? promptLine : null;
  const all = byLine
    ? text.split("\n").flatMap((line, i) => (i ? [[null, "\n"], ...byLine(line, i)] : byLine(line, i)))
    : LANGUAGES[lang] ? pieces(text, LANGUAGES[lang]) : [[null, text]];
  return all.map(([kind, piece], i) => (kind ? <span key={i} className={`hl-${kind}`}>{piece}</span> : <Fragment key={i}>{piece}</Fragment>));
}
