import { useState } from "react";
import { Section, Table } from "../../components/index.js";
import data from "../../data/models.json";

export const title = "Valid models";
export const description = "Every model tested with Vektor one by one, searchable by name, owner, task and runtime.";

export const sections = [
  ["valid-top", "Search"],
  ["textgen-redirect", "Text generation"],
  ...data.sections.map(({ id }) => [id, id === "image-models" ? "Image models" : "ONNX models"]),
];

const FEATURES = {
  "text-generation": "Text generation",
  "feature-extraction": "Text embeddings",
  "sentence-similarity": "Sentence similarity",
  "text-classification": "Text classification",
  "zero-shot-classification": "Zero-shot classification",
  "token-classification": "Named entities (NER)",
  "question-answering": "Question answering",
  "fill-mask": "Fill mask",
  translation: "Translation",
  summarization: "Summarization",
  "image-classification": "Image classification",
  "object-detection": "Object detection",
  "image-segmentation": "Segmentation",
  "depth-estimation": "Depth",
  "image-feature-extraction": "Image embeddings",
  "image-to-text": "Image to text",
  "automatic-speech-recognition": "Speech to text",
  "text-to-speech": "Text to speech",
  "audio-classification": "Audio classification",
};
const RUNTIMES = { onnx: "ONNX Runtime", executorch: "ExecuTorch" };

/** Every row of the lists: the model, its feature and the runtimes it was tested on */
const rows = [
  ...data.textGeneration.map((m) => ({ row: m, name: m.name, feature: "text-generation", where: ["executorch"], text: Object.values(m).join(" ") })),
  ...data.sections.flatMap((section) => section.groups.flatMap((group) => group.models.map((m) => ({
    row: m,
    name: m[0],
    feature: m[1].split(",")[0].trim(),
    where: section.id === "image-models" && !m[1].includes("ONNX Runtime only") ? ["onnx", "executorch"] : ["onnx"],
    text: m.join(" "),
  })))),
].map((r) => ({ ...r, text: r.text.toLowerCase() }));

// A model in two lists runs wherever either of them says, and counts once
const runtimes = new Map();
rows.forEach(({ name, where }) => runtimes.set(name, new Set([...(runtimes.get(name) ?? []), ...where])));
const models = (list) => new Set(list.map((r) => r.name)).size;
const features = { ...FEATURES, ...Object.fromEntries(rows.filter((r) => !(r.feature in FEATURES)).map((r) => [r.feature, r.feature])) };

const toggled = (set, tag) => {
  const next = new Set(set);
  if (!next.delete(tag)) next.add(tag);
  return next;
};

export default function ValidModels() {
  const [query, setQuery] = useState("");
  const [feature, setFeature] = useState(new Set());
  const [runtime, setRuntime] = useState(new Set());

  // Tags of one line widen the choice; the two lines and the search narrow it
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const inWords = (r) => words.every((word) => r.text.includes(word));
  const inFeature = (r) => !feature.size || feature.has(r.feature);
  const inRuntime = (r) => !runtime.size || [...runtime].some((name) => runtimes.get(r.name).has(name));
  const found = rows.filter((r) => inWords(r) && inFeature(r) && inRuntime(r));
  const shown = new Set(found.map((r) => r.row));
  const tagged = feature.size + runtime.size > 0;
  const total = models(rows);
  const count = !words.length && !tagged ? `${total} verified models`
    : found.length ? `${models(found)} of ${total} verified models match`
    : "No verified model matches; it may still run, see amie/ONNX_MODELS.txt";
  const generation = data.textGeneration.filter((m) => shown.has(m));

  return (
    <>
      <Section id="valid-top">
        <h1>Valid models</h1>
        <p>Every model here was imported with <code>vektor hf import</code>, opened with its check and asked one thing of its kind.</p>
        <input className="search" type="search" aria-label="Search the models" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by repo, owner or task: whisper, Xenova, feature-extraction" />
        <Tags title="Feature" names={features} picked={feature} pick={(tag) => setFeature(toggled(feature, tag))} count={(tag) => models(rows.filter((r) => r.feature === tag && inWords(r) && inRuntime(r)))} />
        <Tags title="Runs on" names={RUNTIMES} picked={runtime} pick={(tag) => setRuntime(toggled(runtime, tag))} count={(tag) => models(rows.filter((r) => runtimes.get(r.name).has(tag) && inWords(r) && inFeature(r)))}>
          {tagged && <button type="button" className="link-button" onClick={() => { setFeature(new Set()); setRuntime(new Set()); }}>Clear tags</button>}
        </Tags>
        <p className="quiet" role="status">{count}</p>
      </Section>

      {generation.length > 0 && (
        <Section id="textgen-redirect">
          <h2>Text generation models (initModOptim): {data.textGeneration.length}</h2>
          <Table>
            <thead><tr><th>Model</th><th>Parameters</th><th>Export, once</th><th>Answer</th><th>Cosine to the original</th><th>Note</th></tr></thead>
            <tbody>
              {generation.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.parameters}</td><td>{m.export}</td><td>{m.answer}</td><td>{m.cosine}</td><td>{m.note}</td></tr>)}
            </tbody>
          </Table>
          <p className="quiet">Answer: "Name three colors.", at most 40 tokens, temperature 0, timed on the second ask (macOS arm64, 16 GB). Export: download, llm2pte export and the check, done once and kept.</p>
          <p className="quiet">Against ONNX Runtime: qwen3-0.6b answers 60 tokens in 1.1 s on ExecuTorch (initModOptim), 2.6 s on ONNX Runtime (initMod), about 2.4 times faster.</p>
          <p className="quiet">The check: logits at cosine 0.95 or closer to the float32 original and the same next token among its best 5; under 0.95 runs with a warning, under 0.80 is removed.</p>
        </Section>
      )}

      {data.sections.map((section) => <ModelList key={section.id} section={section} shown={shown} />)}
    </>
  );
}

/** A line of tags, each with how many models it would show with the rest of the choice */
function Tags({ title, names, picked, pick, count, children }) {
  return (
    <div className="tags" role="group" aria-label={title}>
      <span className="tags-title">{title}</span>
      {Object.entries(names).map(([tag, name]) => {
        const n = count(tag);
        return <button key={tag} type="button" className="tag" aria-pressed={picked.has(tag)} disabled={!n && !picked.has(tag)} onClick={() => pick(tag)}>{name} <span>{n}</span></button>;
      })}
      {children}
    </div>
  );
}

function ModelList({ section, shown }) {
  const groups = section.groups.map((group) => ({ ...group, models: group.models.filter((m) => shown.has(m)) })).filter((group) => group.models.length);
  if (!groups.length) return null;
  return (
    <Section id={section.id}>
      <h2>{section.title}</h2>
      {section.intro.map((text) => <p key={text} className="quiet">{text}</p>)}
      {groups.map((group) => (
        <div key={group.title} id={group.id}>
          <h3>{group.title}</h3>
          <ul className="models">
            {group.models.map(([name, task, more]) => <li key={name}>{name} <span>{task}{more && ` ${more}`}</span></li>)}
          </ul>
        </div>
      ))}
    </Section>
  );
}
