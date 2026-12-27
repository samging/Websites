import { useEffect, useState } from "react";
import { siteOf } from "../site.js";
import { Glyph } from "./Glyph.jsx";
import { useCurrentSection } from "./useCurrentSection.js";

const KEPT = "sidenav-open";

/** The docs' side menu: the pages in their groups, closed until they are opened and then open on the next page too, and under the page shown its own sections, the one being read marked. A closed group is marked when the page is in it */
export function SideNav({ page, sections }) {
  const [open, setOpen] = useState([]);
  const current = useCurrentSection(sections);
  const slug = page.slice("docs/".length);
  useEffect(() => setOpen(JSON.parse(sessionStorage.getItem(KEPT) ?? "[]")), []);

  function toggle(name) {
    const next = open.includes(name) ? open.filter((other) => other !== name) : [...open, name];
    sessionStorage.setItem(KEPT, JSON.stringify(next));
    setOpen(next);
  }

  return (
    <nav className="sidenav" aria-label="Documentation pages">
      {siteOf(page).groups.map((group) => (
        <details key={group.name} className={group.pages.some((p) => p.slug === slug) ? "here" : undefined} open={open.includes(group.name)}>
          <summary onClick={(e) => { e.preventDefault(); toggle(group.name); }}><Glyph name="chevron" />{group.name}</summary>
          <ul>
            {group.pages.map((p) => (
              <li key={p.slug} className={p.part ? "part" : undefined}>
                <a href={`${p.slug}.html`} aria-current={p.slug === slug ? "page" : undefined}>{p.name}</a>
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
