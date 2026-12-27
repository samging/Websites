import { useEffect, useState } from "react";
import { Glyph } from "./Glyph.jsx";
import { Highlighted } from "./highlight.jsx";

const TYPING = 28, ANSWER = 700, NEXT = 1100, AGAIN = 6000;

/**
 * A console that plays [steps], [{ type, wait, out }]: what is typed, how long its answer took, the lines it printed.
 * Without a script, or for someone who asked for less motion, it stands there whole; the button stops it and plays it again.
 */
export function Console({ steps }) {
  const [at, setAt] = useState({ step: steps.length, typed: 0, answered: true });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();
  }, []);

  function play() {
    setAt({ step: 0, typed: 0, answered: false });
    setPlaying(true);
  }

  useEffect(() => {
    if (!playing) return undefined;
    const now = steps[at.step];
    const [after, next] = !now ? [AGAIN, { step: 0, typed: 0, answered: false }]
      : at.typed < now.type.length ? [TYPING, { ...at, typed: at.typed + 1 }]
      : !at.answered ? [now.wait ?? ANSWER, { ...at, answered: true }]
      : [NEXT, { step: at.step + 1, typed: 0, answered: false }];
    const timer = setTimeout(() => setAt(next), after);
    return () => clearTimeout(timer);
  }, [at, playing, steps]);

  function stop() {
    setPlaying(false);
    setAt({ step: steps.length, typed: 0, answered: true });
  }

  return (
    <div className="console">
      <div className="console-bar"><span>vektor</span><button type="button" className="icon-button" aria-label={playing ? "Stop" : "Play"} title={playing ? "Stop" : "Play"} onClick={playing ? stop : play}><Glyph name={playing ? "stop" : "play"} /></button></div>
      <pre aria-label="A session in the Vektor prompt">
        {steps.map(({ type, out }, i) => {
          const typed = i < at.step ? type : i === at.step ? type.slice(0, at.typed) : "";
          const answered = i < at.step || (i === at.step && at.answered);
          return (
            <div key={type + i} className={i > at.step ? "ahead" : undefined}>
              <span className="prompt">{">>> "}</span><Highlighted lang="kotlin" text={typed} out={[]} />
              {i === at.step && !at.answered && <span className="cursor" />}
              <span className={answered ? "answer" : "answer ahead"}>{out.map((line) => `\n${line}`).join("")}</span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
