import { INTERPRETER, neighbours, siteOf } from "../site.js";
import { Note } from "./Prose.jsx";
import { SideNav } from "./SideNav.jsx";

/** A docs page: the side menu, the page, and the pages before and after it */
export function DocsLayout({ page, sections, children }) {
  return (
    <div className="docs">
      <SideNav page={page} sections={sections} />
      <main>
        {siteOf(page) === INTERPRETER && (
          <Note>
            <strong>Interpreter docs: not recommended.</strong> The recommended way to use Vektor is the library: <a href="library.html">Vektor as a library</a>, <a href="firstRun.html">First program</a>.
          </Note>
        )}
        {children}
        <Pager page={page} />
      </main>
    </div>
  );
}

function Pager({ page }) {
  const { previous, next } = neighbours(page);
  return (
    <nav className="pager" aria-label="Previous and next page">
      {previous && <a rel="prev" href={`${previous.slug}.html`}><span>← Previous</span>{previous.name}</a>}
      {next && <a rel="next" href={`${next.slug}.html`}><span>Next →</span>{next.name}</a>}
    </nav>
  );
}
