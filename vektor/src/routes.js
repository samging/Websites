import { isPart, titleOf } from "./site.js";

const files = import.meta.glob("./pages/**/*.jsx");

/** Every page by its address without .html: index, docs/library, ... A new file in pages/ is a new page */
export const loaders = Object.fromEntries(Object.entries(files).map(([file, load]) => [file.slice("./pages/".length, -".jsx".length), load]));

const ABOUT = "Vektor runs, trains and serves machine learning models on your own machine, from Kotlin and Java.";

export function describe(page, module) {
  // A part of a page carries the page's heading, so its own name is what tells the two apart
  const title = isPart(page) ? `${module.title}: ${titleOf(page)}` : module.title ?? titleOf(page);
  return { title: title ? `${title} · Vektor` : "Vektor: a JVM library for local AI models", description: module.description ?? ABOUT };
}
