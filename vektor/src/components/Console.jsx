import { useEffect, useRef, useState } from "react";
import { Glyph } from "./Glyph.jsx";

const TYPING = 28, ANSWER = 700, NEXT = 1100;
/** The library's own calls, the ones a program makes too */
const CALLS = /(\binitMod|\.answer|\.close\(\))/;
const START = { step: 0, typed: 0, answered: false };

/** The first [count] letters of a typed line, the library's calls on a ground of their own */
function Typed({ text, count }) {
  let left = count;
  return text.split(CALLS).map((piece, i) => {
    const seen = piece.slice(0, Math.max(left, 0));
    left -= piece.length;
    return i % 2 && seen ? <mark key={i}>{seen}</mark> : seen;
  });
}

/**
 * A terminal, in gray, that plays [steps], [{ type, wait, out }], once it is in view and only once: what is typed, how
 * long its answer took, the lines it printed.
 * Without a script, or for someone who asked for less motion, it stands there whole; the button stops it and plays it again.
 */
export function Console({ steps }) {
  const [at, setAt] = useState({ step: steps.length, typed: 0, answered: true });
  const [playing, setPlaying] = useState(false);

  const box = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setAt(START);
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      setPlaying(true);
    }, { threshold: 0.4 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  function play() {
    setAt(START);
    setPlaying(true);
  }

  useEffect(() => {
    if (!playing) return undefined;
    const now = steps[at.step];
    if (!now) return setPlaying(false);
    const [after, next] = at.typed < now.type.length ? [TYPING, { ...at, typed: at.typed + 1 }]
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
    <div className="console" ref={box}>
      <button type="button" className="icon-button" aria-label={playing ? "Stop" : "Play"} title={playing ? "Stop" : "Play"} onClick={playing ? stop : play}><Glyph name={playing ? "stop" : "play"} /></button>
      <pre aria-label="A session in the Vektor prompt">
        {steps.map(({ type, out }, i) => {
          const count = i < at.step ? type.length : i === at.step ? at.typed : 0;
          const answered = i < at.step || (i === at.step && at.answered);
          return (
            <div key={type + i} className={i > at.step ? "ahead" : undefined}>
              <span className="typed">$ <Typed text={type} count={count} /></span>
              {i === at.step && !at.answered && <span className="cursor" />}
              <span className={answered ? "answer" : "answer ahead"}>{out.map((line) => `\n${line}`).join("")}</span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
