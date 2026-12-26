const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The way from a page back to the site's folder: "" for index, "../" for docs/library */
export const rootOf = (page) => "../".repeat(page.split("/").length - 1);

/** The page an address asks for: / is index, /docs/library.html is docs/library; null when it is no page */
export function pathToPage(url) {
  const path = url.split(/[?#]/)[0].slice(1);
  if (path === "") return "index";
  return path.endsWith(".html") ? path.slice(0, -".html".length) : null;
}

/** A whole HTML document around a rendered page; its styles and script are found from the page's own folder */
export function document({ html, title, description, page, script, styles }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" href="${rootOf(page)}favicon.svg">
${styles.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
</head>
<body>
<div id="root" data-page="${page}">${html}</div>
<script type="module" src="${script}"></script>
</body>
</html>
`;
}
