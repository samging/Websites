import { useRef, useState } from "react";
import { Highlighted } from "./highlight.jsx";
import { Icon } from "./Icon.jsx";
import { pick, usePicks } from "./picks.js";
import { typed } from "./typed.js";

const TABS = {
  os: [["mac", "macOS", "apple"], ["linux", "Linux", "linux"], ["windows", "Windows", "windows"]],
  lang: [["kotlin", "Kotlin", "kotlin"], ["java", "Java", "java"]],
  build: [["gradle", "Gradle", "gradle"], ["maven", "Maven", "maven"]],
};

const ICONS = [[/\.gradle\.kts$/, "gradle"], [/^Kotlin$|\.kts?$/, "kotlin"], [/\.java$/, "java"], [/^(Shell|Output|Vektor)$/, "terminal"]];
const iconOf = (label) => ICONS.find(([names]) => names.test(label))?.[1] ?? "file";

/**
 * A framed code box. [label] names what is in it (Shell, Kotlin, a file), and [by] the picks it differs by, each a row
 * of tabs: "os", "lang", "build". [names] gives a tab a file's name in place of its own: { kotlin: "Main.kt" }.
 */
export function CodeBox({ label, by = [], names = {}, children }) {
  const picks = usePicks();
  return (
    <div className="codebox">
      <div className="codebox-tabs">
        {label && <span className="codebox-label"><Icon name={iconOf(label)} />{label}</span>}
        {by.map((kind, i) => (
          <div key={kind} role="group" className={label || i > 0 ? "codebox-picks end" : "codebox-picks"}>
            {TABS[kind].map(([value, name, icon]) => (
              <button key={value} type="button" aria-pressed={picks[kind] === value} onClick={() => pick(kind, value)}>
                <Icon name={icon} />{names[value] ?? name}
              </button>
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

/** What is shown for some picks only: <When os="mac">, <When build="gradle" lang="java"> */
export function When({ children, ...wanted }) {
  const picks = usePicks();
  return Object.entries(wanted).every(([kind, value]) => picks[kind] === value) ? <>{children}</> : null;
}

/**
 * Code, colored by its [lang], with a copy button. In a shell box [out] numbers the lines the program printed, from 1:
 * they are quiet and not copied. [file] names it in a box of several files, and [wrap] is for prose.
 */
export function Code({ lang, out = [], file, wrap = false, children }) {
  return (
    <>
      {file && <p className="code-file">{file}</p>}
      <div className={wrap ? "code code-wrap" : "code"}>
        <pre tabIndex={0}><code><Highlighted lang={lang} out={out} text={children} /></code></pre>
        <CopyButton text={() => typed(children, out)} />
      </div>
    </>
  );
}

export function CopyButton({ text, what = "the code" }) {
  const [state, setState] = useState("Copy");
  const timer = useRef(0);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setState("Copied");
    } catch {
      setState("Can't copy");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("Copy"), 1200);
  };
  return <button type="button" className="copy" aria-label={`${state} ${what}`} onClick={copy}>{state}</button>;
}
