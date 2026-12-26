// `node scripts/redirects.mjs FOLDER`: writes, into FOLDER, the addresses the site had while it was called amie, each a
// page that goes on to the new one with its #anchor. FOLDER stands beside the site's own folder, vektor
import { cp, mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = process.argv[2];
if (!folder) throw new Error("usage: node scripts/redirects.mjs FOLDER");
const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");

const docs = (await readdir(join(dist, "docs"))).map((file) => file.replace(/\.html$/, ""));
const moved = {
  "index": "index",
  ...Object.fromEntries(docs.map((page) => [`docs-pages/${page}`, `docs/${page}`])),
  // Pages that are gone, to the nearest that is left
  "docs-pages/exampleSpring": "docs/library",
  "docs-pages/exampleKtor": "docs/library",
  "docs-pages/furtherModels": "docs/modelsFurther",
  "docs-pages/docs-select/library-site": "docs/library",
  "docs-pages/docs-select/interpreter-site": "docs/gettingStarted",
  "docs-pages/docs-select/route-page": "docs/library",
};

for (const [from, to] of Object.entries(moved)) {
  const address = `${"../".repeat(from.split("/").length)}vektor/${to}.html`;
  const file = join(folder, `${from}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `<!doctype html>
<meta charset="utf-8">
<title>Moved to Vektor</title>
<link rel="canonical" href="${address}">
<script>location.replace("${address}" + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${address}">
<p>This page moved to <a href="${address}">Vektor's docs</a>.</p>
`);
}
await cp(join(dist, "resources"), join(folder, "resources"), { recursive: true });
console.log(`${Object.keys(moved).length} old addresses in ${folder}`);
