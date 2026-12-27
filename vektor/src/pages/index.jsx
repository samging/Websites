import { Console, CopyButton, Icon, SupportedRows, useAddress } from "../components/index.js";
import session from "../data/session.json";
import support from "../data/support.json";
import { INSTALL, REPO } from "../site.js";

const PLATFORMS = [["macOS", "apple"], ["Windows", "windows"], ["Linux", "linux"], ["Java virtual machines", "java"]];
const PAGES = [
  ["Models", [
    ["validModels", "Valid models", "What runs, by type, and where it may fail"],
    ["validModels#gguf-support", "GGUF to .pte", "Gemma, Qwen and Llama files on ExecuTorch"],
    ["modelsFurther-using-a-model#model-to-model", "Model to model", "A photo and texts, one model into another"],
  ]],
  ["Library", [
    ["firstRun", "First run", "Vektor in your project"],
    ["libraryModels", "Asking a model", "Texts, photos, numbers and answers"],
    ["libraryConversions", "Converting a model", "ONNX and GGUF to .pte, .pt2 and CoreML"],
    ["exampleTraining", "Train a model", "From a file of examples to a prediction"],
    ["library", "Library docs", "Every page"],
  ]],
  ["Interpreter", [
    ["gettingStarted", "The prompt", "Load, ask and close models as you type"],
    ["servingModels", "Serve a model", "A page, an API and its limits"],
    ["gettingStarted-groups", "Groups", "Several models asked as one"],
    ["tcVersions", "What's new", "The last versions"],
  ]],
];

const about = (n) => n.toLocaleString("en-US");
/** An estimate says two figures */
const rough = (n) => { const k = 10 ** (Math.floor(Math.log10(n)) - 1); return about(Math.round(n / k) * k); };
const sum = (rows, key) => rows.reduce((all, row) => all + row[key], 0);
const ROWS = [
  ...support.groups.map(({ title, rows }) => ({
    icon: "onnx", type: `ONNX ${title.toLowerCase()}`, about: rows.map((row) => row.type.toLowerCase()).slice(0, 3).join(", "), page: "validModels",
    passed: sum(rows, "passed"), tried: sum(rows, "tried"), hub: `${rough(sum(rows, "low"))} to ${rough(sum(rows, "high"))}`,
  })),
  { icon: "huggingface", type: "GGUF chat", about: "Gemma, Qwen, Llama, GPT-2 to .pte", page: "validModels#gguf-support", passed: support.gguf.passed, tried: support.gguf.tried, hub: `about ${about(support.gguf.small)}` },
];

export default function Home() {
  const address = useAddress();
  const docs = (page) => { const [name, part] = page.split("#"); return address(`docs/${name}.html${part ? `#${part}` : ""}`); };
  return (
    <main className="home">
      <section className="hero" id="install">
        <h1>Vektor Kotlin ToolChain</h1>
        <p>Run, train and serve models on your own machine, from Kotlin and Java.</p>
        <div className="install">
          <code>{INSTALL}</code>
          <CopyButton text={() => INSTALL} what="the install command" />
        </div>
        <p className="links">
          <a className="button button-first" href={docs("gettingStarted")}>Get started</a>
          <a className="button" href={docs("install")}>What the command does</a>
        </p>
      </section>

      <Block id="console" title="Load, ask, close">
        <Console steps={session} />
      </Block>

      <Block id="supported" title="Models that run">
        <SupportedRows rows={ROWS.map((row) => ({ ...row, href: docs(row.page) }))} />
        <p className="quiet">Each tested one by one: opened, checked and asked. The gray number is about how many the Hugging Face Hub has that should run.</p>
      </Block>

      {PAGES.map(([title, pages]) => (
        <Block key={title} id={title.toLowerCase()} title={title}>
          <div className="cards">
            {pages.map(([page, name, about]) => <a key={page} className="card" href={docs(page)}><strong>{name}</strong><span>{about}</span></a>)}
          </div>
        </Block>
      ))}

      <Block id="platforms" title="Runs on">
        <ul className="facts">
          {PLATFORMS.map(([name, icon]) => <li key={name}><Icon name={icon} />{name}</li>)}
        </ul>
        <p className="quiet">64-bit only.</p>
      </Block>

      <Block id="contribution" title="Contribution">
        <p>Free software under the GNU GPL, version 3 or later.</p>
        <p className="links">
          <a className="button" href={docs("contributing")}>Send a change</a>
          <a className="button" href={`${REPO}/issues`}>Issues</a>
          <a className="button" href={docs("claudePrompt")}>Build with Claude</a>
        </p>
      </Block>
    </main>
  );
}

function Block({ id, title, children }) {
  return (
    <section className="block" id={id}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
