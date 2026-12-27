import { REPO } from "../site.js";
import { Glyph } from "./Glyph.jsx";
import { useAddress } from "./root.js";

const LINKS = [["firstRun", "Getting started"], ["library", "Docs"], ["validModels", "Models"], ["tcVersions", "What's new"]];

/** The bar over every page: the way home from a page of the docs, the links and the ways in. A narrow window has the links behind a button */
export function TopBar({ page }) {
  const address = useAddress();
  const docs = (slug) => address(`docs/${slug}.html`);
  const links = LINKS.map(([slug, name]) => <a key={slug} href={docs(slug)} aria-current={page === `docs/${slug}` ? "page" : undefined}>{name}</a>);
  return (
    <header className="topbar">
      {page !== "index" && <a className="topbar-home" href={address("index.html")} aria-label="Home" title="Home"><Glyph name="home" /></a>}
      <nav aria-label="Site">{links}</nav>
      <div className="topbar-ways">
        <a className="button" href={REPO}>GitHub</a>
        <a className="button button-first" href={docs("install")}>Install</a>
        <button type="button" className="topbar-more" popoverTarget="menu">Menu</button>
      </div>
      <div className="topbar-small" id="menu" popover="auto">
        {links}
        <a href={REPO}>GitHub</a>
      </div>
    </header>
  );
}
