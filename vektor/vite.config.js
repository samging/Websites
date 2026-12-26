import { readFile } from "node:fs/promises";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { document, pathToPage } from "./scripts/document.mjs";

/** `npm run dev`: each page rendered from its component on every request, as the build writes it once */
const pages = {
  name: "vektor-pages",
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      if (request.url === "/resources/claude-prompt.md") return response.end(await readFile("src/data/claude-prompt.md"));
      const page = pathToPage(request.url);
      if (!page) return next();
      try {
        const { render, exists } = await server.ssrLoadModule("/src/render.jsx");
        if (!exists(page)) return next();
        const html = document({ ...(await render(page)), page, script: "/src/client.jsx", styles: [] });
        response.setHeader("Content-Type", "text/html");
        response.end(await server.transformIndexHtml(request.url, html));
      } catch (error) {
        next(error);
      }
    });
  },
};

// Relative addresses, so the site runs from any folder of a host
export default defineConfig(({ isSsrBuild }) => ({
  base: "./",
  appType: "mpa",
  plugins: [react(), pages],
  build: isSsrBuild ? { copyPublicDir: false } : { manifest: true, rollupOptions: { input: "src/client.jsx" } },
}));
