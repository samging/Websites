import { Code, CodeBox, CopyButton, Icon, useAddress } from "../components/index.js";
import { INSTALL, REPO } from "../site.js";

const PLATFORMS = [["macOS 64-bit", "apple"], ["Windows 64-bit", "windows"], ["Linux 64-bit", "linux"], ["Java virtual machines 64-bit", "java"]];
const GENERATION = [
  ["Qwen2.5, Qwen3", "~38,000", "qwen", "Qwen"],
  ["SmolLM2, 135M and up", "~2,000", "huggingface", "by Hugging Face"],
  ["TinyLlama, Llama architecture", "~22,000", "meta", "Llama is by Meta"],
  ["OLMo-2", "~500", "ai2", "by Ai2"],
  ["Pythia, GPT-NeoX base models", "~4,600"],
];

export default function Home() {
  const address = useAddress();
  const docs = (page) => address(`docs/${page}.html`);
  return (
    <main className="home">
      <section className="hero" id="install">
        <h1>Vektor Kotlin ToolChain</h1>
        <p>Run, train and serve models on your own machine, from Kotlin and Java.</p>
        <div className="install">
          <code>{INSTALL}</code>
          <CopyButton text={() => INSTALL} what="the install command" />
        </div>
      </section>

      <Block id="read-first" title="Read the script before you run it">
        <p>The command above runs a script straight from GitHub. It fetches Vektor's source, builds it and installs it under <code>~/.local</code>, on macOS and Linux. The command it installs is <code>vektor</code>.</p>
        <p>To look at it first, download it, read it, then run the copy you read:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`curl -sSf -o install.sh https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/amie/install.sh
less install.sh
shasum -a 256 install.sh   # on Linux: sha256sum install.sh
bash install.sh`}</Code>
        </CodeBox>
        <p>No checksum is published for it yet. The SHA-256 tells you whether two copies are the same, such as the one you read and one on another machine; it doesn't prove who wrote it.</p>
        <p>To install the converters that <code>initModOptim</code> uses as well (about 1.3 GB, 1.9 GB on a Mac; needs <a href="https://docs.astral.sh/uv/">uv</a>), end the command with <code>| bash -s -- --envs</code>. See <a href={`${docs("firstRun")}#converters`}>The converters</a>.</p>
        <p>On Windows there is no install script: see <a href={`${docs("firstRun")}#install-redirect`}>First run</a>.</p>
      </Block>

      <Block id="platforms" title="Supported platforms">
        <ul className="facts">
          {PLATFORMS.map(([name, icon]) => <li key={name}><Icon name={icon} />{name}</li>)}
        </ul>
        <p className="quiet">32-bit systems aren't supported.</p>
        <p>Built on top of the Hugging Face Hub, ONNX Runtime, ExecuTorch, PyTorch and TensorFlow (DJL), and Kotlin.</p>
      </Block>

      <Block id="models" title="Models that run">
        <p>178 ONNX models, 196 text models, 100 image models and 7 text generation models are tested one by one, each listed with its task.</p>
        <p>Estimated compatibility with <code>initMod</code>: about 5,000 ONNX models, or 7,000 with those that only take tensors. Text generation models on ExecuTorch with <code>initModOptim</code>: very roughly 65,000.</p>
        <Links to={[["Explore valid models", docs("validModels")], ["See the library's tests", docs("libraryTests")]]} />
        <h3>Text generation</h3>
        <ul className="facts">
          {GENERATION.map(([name, about, icon, label]) => <li key={name}>{icon ? <Icon folder="model-icons" name={icon} label={label} /> : <span className="icon" />}{name} <span className="quiet">{about}</span></li>)}
        </ul>
        <p>Converted once to ExecuTorch (int4, 1024 tokens) and checked against the original weights. The numbers are estimates of the Hugging Face text generation models under 2B parameters; SmolLM2 is also counted in the Llama architecture.</p>
        <p>Converting needs about 4 bytes of RAM per parameter: about 1.5B parameters on 6 GB.</p>
        <p>Not supported yet: GPT-2 and LFM2, which can't be exported. Gemma 3 and Llama 3.2 are untested, because their weights need an access request on Hugging Face.</p>
      </Block>

      <Block id="documentation" title="Documentation">
        <p>The library is the recommended way to use Vektor. The interpreter's docs are for its prompt and its scripts.</p>
        <Links to={[["Library docs", docs("library")], ["Interpreter docs", docs("gettingStarted")]]} />
      </Block>

      <Block id="tooling" title="Build with Claude">
        <p>A prompt that teaches Claude the library, so it can write and run Vektor programs for you.</p>
        <Links to={[["Open the prompt", docs("claudePrompt")]]} />
      </Block>

      <Block id="contribution" title="Contribution">
        <p>The Vektor ToolChain is free software. You can use, share and change it under the <a href={`${REPO}/blob/main/LICENSE`}>GNU General Public License, version 3</a> or any later version. It is actively maintained.</p>
        <p>Contribute by:</p>
        <ul>
          <li>Introducing new ideas, with tests where you can</li>
          <li>Writing unit tests for code that has none yet</li>
          <li>Fixing <a href={`${REPO}/issues`}>open issues</a></li>
        </ul>
        <h3>Send a change</h3>
        <p><a href={`${REPO}/fork`}>Fork AmieCli</a>, Vektor's repository, on GitHub, then push a branch to your fork:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`git clone https://github.com/YOUR-NAME/AmieCli.git
cd AmieCli
git switch -c my-change
# edit, then name the files you changed
git add path/to/file
git commit -m "What the change does"
git push -u origin my-change`}</Code>
        </CodeBox>
        <p>Then open a pull request from that branch to <code>main</code> of samging/AmieCli.</p>
        <h3>Reach out</h3>
        <p>Trouble installing? Search the <a href={`${REPO}/issues?q=state%3Aopen%20label%3Abug`}>known problems</a>. For an idea or a problem without a fix yet, open an <a href={`${REPO}/issues/new`}>issue</a>. A small repository that shows it helps: link it there.</p>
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

const Links = ({ to }) => <p className="links">{to.map(([name, href]) => <a key={href} className="button" href={href}>{name}</a>)}</p>;
