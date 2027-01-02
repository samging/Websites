// `npm run check`, after a build: every link, image and #anchor of dist/ leads somewhere, the menu lists every docs page, and
// an ort block is a function (fun ask(…) = ortClosable { … }) or is taken by delegation (val label by ortClosable { … }). The name the program had before is in no page, but for its repositories' addresses. A function of the
// library is imported and called bare: initModel(…), not vektor.initModel(…)
import { access, readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const files = (await readdir(dist, { recursive: true })).filter((file) => file.endsWith(".html"));
const pages = new Map(await Promise.all(files.map(async (file) => [join(dist, file), await readFile(join(dist, file), "utf8")])));
const ids = new Map([...pages].map(([file, html]) => [file, [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])]));
const problems = [];

for (const [file, html] of pages) {
  const name = relative(dist, file);
  const seen = ids.get(file);
  new Set(seen.filter((id, i) => seen.indexOf(id) !== i)).forEach((id) => problems.push(`${name}: two elements have the id ${id}`));
  for (const [, address] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(address)) continue;
    const [path, anchor] = address.replace(/&amp;/g, "&").split("#");
    const target = path ? resolve(dirname(file), path) : file;
    if (!(await access(target).then(() => true, () => false))) problems.push(`${name}: ${address} is not there`);
    else if (anchor && !ids.get(target)?.includes(decodeURIComponent(anchor))) problems.push(`${name}: ${address} has no such anchor`);
  }
}
const menu = pages.get(join(dist, "docs/library.html")) + pages.get(join(dist, "docs/gettingStarted.html"));
for (const file of files.filter((f) => f.startsWith("docs/"))) {
  if (!menu.includes(`href="${file.slice(5)}`) && file !== "docs/hfToken.html") problems.push(`${file} is in no menu`);
}

const text = (html) => html.replace(/<\/?(?:span|code|a|strong|em)\b[^>]*>/g, "").replace(/<[^>]+>/g, "\n").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
const prompt = join(dirname(fileURLToPath(import.meta.url)), "../src/data/claude-prompt.md");
for (const [name, words] of [...[...pages].map(([file, html]) => [relative(dist, file), text(html)]), ["claude-prompt.md", await readFile(prompt, "utf8")]]) {
  for (const m of words.replace(/Amie(?:Cli|Conversion)\b/g, "").matchAll(/.{0,30}amie.{0,30}/gi)) problems.push(`${name}: the program is called Vektor, not as in "${m[0].trim()}"`);
  for (const m of words.matchAll(/(?<![\w./"])vektor\.(?:initModel|openModel|importFrom|useAmp|sessions|terminate|onLog|script|home|amp|ort|convert\.)\w*(?: *[({]|(?<=convert\.\w+))/g)) problems.push(`${name}: import the function and call it bare, not ${m[0]}`);
  for (const m of words.matchAll(/\bort(?:Closable|Static|Required|Limited|Bounded|Async)\b *(?:\([^()\n]*\))?(?:\.lazy)? *\{/g)) {
    if (!/\bfun (?:<\w+> )?\w+\(.*\)(?:: [\w<>?, ]+)? = $|\bval \w+(?:: [\w<>?, ]+)? by (?:[\w.]+(?:\(\))?\.)?$/.test(words.slice(0, m.index))) problems.push(`${name}: write val <name> by ${m[0]} or fun <name>(…) = ${m[0]}, not ${words.slice(Math.max(0, m.index - 30), m.index + m[0].length).replace(/\s+/g, " ")}`);
  }
}

console.log(problems.length ? problems.join("\n") : `${files.length} pages: every link and anchor leads somewhere, every ort block is a function or taken by delegation, the name is Vektor, no call has the prefix`);
process.exitCode = problems.length ? 1 : 0;
