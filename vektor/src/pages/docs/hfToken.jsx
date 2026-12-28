import { Code, CodeBox, Section, When } from "../../components/index.js";

export const title = "HF_TOKEN";
export const description = "A token for the Hugging Face models that ask for one";

export default function HfToken() {
  return (
    <>
      <Section id="token-top">
        <p><a href="libraryModels.html#import-redirect">← Import one from Hugging Face</a></p>
        <h1 id="hf_token">HF_TOKEN</h1>
        <p>Only for a repo that asks for it. Public models need no token. A <strong>gated</strong> repo (one whose terms you accept on its page, as Llama's) or a <strong>private</strong> one does, and Vektor says so when you import it:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2]}>{`vektor hf import meta-llama/Llama-3.2-1B-Instruct
meta-llama/Llama-3.2-1B-Instruct is gated: accept its terms on huggingface.co/meta-llama/Llama-3.2-1B-Instruct, then start the app with HF_TOKEN set to a token of that account`}</Code>
        </CodeBox>
      </Section>

      <Section id="token-set">
        <h2 id="set-it">Set it</h2>
        <p>Vektor reads the token from one place only, the environment variable <code>HF_TOKEN</code>:</p>
        <ol>
          <li>On huggingface.co, open <strong>Settings → Access Tokens</strong> and make a token of type <strong>Read</strong>.</li>
          <li>For a gated repo, open its page on huggingface.co once and accept its terms, with the same account.</li>
          <li>Put the token in your shell's start file (<code>~/.zshrc</code> on a Mac, <code>~/.bashrc</code> on Linux) or, on Windows, in your user environment, and open a new terminal:</li>
        </ol>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`echo 'export HF_TOKEN=hf_...' >> ~/.zshrc`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`echo 'export HF_TOKEN=hf_...' >> ~/.bashrc`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`[Environment]::SetEnvironmentVariable("HF_TOKEN", "hf_...", "User")`}</Code>
          </When>
        </CodeBox>
        <p>Every program started from that terminal has it: <code>vektor</code>, <code>java</code>, <code>mvn</code>, and Gradle's <code>run</code>. A program started from an IDE needs it in its run configuration's environment, unless the IDE itself was started from such a terminal.</p>
        <p>Vektor never logs, prints or stores the token. It sends it only to huggingface.co, never to the storage the files are downloaded from. With a token whose account hasn't accepted the terms, the repo answers as above: accept them with that account, then open a new terminal.</p>
      </Section>
    </>
  );
}
