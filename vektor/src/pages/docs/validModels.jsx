import { useState } from "react";
import { Code, CodeBox, Glyph, Icon, Section, SupportedRows, Table, drawingOf } from "../../components/index.js";
import data from "../../data/models.json";
import parameters from "../../data/parameters.json";
import support from "../../data/support.json";

export const title = "Valid models";
export const description = "The types of models Vektor runs, how many of each passed and about how many the Hub has, GGUF to .pte, and every model tested.";

export const sections = [
  ["gguf-support", "GGUF"],
  ["pictures-support", "Text from pictures"],
  ["onnx-support", "ONNX"],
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
const ORDERS = { listed: "By task", fewest: "Fewest parameters", most: "Most parameters" };

/** "752M" and "1.24B" as numbers */
const counted = (text) => parseFloat(text) * (text.endsWith("B") ? 1e9 : 1e6);
/** How many parameters a model has: as its test counted them, else from parameters.json, whose numbers are of the weights in the ONNX file or Hugging Face's; undefined for one in neither */
const sizes = new Map([...Object.entries(parameters), ...data.textGeneration.map((m) => [m.name, counted(m.parameters)])]);
const three = (n) => n.toLocaleString("en-US", { maximumSignificantDigits: 3 });
const sizeOf = (name) => { const n = sizes.get(name); return !n ? "" : n >= 999.5e6 ? `${three(n / 1e9)}B` : n >= 999.5e3 ? `${three(n / 1e6)}M` : `${three(n / 1e3)}K`; };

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
  const [order, setOrder] = useState("listed");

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
    : "No verified model matches; it may still run, see vektor/ONNX_MODELS.txt";
  const generation = data.textGeneration.filter((m) => shown.has(m));

  return (
    <>
      <Section id="valid-top">
        <h1>Valid models</h1>
        <p>GGUF files and ONNX models run here, each tested one by one.</p>
      </Section>
      <GgufSupport />
      <PictureSupport />
      <OnnxSupport />

      <Section id="valid-search">
        <h2>Every model tested</h2>
        <p>Each was imported with <code>vektor hf import</code>, opened with its check and asked one thing of its kind.</p>
        <input className="search" type="search" aria-label="Search the models" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by repo, owner or task: whisper, Xenova, feature-extraction" />
        <Tags title="Feature" names={features} picked={feature} pick={(tag) => setFeature(toggled(feature, tag))} count={(tag) => models(rows.filter((r) => r.feature === tag && inWords(r) && inRuntime(r)))} />
        <Tags title="Runs on" names={RUNTIMES} picked={runtime} pick={(tag) => setRuntime(toggled(runtime, tag))} count={(tag) => models(rows.filter((r) => runtimes.get(r.name).has(tag) && inWords(r) && inFeature(r)))}>
          {tagged && <button type="button" className="link-button" onClick={() => { setFeature(new Set()); setRuntime(new Set()); }}>Clear tags</button>}
        </Tags>
        <div className="tags" role="group" aria-label="Sort by">
          <span className="tags-title">Sort by</span>
          {Object.entries(ORDERS).map(([key, name]) => <button key={key} type="button" className="tag" aria-pressed={order === key} onClick={() => setOrder(key)}>{name}</button>)}
        </div>
        <p className="quiet" role="status">{count}</p>
      </Section>

      {order !== "listed" && found.length > 0 && <BySize found={found} most={order === "most"} />}

      {order === "listed" && generation.length > 0 && (
        <Section id="textgen-redirect">
          <h2>Text generation models (initModelOptimized): {data.textGeneration.length}</h2>
          <Names open={narrowed}>
          <Table>
            <thead><tr><th>Model</th><th>Parameters</th><th>Export, once</th><th>Answer</th><th>Cosine to the original</th><th>Note</th></tr></thead>
            <tbody>
              {generation.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.parameters}</td><td>{m.export}</td><td>{m.answer}</td><td>{m.cosine}</td><td>{m.note}</td></tr>)}
            </tbody>
          </Table>
          <p className="quiet">Answer: "Name three colors.", at most 40 tokens, temperature 0, timed on the second ask (macOS arm64, 16 GB). Export: download, llm2pte export and the check, done once and kept. The GGUF rows were timed with other conversions running, so theirs take less alone.</p>
          <p className="quiet">Against ONNX Runtime: qwen3-0.6b answers 60 tokens in 1.1 s on ExecuTorch (initModelOptimized), 2.6 s on ONNX Runtime (initModel), about 2.4 times faster.</p>
          <p className="quiet">The check: logits at cosine 0.95 or closer to the float32 original and the same next token among its best 5; under 0.95 runs with a warning, under 0.80 is removed. A GGUF is compared with its own weights, and here with llama.cpp on the same file.</p>
          </Names>
        </Section>
      )}

      {order === "listed" && data.sections.map((section) => <ModelList key={section.id} section={section} shown={shown} open={narrowed} />)}
    </>
  );
}

/** The models [found], each once, by how many parameters they have; those whose number isn't known are last either way */
function BySize({ found, most }) {
  const tasks = new Map();
  found.forEach(({ name, feature }) => tasks.set(name, new Set([...(tasks.get(name) ?? []), features[feature]])));
  const names = [...tasks.keys()].sort((a, b) => {
    const x = sizes.get(a), y = sizes.get(b);
    return !x || !y ? !x - !y || a.localeCompare(b) : (most ? y - x : x - y) || a.localeCompare(b);
  });
  const unknown = names.filter((name) => !sizes.get(name)).length;
  return (
    <Section id="by-parameters">
      <h2>By number of parameters</h2>
      <p className="quiet">Text generation models were counted when they were tested, the others from the weights in their file or by Hugging Face, so a number can be a few percent off.{unknown > 0 && ` For ${unknown} of these it isn't known: they are at the end.`}</p>
      <Table>
        <thead><tr><th>Model</th><th aria-sort={most ? "descending" : "ascending"}>Parameters</th><th>Task</th><th>Runs on</th></tr></thead>
        <tbody>
          {names.map((name) => <tr key={name}><td>{name}</td><td>{sizeOf(name) || "not known"}</td><td>{[...tasks.get(name)].join(", ")}</td><td>{Object.keys(RUNTIMES).filter((key) => runtimes.get(name).has(key)).map((key) => RUNTIMES[key]).join(", ")}</td></tr>)}
        </tbody>
      </Table>
    </Section>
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
            {group.models.map(([name, task, more]) => <li key={name}><Icon name="onnx" folder="model-icons" label="ONNX" /><b>{name}<span>{sizeOf(name) && `${sizeOf(name)} · `}{task}{more && ` ${more}`}</span></b><Glyph name="check" /></li>)}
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

/** ONNX: what runs, by type, for the labels picked and none before */
function OnnxSupport() {
  const { total, groups } = support;
  const [picked, setPicked] = useState(new Set());
  const shown = groups.filter((group) => picked.has(group.title));
  return (
    <Section id="onnx-support">
      <h2>ONNX</h2>
      <p>{total.passed} models tested. Pick what you need:</p>
      <div className="tags" role="group" aria-label="Types of ONNX models">
        {groups.map(({ title }) => <button key={title} type="button" className="tag" aria-pressed={picked.has(title)} onClick={() => setPicked(toggled(picked, title))}><Glyph name={drawingOf(title)} /> {title}</button>)}
      </div>
      {shown.map((group) => (
        <div key={group.title}>
          <h3 className="supported-title"><Glyph name={drawingOf(group.title)} />{group.title}</h3>
          <SupportedRows rows={group.rows.map((row) => ({ icon: "onnx", ...row, hub: row.hub ?? `${about(row.low)} to ${about(row.high)}` }))} />
        </div>
      ))}
      {shown.length > 0 && <p className="quiet">The number on the right is about how many the Hugging Face Hub has that should run, counted on 27 December 2026.</p>}
    </Section>
  );
}

const FAMILIES = [[/gemma/i, "deepmind"], [/llama/i, "meta"], [/qwen/i, "qwen"]];
const familyIcon = (type) => FAMILIES.find(([name]) => name.test(type))?.[1] ?? "huggingface";

/** GGUF: how it is converted, which families, and where it may fail */
function GgufSupport() {
  const { gguf } = support;
  return (
    <Section id="gguf-support">
      <h2>GGUF</h2>
      <p>A <code>.gguf</code> is supported: <code>initModelOptimized</code> converts it to <code>.pt2</code>, then to <code>.pte</code>, once, and it runs on ExecuTorch. Nothing else is downloaded. {about(gguf.tried)} files were tried, of up to 8B parameters, and {about(gguf.passed)} passed.</p>
      <SupportedRows rows={gguf.families.map((row) => ({ icon: familyIcon(row.type), ...row, hub: row.hub ? `about ${about(row.hub)}` : "" }))} />
      <p className="quiet">Tested: it answers, and its next word is always among llama.cpp's best five on the same file. Of these families about {about(gguf.small)} repos up to 1.5B parameters should work on a computer with 16 GB; with the larger ones there are about {about(gguf.all)}. Of 33 files of 1.5B to 8B that were tried on such a computer, 29 passed.</p>
      <h3 id="text-formats">The same model in every format</h3>
      <p>Three small text generators, each from its GGUF and from its ONNX file, converted with <a href="libraryConversions.html#conversions-to"><code>convertModel</code></a>, opened and asked for one sentence about the sea. Each time is the whole answer.</p>
      <Table>
        <thead><tr><th>Model</th><th>From</th><th><code>PTE</code></th><th><code>MLPACKAGE</code></th><th><code>AOTI</code></th></tr></thead>
        <tbody>
          <tr><td>SmolLM2 135M</td><td>GGUF</td><td>138 MB, 0.3 s</td><td>270 MB, 0.7 s</td><td>543 MB, 4.1 s</td></tr>
          <tr><td>SmolLM2 135M</td><td>ONNX</td><td>541 MB, 9.7 s</td><td>271 MB, 0.9 s</td><td>545 MB, 4.8 s</td></tr>
          <tr><td>Gemma 3 270M</td><td>GGUF</td><td>270 MB, 0.3 s</td><td>538 MB, 0.5 s</td><td>1.1 GB, 2.7 s</td></tr>
          <tr><td>Gemma 3 270M</td><td>ONNX</td><td>1.1 GB, 7.2 s</td><td>541 MB, 0.5 s</td><td>1.1 GB, 2.7 s</td></tr>
          <tr><td>Qwen3 0.6B</td><td>GGUF</td><td>617 MB, 0.3 s</td><td>1.2 GB, 2.2 s</td><td>2.4 GB, 10.1 s</td></tr>
          <tr><td>Qwen3 0.6B</td><td>ONNX</td><td>2.4 GB, 19.4 s</td><td>1.2 GB, 2.2 s</td><td>2.4 GB, 9.4 s</td></tr>
        </tbody>
      </Table>
      <p className="quiet">On a Mac with 16 GB. All of them named Paris as the capital of France, and each was checked against its source; SmolLM2 words its sentence otherwise in some, as fewer bits round otherwise. Only the <code>PTE</code> of a GGUF keeps a cache and 8-bit weights; the others compute in float and read the whole text again for each token, 512 at most. <code>PT2</code>, the step to a <code>.pte</code>, was made from every one too, and SmolLM2 also converted from a TorchScript <code>.pt</code>.</p>
      <h3>How large a model can be</h3>
      <Table>
        <thead><tr><th>Model</th><th>GGUF</th><th>Weights, once converted</th><th>Free disk, while it converts</th><th>Most memory, with the check</th><th>First open</th></tr></thead>
        <tbody>
          <tr><td>Qwen3 0.6B</td><td>0.8 GB</td><td>8 bits</td><td>9 GB</td><td>4.1 GB</td><td>5 min</td></tr>
          <tr><td>Phi 4 mini, 3.8B</td><td>2.5 GB</td><td>4 bits</td><td>25 GB</td><td>9.8 GB</td><td>4 min</td></tr>
          <tr><td>Llama 3.1 8B</td><td>4.9 GB</td><td>4 bits</td><td>48 GB</td><td>10.2 GB</td><td>7 min</td></tr>
          <tr><td>Qwen3 8B</td><td>5.0 GB</td><td>4 bits</td><td>48 GB</td><td>10.0 GB</td><td>7 min</td></tr>
        </tbody>
      </Table>
      <p className="quiet">On a Mac with 16 GB, without the download. Up to 1.5B the weights keep 8 bits, above it 4, and a program whose check fails is made again in 8. Free disk is about 5.5 bytes a parameter and 5 GB; what stays is the program. Memory and time were measured with programs that keep 1,024 tokens.</p>
      <h3>Where a GGUF may fail</h3>
      <ul>
        <li><strong>Memory.</strong> The weights stay on the disk while it converts, in files of up to 1 GB, and end in <code>.ptd</code> files beside the <code>.pte</code>. The converter takes 2.7 GB of memory at most for Qwen3 0.6B. Llama 3.2 1B took 5.3 GB, with Vektor and the check of its answers.</li>
        <li><strong>Disk.</strong> The weights are written out on the way: about 9 GB free for 0.8B parameters, 48 GB for 8B.</li>
        <li><strong>Not a text generator.</strong> Embedding models, rerankers, speech models and LoRA adapters are refused.</li>
        <li><strong>Pictures.</strong> Of the models that also see (an <code>mmproj</code> file beside the GGUF) only <a href="#pictures-support">those below</a> read a picture; another opens as a text model.</li>
        <li><strong>New families.</strong> Qwen 3.5, LFM2, Granite 4 (Granite and Llama mixtures of experts too), Hunyuan, MiniCPM 4, ERNIE 4.5, EXAONE 4, OLMo, Falcon H1, Granite 4 H, Mamba and Pythia have files that passed. Only a few files of each were tried. Of Falcon H1, Granite 4 H, Hunyuan and Mamba some files answer, but on at least one of nine texts their next word was not among llama.cpp's best five.</li>
        <li><strong>Not proven yet.</strong> BLOOM opens and writes text, but neither of two files passed: on one of nine texts the next word was not among llama.cpp's best five.</li>
        <li><strong>K2 Horizon.</strong> The plain models convert, and two of three files passed. Those with a mixture of experts are refused.</li>
        <li><strong>T5.</strong> It reads a text of up to 1,024 tokens and writes another of up to 512, such as a corrected sentence or a commit message, so it answers each text by itself and keeps no chat. Three of three files passed.</li>
        <li><strong>Drafters.</strong> A dflash or EAGLE file only guesses the next words of a larger model, so it is refused.</li>
        <li><strong>An incomplete file.</strong> One part of a split GGUF, or a header that leaves out the model's sizes or names a tokenizer Vektor doesn't know.</li>
        <li><strong>Long chats.</strong> The program keeps 4,096 tokens, its answer included, or fewer when the model was made for less or the computer has little memory. <code>initModelOptimized(name, sequenceLength = 8192)</code> asks for more: the model is converted again, and takes more memory each time it is open. A program converted by an older Vektor keeps its 1,024 until you ask for more.</li>
      </ul>
      <p>Each is refused with the reason in the console; an <a href="modelsFurther-using-a-model.html#gguf">ONNX export</a> of an embedding model opens with <code>initModel</code>.</p>
    </Section>
  );
}

/** GGUF models with a projector beside them, which read pictures */
function PictureSupport() {
  return (
    <Section id="pictures-support">
      <h2>Text from pictures</h2>
      <p>A GGUF with its projector beside it (<code>mmproj-….gguf</code>) reads pictures. The import brings both, and <code>initModelOptimized</code> makes one program of them.</p>
      <SupportedRows rows={support.gguf.pictures.map((row) => ({ icon: "huggingface", hub: "", ...row }))} />
      <CodeBox label="Kotlin">
        <Code lang="kotlin">{`val docling = initModelOptimized(importFromHuggingFace("ggml-org/granite-docling-258M-GGUF"))
docling.answer("page.png")

val smolvlm = initModelOptimized(importFromHuggingFace("ggml-org/SmolVLM-500M-Instruct-GGUF"))
smolvlm.answer("photo.jpg What is this?")`}</Code>
      </CodeBox>
      <p>The first gives the page's text, with a table's cells between bars. The second takes the file, then the question.</p>
      <p className="quiet">png, jpeg, gif and bmp, read from your disk only. Tested on pages, an invoice, tables and a drawing made for it; not on handwriting. A small model can get a detail wrong, SmolVLM 256M more often: check what matters.</p>
    </Section>
  );
}
