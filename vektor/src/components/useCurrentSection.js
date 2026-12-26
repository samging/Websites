import { useEffect, useState } from "react";

/** How far under the window's top a section counts as read */
const LINE = 140;

/** The id of the section being read, as the page scrolls */
export function useCurrentSection(sections) {
  const [current, setCurrent] = useState(sections[0]?.[0]);
  useEffect(() => {
    let queued = 0;
    const follow = () => {
      queued = 0;
      const found = sections.map(([id]) => document.getElementById(id)).filter(Boolean);
      if (!found.length) return;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      // At the end of the page the last sections never reach the line: the one asked for in the address, else the last
      const asked = found.find((section) => `#${section.id}` === window.location.hash);
      const read = found.findLast((section) => section.getBoundingClientRect().top <= LINE) ?? found[0];
      setCurrent((atEnd && window.scrollY > 0 ? asked ?? found.at(-1) : read).id);
    };
    const onScroll = () => { queued ||= requestAnimationFrame(follow); };
    follow();
    const events = ["scroll", "resize", "hashchange"];
    events.forEach((event) => window.addEventListener(event, onScroll, { passive: true }));
    return () => {
      cancelAnimationFrame(queued);
      events.forEach((event) => window.removeEventListener(event, onScroll));
    };
  }, [sections]);
  return current;
}
