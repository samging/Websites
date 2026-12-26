import { SITES, siteOf } from "../site.js";
import { useAddress } from "./root.js";

/** The bar over every page. The Documentation menu opens on hover, on a click and with the keyboard, without a script */
export function TopBar({ page }) {
  const address = useAddress();
  const here = page.startsWith("docs/") ? siteOf(page) : undefined;
  return (
    <header className="topbar">
      <a className="topbar-brand" href={address("index.html")}>Vektor</a>
      <nav aria-label="Site">
        <a href={address("index.html#install")}>Install</a>
        <div className="topbar-drop">
          <button type="button" aria-haspopup="true" className={here ? "current" : undefined}>Documentation <span aria-hidden="true">▾</span></button>
          <div className="topbar-menu">
            {SITES.map((site) => (
              <a key={site.home} href={address(`docs/${site.home}.html`)} className={site === here ? "current" : undefined}>{site.name}</a>
            ))}
          </div>
        </div>
        <a href={address("index.html#contribution")}>Contribution</a>
      </nav>
    </header>
  );
}
