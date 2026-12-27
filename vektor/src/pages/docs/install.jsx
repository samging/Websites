import { Code, CodeBox, Entry, Section } from "../../components/index.js";

export const title = "Install";
export const description = "What the install command does, and how to read it before you run it.";

/** The sections the side menu lists under the page */
export const sections = [
  ["read-first", "Read the script first"],
  ["with-converters", "With the converters"],
  ["troubleshooting", "Troubleshooting"],
];

export default function Install() {
  return (
    <>
      <Section id="install-top">
        <h1>Install</h1>
        <p>The install command runs a script straight from GitHub. It fetches Vektor's source, builds it and installs it under <code>~/.local</code>, on macOS and Linux. The command it installs is <code>vektor</code>.</p>
        <p>On Windows there is no install script: see <a href="firstRun.html#install-redirect">First run</a>.</p>
      </Section>

      <Section id="read-first">
        <h2>Read the script before you run it</h2>
        <p>Download it, read it, then run the copy you read:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`curl -sSf -o install.sh https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/amie/install.sh
less install.sh
shasum -a 256 install.sh   # on Linux: sha256sum install.sh
bash install.sh`}</Code>
        </CodeBox>
        <p>No checksum is published for it yet. The SHA-256 tells you whether two copies are the same, such as the one you read and one on another machine; it doesn't prove who wrote it.</p>
      </Section>

      <Section id="with-converters">
        <h2>With the converters</h2>
        <p>To install the converters that <code>initModOptim</code> uses as well (about 1.3 GB, 1.9 GB on a Mac; needs <a href="https://docs.astral.sh/uv/">uv</a>), end the command with <code>| bash -s -- --envs</code>. A GGUF needs one more, <code>llm2pte</code>. See <a href="firstRun.html#converters">The converters</a>.</p>
      </Section>

      <Section id="troubleshooting">
        <h2>Troubleshooting</h2>
        <p>The install says what stopped it on a line that starts with <code>install.sh:</code>. Once that is fixed, run the same command again.</p>
        <Entry title="vektor: command not found">
          <p><code>~/.local/bin</code> isn't on your PATH. Add it, in <code>~/.bashrc</code> if your shell is bash, and open a new terminal:</p>
          <CodeBox label="Shell">
            <Code lang="shell">{`echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc`}</Code>
          </CodeBox>
        </Entry>
        <Entry title="git is needed to fetch vektor's source">
          <p>Install git: <code>xcode-select --install</code> on a Mac, <code>sudo apt install git</code> on Debian and Ubuntu.</p>
        </Entry>
        <Entry title="A JDK 25 was installed but still isn't found">
          <p>Set <code>AMIE_JAVA_HOME</code> to the JDK's folder.</p>
        </Entry>
        <Entry title="~/.local/bin/vektor exists and isn't this vektor">
          <p>Another program has that name. Move it away, or install somewhere else: end the command with <code>| bash -s -- --prefix ~/vektor</code>.</p>
        </Entry>
        <Entry title="The source couldn't be brought to main">
          <p>Files in <code>~/.local/share/amie/source</code> were changed by hand. Move that folder away, and the install fetches a new one.</p>
        </Entry>
        <Entry title="The converters aren't complete">
          <p>Vektor is installed and works; <code>initModOptim</code> runs models on ONNX Runtime until the converters are there. See <a href="firstRun.html#converters">The converters</a>.</p>
        </Entry>
        <Entry title="A session that was open fails after an update">
          <p>Leave it with <code>:quit</code> and start <code>vektor</code> again.</p>
        </Entry>
        <p>Something else? Send the lines the install printed as an <a href="https://github.com/samging/AmieCli/issues">issue</a>.</p>
      </Section>
    </>
  );
}
