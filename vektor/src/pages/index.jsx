import { Console, CopyButton, Icon, SupportedRows, useAddress } from "../components/index.js";
import session from "../data/session.json";
import support from "../data/support.json";
import { INSTALL, REPO } from "../site.js";

const PLATFORMS = [["macOS", "apple"], ["Windows", "windows"], ["Linux", "linux"], ["Java virtual machines", "java"]];

/** The bars behind the hero, in % of its height: high at the sides, low under the words */
const BARS = Array.from({ length: 15 }, (_, n) => Math.round(26 + 66 * (Math.abs(n - 7) / 7) ** 1.15));

const PROS = [
  ["Private", "Models answer on your machine, offline after the download"],
  ["One API", "ONNX, ExecuTorch, GGUF and CoreML open and answer the same way"],
  ["Kotlin and Java", "One dependency, with no web framework or logging backend"],
  ["More than answers", "Trains text classifiers, fine-tunes them and serves models over HTTP"],
];

const about = (n) => n.toLocaleString("en-US");
/** An estimate says two figures */
const rough = (n) => { const k = 10 ** (Math.floor(Math.log10(n)) - 1); return about(Math.round(n / k) * k); };
const sum = (rows, key) => rows.reduce((all, row) => all + row[key], 0);
const isGemma = ({ type }) => type.startsWith("Gemma");
const gemma = support.gguf.families.filter(isGemma), others = support.gguf.families.filter((row) => !isGemma(row));
const chats = (families, hub) => ({ page: "validModels#gguf-support", passed: sum(families, "passed"), tried: sum(families, "tried"), hub: `about ${rough(hub)}` });
const ROWS = [
  { icon: "deepmind", type: "Gemma", about: "chat on your machine, 270M to 4B, from a GGUF", ...chats(gemma, sum(gemma, "hub")) },
  { icon: "huggingface", type: "GGUF chat", about: "Qwen, Llama, SmolLM, Phi, up to 8B", ...chats(others, support.gguf.small - sum(gemma, "hub")) },
  ...support.groups.map(({ title, rows }) => ({
    icon: "onnx", type: `ONNX ${title.toLowerCase()}`, about: rows.map((row) => row.type.toLowerCase()).slice(0, 3).join(", "), page: "validModels",
    passed: sum(rows, "passed"), tried: sum(rows, "tried"), hub: `${rough(sum(rows, "low"))} to ${rough(sum(rows, "high"))}`,
  })),
];

export default function Home() {
  const address = useAddress();
  const docs = (page) => { const [name, part] = page.split("#"); return address(`docs/${name}.html${part ? `#${part}` : ""}`); };
  return (
    <main className="home">
      <section className="hero" id="install">
        <div className="bars" aria-hidden="true">
          {BARS.map((height, n) => <span key={n} style={{ height: `${height}%`, animationDelay: `${n * -0.4}s` }} />)}
        </div>
        <p className="hero-name">Vektor CLI and Kotlin Toolchain</p>
        <h1>A JVM library for local AI models</h1>
        <p>Run, train, and serve models on your own machine.</p>
        <div className="install">
          <code>{INSTALL}</code>
          <CopyButton text={() => INSTALL} what="the install command" />
        </div>
        <p className="links">
          <a className="button button-first" href={docs("firstRun")}>Getting started</a>
          <a className="button" href={docs("install#troubleshooting")}>Troubleshooting install</a>
          <a className="button button-claude" href={docs("claudePrompt")}><Icon name="claude" />Build with Claude</a>
        </p>
      </section>

      <Block id="platforms" title="Runs on">
        <ul className="facts">
          {PLATFORMS.map(([name, icon]) => <li key={name}><Icon name={icon} />{name}</li>)}
        </ul>
        <p className="quiet">64-bit only.</p>
      </Block>

      <Block id="docs" title="Docs">
        <p>Vektor is not published on Maven Central. The install puts the library in a Maven repository on your own machine, and the docs show how a build takes it from there.</p>
        <p className="links">
          <a className="button button-first" href={docs("library")}>Library</a>
          <a className="button" href={docs("gettingStarted")}>Interpreter</a>
          <a className="button" href={REPO}>GitHub</a>
        </p>
      </Block>

      <section className="block" id="console" aria-label="In the terminal">
        <Console steps={session} />
      </section>

      <Block id="pros" title="Pros">
        <table className="pros">
          <tbody>
            {PROS.map(([name, text]) => (
              <tr key={name}>
                <td className="sign" aria-hidden="true">+</td>
                <th scope="row">{name}</th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Block>

      <Block id="models" title="Models">
        <SupportedRows rows={ROWS.map((row) => ({ ...row, href: docs(row.page) }))} />
        <p className="quiet">Tested one by one: opened, checked and asked. The bar is the share of those tried that run, the gray number about how many the Hugging Face Hub has that should.</p>
        <p className="links"><a className="button button-first" href={docs("validModels")}>See all valid models</a></p>
      </Block>

      <Block id="contribution" title="Contribution">
        <p>Free software under the GNU GPL, version 3 or later.</p>
        <p className="links">
          <a className="button" href={docs("contributing")}>Send a change</a>
          <a className="button" href={`${REPO}/issues`}>Issues</a>
        </p>
      </Block>
    </main>
  );
}

function Block({ id, title, children }) {
  return (
    <section className="block" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
