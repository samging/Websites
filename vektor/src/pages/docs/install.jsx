import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Install";
export const description = "What the install command does, and how to read it before you run it.";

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
    </>
  );
}
