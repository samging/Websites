import { useState } from "react";
import { PAGES, siteOf } from "../site.js";
import { Glyph } from "./Glyph.jsx";
import { useCurrentSection } from "./useCurrentSection.js";

/** The docs' side menu: a search over every page's name, the pages in their groups, and under the page shown its own sections, the one being read marked */
export function SideNav({ page, sections }) {
  const [query, setQuery] = useState("");
  const current = useCurrentSection(sections);
  const slug = page.slice("docs/".length);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = PAGES.filter((p) => words.every((word) => `${p.name} ${p.group} ${p.site}`.toLowerCase().includes(word)));
  return (
    <nav className="sidenav" aria-label="Documentation pages">
      <label className="sidenav-search"><Glyph name="search" /><input type="search" placeholder="Search" aria-label="Search the pages" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      {words.length > 0 ? (
        <ul>
          {found.map((p) => <li key={p.slug}><a href={`${p.slug}.html`}><Glyph name={p.icon ?? "text"} /><span>{p.name}<small>{p.site.replace(" docs", "")}</small></span></a></li>)}
          {!found.length && <li className="sidenav-none">No page of that name</li>}
        </ul>
      ) : siteOf(page).groups.map((group) => (
        <details key={group.name} open>
          <summary><Glyph name="chevron" />{group.name}</summary>
          <ul>
            {group.pages.map((p) => (
              <li key={p.slug} className={p.part ? "part" : undefined}>
                <a href={`${p.slug}.html`} aria-current={p.slug === slug ? "page" : undefined}>{p.icon && <Glyph name={p.icon} />}{p.name}</a>
                {p.slug === slug && sections.length > 0 && (
                  <ul className="sidenav-sections">
                    {sections.map(([id, name]) => <li key={id}><a href={`#${id}`} className={id === current ? "reading" : undefined}>{name}</a></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}
