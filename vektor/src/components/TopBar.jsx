import { LOGO, REPO, SITES } from "../site.js";
import { Glyph } from "./Glyph.jsx";
import { useAddress } from "./root.js";

const PLAIN = [["validModels", "Models"], ["tcVersions", "What's new"]];

/** The bar over every page: the logo, the two docs, each a menu of its groups, and the ways in. A menu opens on hover, on a click and with the keyboard, without a script */
export function TopBar({ page }) {
  const address = useAddress();
  const docs = (slug) => address(`docs/${slug}.html`);
  const current = (slug) => (page === `docs/${slug}` ? "page" : undefined);
  return (
    <header className="topbar">
      <a className="topbar-brand" href={address("index.html")} aria-label="Vektor"><pre aria-hidden="true">{LOGO}</pre></a>
      <nav aria-label="Site">
        {SITES.map((site) => (
          <div key={site.home} className="topbar-drop">
            <button type="button" aria-haspopup="true">{site.name.replace(" docs", "")}<Glyph name="chevron" /></button>
            <div className="topbar-menu">
              {site.groups.map((group) => (
                <div key={group.name}>
                  <span>{group.name}</span>
                  {group.pages.filter((p) => !p.part).map((p) => <a key={p.slug} href={docs(p.slug)} aria-current={current(p.slug)}><Glyph name={p.icon} />{p.name}</a>)}
                </div>
              ))}
            </div>
          </div>
        ))}
        {PLAIN.map(([slug, name]) => <a key={slug} className="topbar-plain" href={docs(slug)} aria-current={current(slug)}>{name}</a>)}
      </nav>
      <div className="topbar-ways">
        <a className="button" href={REPO}>GitHub</a>
        <a className="button button-first" href={docs("install")}>Install</a>
      </div>
    </header>
  );
}
