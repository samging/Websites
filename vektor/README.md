# The Vektor site

React components, written out as plain HTML by the build: every page reads without JavaScript and has its own address.

```shell
npm install
npm run dev       # http://localhost:5173, reloads as you edit
npm run build     # dist/
npm run check     # every link and anchor of dist/ leads somewhere
```

| Where | What |
| --- | --- |
| `src/pages` | One component per page. `docs/library.jsx` is `docs/library.html`; its `sections` are what the side menu lists |
| `src/site.js` | The site's map: the menus, the reading order, the pages' names |
| `src/components` | `CodeBox`, `When` and `Code` (code with tabs), `Section`, `Entry`, `Field`, `Table` (prose), the top bar and the side menu |
| `src/data` | The tested models and the prompt for Claude |
| `src/styles` | The CSS, a file for each kind of thing. Every corner is square |
| `scripts` | The build's last step, the link check, and the redirects from the address over the site and those it had as `AmieTC` (its pages are kept in `archive/AmieTC`) |

A new docs page is a file in `src/pages/docs` and a line in `src/site.js`. A push to `main` publishes the site.
