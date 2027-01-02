import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "Getting Started";

/** The sections the side menu lists under the page */
export const sections = [
  ["sessions-housekeeping", "Sessions and housekeeping"],
  ["troubleshooting", "Troubleshooting"],
];

export default function GettingStartedUseItAs() {
  return (
    <>
      <Section id="use-as-library">
        <h1 id="getting-started-6">Use it as a library</h1>
        <p>Everything a script calls, a program calls too: the runtime is a library for Java, Kotlin or any JVM language, with the same AMP folder, the same check on a model's first open and the same answers, and no script, prompt or app around it. The library comes with the interpreter, so install Vektor first; <code>vektor lib repo</code> says where it is. <a href="firstRun.html">First program</a> walks through it in Kotlin, with Gradle or Maven and a Hub import. In a <code>build.gradle.kts</code> (Java 25, Gradle 9):</p>
        <CodeBox label="build.gradle.kts">
          <Code lang="kotlin">{`repositories {
    maven(uri(File(System.getProperty("user.home"), ".local/lib/vektor/repo")))
    mavenCentral()
}
dependencies { implementation("org.vektor:vektor-runtime:1.2.0") }`}</Code>
        </CodeBox>
        <p>The first repository is Vektor's library, from its install. On Windows, name the folder that <code>vektor lib repo</code> prints.</p>
        <p>Its functions are in the package <code>vektor</code>: import each one you call, <code>import vektor.initModel</code>, in Java <code>import static vektor.vektor.initModel</code>. A model is an <code>InteractionModel</code>, <code>AutoCloseable</code>, asked as a script asks it: <code>predict(text)</code>, <code>scores(text)</code>, <code>run(text)</code>, <code>run(feeds)</code> and <code>inputs</code>.</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import java.io.File
import vektor.importFromHuggingFace
import vektor.initModel
import vektor.useAmp

useAmp(File("/path/to/AMP"))
val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
initModel(name).use { m ->
    println(m.predict("I love this library"))
    println(m.scores("This is terrible"))
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;
import static vektor.vektor.useAmp;

import java.io.File;
import vektor.InteractionModel;


useAmp(new File("/path/to/AMP"));
String name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
try (InteractionModel m = initModel(name)) {
    System.out.println(m.predict("I love this library"));
    System.out.println(m.scores("This is terrible"));
}`}</Code>
          </When>
        </CodeBox>
        <p><code>useAmp</code> is optional and comes first; without it, the app's AMP folder is used. <code>initModel</code> checks the model on its first open, as in a script. The program prints <code>POSITIVE</code>, then <code>{'{'}NEGATIVE=0.9997, POSITIVE=0.0003{'}'}</code>.</p>
        <Entry name="useAmp(File)">
          <p>The AMP folder, before anything else; one per process</p>
        </Entry>
        <Entry name="amp()">
          <p>The AMP folder in use: the one <code>useAmp</code> gave, else <code>VEKTOR_AMP_DIR</code>, else the app's</p>
        </Entry>
        <Entry name="initModel(name)">
          <p>A model of <code>AMP/models</code>, or a model file as a <code>File</code>, as <code>initModel</code> opens it</p>
        </Entry>
        <Entry name="openModel(name)">
          <p>The same without the tests, for a model already marked as checked; any other is refused. <code>openModelOptimized(name)</code> does it on ExecuTorch, and <code>initModelForce(name)</code> opens with no check at all: <a href="withInterpreter.html#amp-redirect">each of them</a></p>
        </Entry>
        <Entry name="initModelOptimized(name)">
          <p>The same on ExecuTorch when it converts, kept converted; else on ONNX Runtime, as <code>initModelOptimized</code></p>
        </Entry>
        <Entry name="importFromHuggingFace(repo, name)">
          <p>A Hub repo into <code>AMP/models</code> (its default files), nothing downloaded when it is there already; answers the name to open it by</p>
        </Entry>
        <Entry name={<>importFromHuggingFace(File("models.json"))</>}>
          <p>The models a JSON file lists; answers their names. See <a href="libraryModels.html#from-a-file">the file</a></p>
        </Entry>
        <p>A model that failed its check is refused here as at the prompt, with the reason. ExecuTorch needs <code>--enable-native-access=ALL-UNNAMED</code> on the <code>java</code> command line. The whole of it, with setup, text generation, tensors and the pitfalls: <a href="library.html">Vektor as a library</a>.</p>
      </Section>

      <Section>
        <h2 id="sessions-housekeeping">Sessions and housekeeping</h2>
        <p>Whatever a script opens is a session: a model, a group, a package, a template in the background. Sessions stay open after the line that opened them, which is what makes the second <code>predict</code> fast.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> :session
#1  intents  model    running  opened 14:02:11
#2  house    group    running  opened 14:05:40
>>> :terminate house
>>> :terminate all`}</Code>
        </CodeBox>
        <p>From the command line, <code>vektor session list</code> shows the sessions of that process, and <code>vektor session runs</code> the recorded runs of <code>main.kts</code>.</p>
        <h3 id="scope-functions">Scope functions</h3>
        <p>A block decides how long what it opens lives:</p>
        <Entry name={<><code>val label by ortClosable {'{'} {'}'}</code></>}>
          <p>Closed with the block</p>
        </Entry>
        <Entry name={<><code>val model by ortStatic("name") {'{'} {'}'}</code></>}>
          <p>Kept across runs under that name</p>
        </Entry>
        <Entry name={<><code>val model by ortRequired("name") {'{'} {'}'}</code></>}>
          <p>Kept while anything else is in session, freed once nothing else is open; its block opens it again</p>
        </Entry>
        <Entry name={<><code>val model by ortLimited("name", 3) {'{'} {'}'}</code></>}>
          <p>Capped at that many</p>
        </Entry>
        <Entry name={<><code>val model by ortBounded("name", "4 GB") {'{'} {'}'}</code></>}>
          <p>Capped at that much memory: over it, the one asked for longest ago is closed</p>
        </Entry>
        <Entry name={<><code>val label by ortAsync {'{'} {'}'}</code></>}>
          <p>Run in the background</p>
        </Entry>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> fun labels(texts: List<String>) = ortClosable {
...     val m = initModel("intents")
...     texts.map { m.predict(it) }
... }
>>> labels(listOf("hi", "lights off"))
[greeting, lights]`}</Code>
        </CodeBox>
        <p>A function that is one scope is written with <code>=</code>, as here: each call opens the model and closes it when it returns. A model a script only asks needs no block: <code>val m by sessionMod("intents")</code>.</p>
        <p>Every answer a model gives is a console line of its own, which is what you want for a few questions and too much when a script asks thousands to measure a model. <code>quietly {'{'} {'}'}</code> runs its block without those lines; the script's own <code>log</code> lines show as always, and the session logs still record every answer:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val m by sessionMod("intents")
>>> val right = quietly {
...     sourceFile(File("intents-test.csv")).second.values.count { (text, label) -> m.predict(text) == label }
... }
>>> log("$right right")
412 right`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="troubleshooting">When something goes wrong</h2>
        <p><code>initModel</code> and <code>database</code> throw when what they name isn't there, so a script doesn't go on without data. Wrap what may be missing:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = runCatching { initModel("intents") }.getOrElse { e ->
    error("no intents model yet (\${e.message}); building one")
    modelBuilder("intents", readFile(File("intents.csv")))
    initModel("intents")
}`}</Code>
        </CodeBox>
        <p><code>importModel</code>, <code>importPlugin</code> and the save and load of states never throw: they log one error line and return nothing, so test their value.</p>
        <p>At the prompt an error prints and the prompt comes back, with everything defined before it still there. In a file the run stops, the line is on standard error and the exit code is 1. <code>handleBy(handler) {'{'} {'}'}</code> runs a block on after an error with the handler's value, and <code>errorLog()</code> is what the local text model makes of the last one.</p>
        <p>When a build or a run does something you didn't expect, <code>-v</code> shows the internal lines: which env was sourced, the build's phases, what the run used.</p>
        <p>The <a href="template.html">Vektor reference</a> has the command line, every command, the script API in brief and the exit codes; the <a href="template.html#scripting-api-2">Scripting API</a> has every function in full.</p>
      </Section>
    </>
  );
}
