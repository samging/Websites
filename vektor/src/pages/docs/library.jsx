import { Section } from "../../components/index.js";

export const title = "Vektor as a library";
export const description = "What Vektor gives a Kotlin or Java program, and the order to read these pages in";

/** The sections the side menu lists under the page */
export const sections = [
  ["overview-redirect", "What it is"],
  ["setup-redirect", "Where to start"],
];

export default function Library() {
  return (
    <>
      <Section id="library-top">
        <h1 id="page-vektor-as-a-library">Vektor as a library</h1>
        <p>Vektor runs, trains and serves machine learning models on your own machine. A Kotlin or Java program uses it as one dependency, <code>org.vektor:vektor-runtime</code>.</p>
      </Section>

      <Section id="overview-redirect">
        <h2 id="what-it-is">What it is</h2>
        <p>One install gives you two things: the <code>vektor</code> command, and the library your programs use. Both work on the same models, so a model imported in the terminal opens in your program, and the other way round.</p>
        <p>There are two ways to use a model in a program:</p>
        <ul>
          <li><strong>Open it</strong>: <code>vektor.initModel("sst2")</code>. You ask it, and you close it.</li>
          <li><strong>In a block</strong>: <code>withInterpreter {'{'} initModel("sst2") {'}'}</code>. Everything Vektor can do is there, and what the block opened is closed when it ends.</li>
        </ul>
        <p>What comes back depends on the model: labels and scores, a written answer, vectors, or plain tensors. Each model is checked the first time it opens, and one that fails is refused with the reason.</p>
      </Section>

      <Section id="setup-redirect">
        <h2 id="where-to-start">Where to start</h2>
        <ol>
          <li><a href="install.html">Install</a>: one command.</li>
          <li><a href="firstRun.html">First program</a>: a build file, one source file, and an answer.</li>
          <li><a href="validModels.html">Valid models</a>: find one that does what you need.</li>
          <li><a href="libraryModels.html">Asking a model</a>: labels, chat, tensors, and work in the background.</li>
        </ol>
        <p>The pages after those go deeper, one subject each: <a href="withInterpreter.html">withInterpreter</a>, the entry point; <a href="libraryRuns.html">how long a model stays open</a>; <a href="libraryConversions.html">converting a model</a>; <a href="libraryMergedGraphs.html">merging two</a>. Whole programs are under Examples, and every call is under Library API.</p>
      </Section>
    </>
  );
}
