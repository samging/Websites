import { siteOf } from "../site.js";
import { useCurrentSection } from "./useCurrentSection.js";

/** The docs' side menu: the pages in their groups, and under the page shown its own sections, the one being read marked */
export function SideNav({ page, sections }) {
  const current = useCurrentSection(sections);
  const slug = page.slice("docs/".length);
  const groups = siteOf(page).groups;
  const holds = (group) => group.pages.some((p) => p.slug === slug);
  return (
    <nav className="sidenav" aria-label="Documentation pages">
      {groups.map((group, i) => (
        <details key={group.name} open={holds(group) || (i === 0 && !groups.some(holds))}>
          <summary>{group.name}</summary>
          <ul>
            {group.pages.map((p) => (
              <li key={p.slug} className={p.part ? "part" : undefined}>
                <a href={`${p.slug}.html`} aria-current={p.slug === slug ? "page" : undefined}>{p.name}</a>
                {p.slug === slug && sections.length > 0 && (
                  <ul className="sidenav-sections">
                    {sections.map(([id, name]) => (
                      <li key={id}><a href={`#${id}`} className={id === current ? "reading" : undefined}>{name}</a></li>
                    ))}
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
