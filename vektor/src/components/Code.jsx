import { useRef, useState } from "react";
import { Glyph } from "./Glyph.jsx";
import { Highlighted } from "./highlight.jsx";
import { Icon } from "./Icon.jsx";
import { pick, usePicks } from "./picks.js";
import { typed } from "./typed.js";

const TABS = {
  os: [["mac", "macOS", "apple"], ["linux", "Linux", "linux"], ["windows", "Windows", "windows"]],
  lang: [["kotlin", "Kotlin", "kotlin"], ["java", "Java", "java"]],
  build: [["gradle", "Gradle", "gradle"], ["maven", "Maven", "maven"]],
};

const ICONS = [[/\.gradle\.kts$/, "gradle"], [/^Kotlin$|\.kts?$/, "kotlin"], [/^Java$|\.java$/, "java"], [/^(Shell|Output|Vektor)$/, "terminal"]];
// Labels their icon says on its own; a file keeps its name
const SAID = new Set(["Shell", "Output", "Vektor", "Kotlin", "Java"]);
const iconOf = (label) => ICONS.find(([names]) => names.test(label))?.[1] ?? "file";

/**
 * A framed code box. [label] names what is in it (Shell, Kotlin: shown as their icon; a file: its name too), and [by] the picks it differs by, each a row
 * of tabs: "os", "lang", "build". [names] gives a tab a file's name in place of its own: { kotlin: "Main.kt" }.
 */
export function CodeBox({ label, by = [], names = {}, children }) {
  const picks = usePicks();
  return (
    <div className="codebox">
      <div className="codebox-tabs">
        {label && <span className="codebox-label">{SAID.has(label) ? <Icon name={iconOf(label)} label={label} /> : <><Icon name={iconOf(label)} />{label}</>}</span>}
        {by.map((kind, i) => (
          <div key={kind} role="group" className={label || i > 0 ? "codebox-picks end" : "codebox-picks"}>
            {TABS[kind].map(([value, name, icon]) => (
              <button key={value} type="button" aria-pressed={picks[kind] === value} aria-label={names[value] ? undefined : name} title={name} onClick={() => pick(kind, value)}>
                <Icon name={icon} />{names[value]}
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

const COPY = { ready: ["copy", "Copy"], done: ["check", "Copied"], failed: ["cross", "Can't copy"] };

export function CopyButton({ text, what = "the code" }) {
  const [state, setState] = useState("ready");
  const timer = useRef(0);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setState("done");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("ready"), 1200);
  };
  const [icon, says] = COPY[state];
  return <button type="button" className={`copy ${state}`} aria-label={`${says} ${what}`} title={says} onClick={copy}><Glyph name={icon} /></button>;
}
