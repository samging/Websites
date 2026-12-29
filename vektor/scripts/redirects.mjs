// `node scripts/redirects.mjs FOLDER`: writes, into the FOLDER published with the site at vektor/ in it, the address over
// it and those it had as AmieTC, each a page that goes on to the new one with its #anchor
import { cp, mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = process.argv[2];
if (!folder) throw new Error("usage: node scripts/redirects.mjs FOLDER");
const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");

const docs = (await readdir(join(dist, "docs"))).map((file) => file.replace(/\.html$/, ""));
const amie = {
  "index": "index",
  ...Object.fromEntries(docs.map((page) => [`docs-pages/${page}`, `docs/${page}`])),
  // Pages that are gone, to the nearest that is left
  "docs-pages/libraryAmieModels": "docs/withInterpreter",
  "docs-pages/libraryVInterp": "docs/withInterpreter",
  "docs-pages/exampleSpring": "docs/library",
  "docs-pages/exampleKtor": "docs/library",
  "docs-pages/furtherModels": "docs/modelsFurther",
  "docs-pages/docs-select/library-site": "docs/library",
  "docs-pages/docs-select/interpreter-site": "docs/gettingStarted",
  "docs-pages/docs-select/route-page": "docs/library",
};
const moved = { "index": "index", "vektor/docs/libraryAmieModels": "docs/withInterpreter", "vektor/docs/libraryVInterp": "docs/withInterpreter", ...Object.fromEntries(Object.entries(amie).map(([from, to]) => [`AmieTC/${from}`, to])) };

for (const [from, to] of Object.entries(moved)) {
  const address = `${"../".repeat(from.split("/").length - 1)}vektor/${to}.html`;
  const file = join(folder, `${from}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `<!doctype html>
<meta charset="utf-8">
<title>Vektor</title>
<link rel="canonical" href="${address}">
<script>location.replace("${address}" + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${address}">
<p>This page is at <a href="${address}">Vektor</a>.</p>
`);
}
await cp(join(dist, "resources"), join(folder, "AmieTC/resources"), { recursive: true });
console.log(`${Object.keys(moved).length} redirects in ${folder}`);
