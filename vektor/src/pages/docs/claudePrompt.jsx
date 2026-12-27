import { Code, CodeBox, Entry, Section } from "../../components/index.js";
import prompt from "../../data/claude-prompt.md?raw";

export const title = "Build with Claude";
export const description = "A prompt that tells Claude what Vektor is, how a project uses it, the whole API a program calls and the mistakes to avoid, so it can write and run programs like the ones in these docs.";

/** The sections the side menu lists under the page */
export const sections = [
  ["claude-use-redirect", "How to use it"],
  ["claude-prompt-redirect", "The prompt"],
];

export default function ClaudePrompt() {
  return (
    <>
      <Section id="build-with-claude-top">
        <h1 id="page-build-with-claude">Build with Claude</h1>
        <p>A prompt that teaches Claude to write programs with Vektor: the install and the builds, every type of model and how to ask it, training, serving, conversions, 12 whole programs in Kotlin and Java, and what each error means. The programs were compiled and run.</p>
      </Section>

      <Section id="claude-use-redirect">
        <h2 id="how-to-use-it">How to use it</h2>
        <p>Copy the prompt below with its copy button, then:</p>
        <Entry title="In a conversation">
          <p>Paste it as your first message, then ask for what you want.</p>
        </Entry>
        <Entry title="In Claude Code">
          <p>Put it in your project's <code>CLAUDE.md</code>: Claude Code reads it at the start of every session.</p>
        </Entry>
        <Entry title="What to ask">
          <p><em>A command-line tool in Kotlin that reads a review and says whether it is positive</em>, <em>a job that labels a folder of text files</em>, <em>train an intent model from my CSV and serve it</em>.</p>
        </Entry>
        <p>Claude is told to check that Vektor is installed, to run what it writes and to show the real output, so its answers can be checked the way the <a href="exampleBatch.html">examples</a> were. The same prompt as a file: <a href="../resources/claude-prompt.md">claude-prompt.md</a>.</p>
      </Section>

      <Section id="claude-prompt-redirect">
        <h2 id="the-prompt">The prompt</h2>
        <CodeBox label="Prompt for Claude">
          <Code wrap>{prompt}</Code>
        </CodeBox>
      </Section>
    </>
  );
}
