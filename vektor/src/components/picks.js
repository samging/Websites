import { useSyncExternalStore } from "react";

/*
 * What the reader picked for every code box of the site: the system, the language and the build tool. One pick holds on
 * every box and page, and is kept for the next visit.
 */
const DEFAULTS = { os: "mac", lang: "kotlin", build: "gradle" };
const KNOWN = { os: ["mac", "linux", "windows"], lang: ["kotlin", "java"], build: ["gradle", "maven"] };
const key = (kind) => `vektor-${kind}`;

let picks = DEFAULTS;
const listeners = new Set();

function system() {
  const agent = navigator.userAgent;
  return /Windows/.test(agent) ? "windows" : /Linux|X11/.test(agent) && !/Android/.test(agent) ? "linux" : "mac";
}

function kept(kind) {
  try {
    const value = localStorage.getItem(key(kind));
    return KNOWN[kind].includes(value) ? value : null;
  } catch {
    return null; // a private window keeps no pick
  }
}

if (typeof window !== "undefined") {
  picks = { os: kept("os") ?? system(), lang: kept("lang") ?? DEFAULTS.lang, build: kept("build") ?? DEFAULTS.build };
}

export function pick(kind, value) {
  picks = { ...picks, [kind]: value };
  try { localStorage.setItem(key(kind), value); } catch { /* held for this page alone */ }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The picks now; the defaults while the page is written as HTML */
export const usePicks = () => useSyncExternalStore(subscribe, () => picks, () => DEFAULTS);
