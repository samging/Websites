import { Glyph } from "./Glyph.jsx";
import { Icon } from "./Icon.jsx";

/** The file a type of model comes as, by its icon */
const FORMATS = { onnx: "ONNX", huggingface: "GGUF" };

const drawings = { Text: "text", Images: "image", Sound: "sound", GGUF: "chat" };
export const drawingOf = (title) => drawings[title] ?? "box";

/**
 * Types of models, a row each on a ground of its own: [{ icon, type, about, href, passed, tried, hub }]. The bar is how
 * many of those tested passed, the mark says the type is done, and [hub] is about how many there are.
 */
export function SupportedRows({ rows }) {
  return (
    <ul className="supported">
      {rows.map(({ icon, drawing, type, about, href, passed, tried, hub }) => (
        <li key={type}>
          <span className="supported-icon">{icon ? <Icon name={icon} folder="model-icons" label={FORMATS[icon] ?? ""} /> : <Glyph name={drawing} />}</span>
          <span className="supported-type">{href ? <a href={href}>{type}</a> : type}{about && <small>{about}</small>}</span>
          <span className="supported-bar" title={`${Math.round(passed / tried * 100)}% of those tested`} aria-hidden="true"><span style={{ width: `${passed / tried * 100}%` }} /></span>
          <span className="supported-count"><Glyph name="check" />{passed.toLocaleString("en-US")} of {tried.toLocaleString("en-US")}</span>
          <span className="supported-hub">{hub}</span>
        </li>
      ))}
    </ul>
  );
}
