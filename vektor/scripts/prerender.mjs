// The last step of `npm run build`: every page written as HTML into dist/, so it reads without JavaScript and at its own address
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { document, rootOf } from "./document.mjs";

const home = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(home, "dist");
const { render, pages } = await import(pathToFileURL(join(home, ".ssr/render.js")));
const manifest = JSON.parse(await readFile(join(dist, ".vite/manifest.json"), "utf8"));
const entry = manifest["src/client.jsx"];

for (const page of pages) {
  const root = rootOf(page);
  const file = join(dist, `${page}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, document({ ...(await render(page)), page, script: root + entry.file, styles: (entry.css ?? []).map((css) => root + css) }));
}
// The prompt for Claude is a page's text and a file of its own
await copyFile(join(home, "src/data/claude-prompt.md"), join(dist, "resources/claude-prompt.md"));
await rm(join(dist, ".vite"), { recursive: true });
await rm(join(home, ".ssr"), { recursive: true });
console.log(`${pages.length} pages in dist/`);
