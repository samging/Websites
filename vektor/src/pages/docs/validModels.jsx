import { useState } from "react";
import { Code, CodeBox, Glyph, Icon, Section, SupportedRows, Table, drawingOf } from "../../components/index.js";
import data from "../../data/models.json";
import support from "../../data/support.json";

export const title = "Valid models";
export const description = "The types of models Vektor runs, how many of each passed and about how many the Hub has, GGUF to .pte, and every model tested.";

export const sections = [
  ["valid-top", "Supported types"],
  ["gguf-support", "GGUF"],
  ["valid-search", "Search"],
  ["textgen-redirect", "Text generation"],
  ...data.sections.map(({ id, short }) => [id, short]),
];

const FEATURES = {
  "text-generation": "Text generation",
  "feature-extraction": "Text embeddings",
  "sentence-similarity": "Sentence similarity",
  "text-classification": "Text classification",
  "text-ranking": "Reranking",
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
  const narrowed = tagged || words.length > 0;
  const total = models(rows);
  const count = !words.length && !tagged ? `${total} verified models`
    : found.length ? `${models(found)} of ${total} verified models match`
    : "No verified model matches; it may still run, see amie/ONNX_MODELS.txt";
  const generation = data.textGeneration.filter((m) => shown.has(m));

  return (
    <>
      <Supported />
      <GgufSupport />

      <Section id="valid-search">
        <h2>Every model tested</h2>
        <p>Each was imported with <code>vektor hf import</code>, opened with its check and asked one thing of its kind.</p>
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
          <Names open={narrowed}>
          <Table>
            <thead><tr><th>Model</th><th>Parameters</th><th>Export, once</th><th>Answer</th><th>Cosine to the original</th><th>Note</th></tr></thead>
            <tbody>
              {generation.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.parameters}</td><td>{m.export}</td><td>{m.answer}</td><td>{m.cosine}</td><td>{m.note}</td></tr>)}
            </tbody>
          </Table>
          <p className="quiet">Answer: "Name three colors.", at most 40 tokens, temperature 0, timed on the second ask (macOS arm64, 16 GB). Export: download, llm2pte export and the check, done once and kept. The GGUF rows were timed with other conversions running, so theirs take less alone.</p>
          <p className="quiet">Against ONNX Runtime: qwen3-0.6b answers 60 tokens in 1.1 s on ExecuTorch (initModOptim), 2.6 s on ONNX Runtime (initMod), about 2.4 times faster.</p>
          <p className="quiet">The check: logits at cosine 0.95 or closer to the float32 original and the same next token among its best 5; under 0.95 runs with a warning, under 0.80 is removed. A GGUF is compared with its own weights, and here with llama.cpp on the same file.</p>
          </Names>
        </Section>
      )}

      {data.sections.map((section) => <ModelList key={section.id} section={section} shown={shown} open={narrowed} />)}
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

function ModelList({ section, shown, open }) {
  const groups = section.groups.map((group) => ({ ...group, models: group.models.filter((m) => shown.has(m)) })).filter((group) => group.models.length);
  if (!groups.length) return null;
  return (
    <Section id={section.id}>
      <h2>{section.title}</h2>
      {section.intro.map((text) => <p key={text} className="quiet">{text}</p>)}
      <Names open={open}>
      {groups.map((group) => (
        <div key={group.title} id={group.id}>
          <h3>{group.title}</h3>
          <ul className="models">
            {group.models.map(([name, task, more]) => <li key={name}><Icon name="onnx" folder="model-icons" label="ONNX" /><b>{name}<span>{task}{more && ` ${more}`}</span></b><Glyph name="check" /></li>)}
          </ul>
        </div>
      ))}
      </Names>
    </Section>
  );
}

/** The names of a list, folded until they are asked for or searched */
const Names = ({ open, children }) => <details className="names" key={open} open={open}><summary>The models</summary>{children}</details>;

const about = (n) => n.toLocaleString("en-US");

/** The types of models, a row each */
function Supported() {
  const { total } = support;
  return (
    <Section id="valid-top">
      <h1>Valid models</h1>
      <p>What runs, by type: how many of the models tested here passed, and about how many the Hugging Face Hub has that should.</p>
      {support.groups.map((group) => (
        <div key={group.title}>
          <h3 className="supported-title"><Glyph name={drawingOf(group.title)} />{group.title}</h3>
          <SupportedRows rows={group.rows.map((row) => ({ icon: "onnx", ...row, hub: row.hub ?? `${about(row.low)} to ${about(row.high)}` }))} />
        </div>
      ))}
      <h3 className="supported-title"><Glyph name="chat" />GGUF</h3>
      <SupportedRows rows={[{ icon: "huggingface", type: "Chat and writing", href: "#gguf-support", passed: support.gguf.passed, tried: support.gguf.tried, hub: `about ${about(support.gguf.small)}` }]} />
      <p className="quiet">ONNX: {total.passed} of {total.tried} passed. The number on the right is a rough estimate: the Hub's repos of the type, counted on 27 December 2026, times the share that passed. Its low end counts repos made for transformers.js, whose layout Vektor imports; its high end every repo tagged ONNX, and some of those hold no file that opens. The models tested are mostly the much downloaded ones up to 700 MB.</p>
    </Section>
  );
}

const FAMILIES = [[/gemma/i, "gemini"], [/llama/i, "meta"], [/qwen/i, "qwen"]];

/** GGUF: how it is converted, which families, and where it may fail */
function GgufSupport() {
  const { gguf } = support;
  return (
    <Section id="gguf-support">
      <h2>GGUF</h2>
      <p>A <code>.gguf</code> is supported: <code>initModOptim</code> converts it to <code>.pt2</code>, then to <code>.pte</code>, once, and it runs on ExecuTorch. Nothing else is downloaded.</p>
      <CodeBox label="Kotlin">
        <Code lang="kotlin">{`// .gguf -> .pt2 -> .pte
val gemma = initModOptim(huggingFace("unsloth/gemma-3-270m-it-GGUF"))
gemma.answer("What is the capital of France?")   // The capital of France is Paris.

convertMod("gemma-3-270m-it-GGUF", "pte")        // only the file`}</Code>
      </CodeBox>
      <SupportedRows rows={gguf.families.map((row) => ({ icon: FAMILIES.find(([name]) => name.test(row.type))?.[1] ?? "huggingface", ...row, hub: `about ${about(row.hub)}` }))} />
      <p className="quiet">Passed: it answers, and its next word is always among llama.cpp's best five on the same file. Of these families about {about(gguf.small)} repos up to 1.5B parameters should work on a computer with 16 GB; with the larger ones there are about {about(gguf.all)}, which need more memory and were not tried.</p>
      <h3>Where a GGUF may fail</h3>
      <ul>
        <li><strong>Memory.</strong> The weights stay on the disk while it converts, in files of up to 1 GB, and end in <code>.ptd</code> files beside the <code>.pte</code>. The converter takes 2.7 GB of memory at most for Qwen3 0.6B. Llama 3.2 1B took 5.3 GB, with Vektor and the check of its answers.</li>
        <li><strong>Disk.</strong> The weights are written out on the way: a 1.9 GB GGUF took more than 7 GB of free space while it converted.</li>
        <li><strong>Not a text generator.</strong> Embedding models, rerankers, speech models and LoRA adapters are refused.</li>
        <li><strong>Pictures.</strong> A model that also sees (an <code>mmproj</code> file beside it) is read as text only.</li>
        <li><strong>Other architectures.</strong> LFM2 can't be exported yet. Gemma 2, 3n and 4, Phi and mixtures of experts were not tested.</li>
        <li><strong>An incomplete file.</strong> One part of a split GGUF, or a header that leaves out the model's sizes or names a tokenizer Vektor doesn't know.</li>
        <li><strong>Long chats.</strong> The program keeps 1,024 tokens, its answer included.</li>
      </ul>
      <p>Each is refused with the reason in the console; an <a href="modelsFurther-using-a-model.html#gguf">ONNX export</a> of an embedding model opens with <code>initMod</code>.</p>
    </Section>
  );
}
