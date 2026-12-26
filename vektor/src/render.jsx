import { renderToString } from "react-dom/server";
import { App } from "./App.jsx";
import { describe, loaders } from "./routes.js";

export const pages = Object.keys(loaders);
export const exists = (page) => page in loaders;

/** One page as HTML, with its title and description */
export async function render(page) {
  const module = await loaders[page]();
  return { html: renderToString(<App page={page} module={module} />), ...describe(page, module) };
}
