import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "Further API reading";

/** The sections the side menu lists under the page */
export const sections = [
  ["teach-a-model-more-fine-tune-versions-rollback", "Teach a model more: fine-tune, versions, rollback"],
  ["scores-you-can-trust-cross-validation-calibration-mistakes", "Scores you can trust: cross-validation, calibration, mistakes"],
  ["when-something-goes-wrong", "When something goes wrong"],
  ["from-java", "From Java: withInterpreterOpen"],
  ["shell-commands-look-something-up-on-the-computer", "Shell commands: look something up on the computer"],
];

export default function FurtherApiTeachAModel() {
  return (
    <>
      <Section>
        <h1 id="further-api-reading-3">Further API reading</h1>
      </Section>

      <Section>
        <h2 id="teach-a-model-more-fine-tune-versions-rollback">Teach a model more: fine-tune, versions, rollback</h2>
        <p>A trained model learns a new label, or a few corrections, without a new build. <code>fineTune</code> keeps the head it has, gives each new label an output of its own, and replays the rows it was trained on so it keeps what it knew (details in <a href="modelsFurther.html#fine-tuning-teaching-a-model-more">Fine-tuning</a>). This one teaches "intents" from §3 a label it doesn't know:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val music = listOf(
    "play some jazz" to "music",
    "put on my running playlist" to "music",
    "next song please" to "music",
    "turn the music up" to "music",
    "play the new album" to "music",
    "pause the song" to "music",
    "what is this song" to "music",
    "shuffle my favourites" to "music",
)
val tuned = fineTune("intents", music)              // replays sample-intents.csv, so the old labels stay
tuned.modelStatus()                                 // after, and the head before on the same rows

val m = initMod("intents")                          // opens on the new head
log(m.predict("play something relaxing"))           // music
log(m.predict("switch off the kitchen light"))      // still lights

versions("intents").forEach { log(it.describe()) }  // v2 · fine-tune of v1 …, v1 · build …`}</Code>
        </CodeBox>
        <p>A correction is a row it gets wrong with the right label; the new row wins over the one it learned. The model it replaced is one call away:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`fineTune("intents", listOf("is it bright outside" to "weather"), fineTuneOptions(epochs = 60))

if (!rollback("intents", 1)) error("no v1 to go back to")   // v1's head again, as the next version
log(initMod("intents").predict("play some jazz"))           // not music any more: v1 never learned it`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="scores-you-can-trust-cross-validation-calibration-mistakes">Scores you can trust: cross-validation, calibration, mistakes</h2>
        <p>A trained model learns a new label, or a few corrections, without a new build. <code>fineTune</code> keeps the head it has, gives each new label an output of its own, and replays the rows it was trained on so it keeps what it knew (details in <a href="modelsFurther.html#fine-tuning-teaching-a-model-more">Fine-tuning</a>). This one teaches "intents" from §3 a label it doesn't know:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val music = listOf(
    "play some jazz" to "music",
    "put on my running playlist" to "music",
    "next song please" to "music",
    "turn the music up" to "music",
    "play the new album" to "music",
    "pause the song" to "music",
    "what is this song" to "music",
    "shuffle my favourites" to "music",
)
val tuned = fineTune("intents", music)              // replays sample-intents.csv, so the old labels stay
tuned.modelStatus()                                 // after, and the head before on the same rows

val m = initMod("intents")                          // opens on the new head
log(m.predict("play something relaxing"))           // music
log(m.predict("switch off the kitchen light"))      // still lights

versions("intents").forEach { log(it.describe()) }  // v2 · fine-tune of v1 …, v1 · build …`}</Code>
        </CodeBox>
        <p>A correction is a row it gets wrong with the right label; the new row wins over the one it learned. The model it replaced is one call away:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`fineTune("intents", listOf("is it bright outside" to "weather"), fineTuneOptions(epochs = 60))

if (!rollback("intents", 1)) error("no v1 to go back to")   // v1's head again, as the next version
log(initMod("intents").predict("play some jazz"))           // not music any more: v1 never learned it`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="when-something-goes-wrong">When something goes wrong</h2>
        <ul>
          <li>A script that throws stops with <code>Error: …</code> in red and <code>failed after 3s</code> on the console strip; the error level turns itself on. The tooltip of the status keeps the last error.</li>
          <li>
            A model that is not there: <code>initMod("nope")</code> throws <code>Module 'nope' not found in …/AMP/models/intents</code>. Wrap it when the script should go on:
            <CodeBox label="Kotlin">
              <Code lang="kotlin">{`val m = runCatching { initMod("intents") }.getOrElse { e ->
    error("no 'intents' model yet (\${e.message}); building one")
    modelBuilder("intents", source("sample-intents.csv"))
    initMod("intents")
}`}</Code>
            </CodeBox>
          </li>
          <li>A terminated session: an <code>inference</code> on a session terminated from the Models page throws <code>Model intents (#2) is closed</code>; call <code>initMod</code> again to get a fresh one.</li>
          <li>A second <strong>Run</strong> while a script runs only logs "Script is already running"; there is no stop. A script that loops forever is stopped by terminating the session it uses, or by closing the app.</li>
          <li><code>importPlugin</code>, <code>saveState</code>, <code>loadState</code>, <code>listStates</code>, <code>packages.fetch</code> and <code>importModelOnnx</code> never throw: they log one Error line and return nothing (<code>null</code>, an empty list). Database calls and <code>initMod</code> do throw, so that the script does not go on with no data; the examples above show the <code>try</code>.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="from-java">From Java: withInterpreterOpen</h2>
        <p>The runtime is a library too, for Java or any JVM language, with no script around it. It comes with the install, in the repository <code>vektor lib repo</code> names, and a program's sessions show in <code>vektor session list</code> while it runs. The full guide is <a href="library.html">Vektor as a library</a>. Its functions are in the package <code>vektor</code>; four are enough here. A model is an <code>InteractionModel</code>, <code>AutoCloseable</code>, asked as a script asks it: <code>predict(text)</code>, <code>scores(text)</code>, <code>run(text)</code>, <code>run(feeds)</code>, <code>inputs</code>.</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import java.io.File
import vektor.withInterpreterImportFromHub
import vektor.withInterpreterOpen
import vektor.withInterpreterUseAmp

withInterpreterUseAmp(File("/path/to/AMP"))     // optional, first: the app's AMP folder otherwise
val name = withInterpreterImportFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
withInterpreterOpen(name).use { m ->            // initMod: checked on its first open
    println(m.predict("I love this library"))   // POSITIVE
    println(m.scores("This is terrible"))       // {NEGATIVE=0.9997, POSITIVE=0.0003}
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import org.example.project.components.terminal.integrations.amiePilot.InteractionModel;

import java.io.File;

import static vektor.Vektor.withInterpreterImportFromHub;
import static vektor.Vektor.withInterpreterOpen;
import static vektor.Vektor.withInterpreterUseAmp;

withInterpreterUseAmp(new File("/path/to/AMP"));            // optional, first: the app's AMP folder otherwise
String name = withInterpreterImportFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
try (InteractionModel m = withInterpreterOpen(name)) {      // initMod: checked on its first open
    System.out.println(m.predict("I love this library"));   // POSITIVE
    System.out.println(m.scores("This is terrible"));       // {NEGATIVE=0.9997, POSITIVE=0.0003}
}`}</Code>
          </When>
        </CodeBox>
        <Entry name="withInterpreterUseAmp(File)">
          <p>The AMP folder, before anything else; one per process</p>
        </Entry>
        <Entry name="withInterpreterAmp()">
          <p>The AMP folder in use: the one <code>withInterpreterUseAmp</code> gave, else <code>AMIE_AMP_DIR</code>, else the app's</p>
        </Entry>
        <Entry name="withInterpreterOpen(name)">
          <p>A model of AMP/models, or an ONNX, .pt2 or .pte file by its path, as <code>initMod</code> opens it</p>
        </Entry>
        <Entry name="withInterpreterOpenOptim(name)">
          <p>The same on ExecuTorch when it converts (kept converted), else on ONNX Runtime, as <code>initModOptim</code></p>
        </Entry>
        <Entry name="withInterpreterImportFromHub(repo, name)">
          <p>A Hub repo into AMP/models (its default files), nothing downloaded when it is there already; answers the name to open it by (a blank name: the repo's own)</p>
        </Entry>
        <p>The project depends on <code>org.amie:amie-runtime</code> from the repository <code>vektor lib repo</code> names, and needs Java 25, and <code>--enable-native-access=ALL-UNNAMED</code> for ExecuTorch. <code>withInterpreter</code> gives a block the whole script API. All of it, with the live view from the interpreter: <a href="library.html">Vektor as a library</a>.</p>
      </Section>

      <Section>
        <h2 id="shell-commands-look-something-up-on-the-computer">Shell commands: look something up on the computer</h2>
        <p><code>shell</code> runs a command in your login shell and gives back what it printed. A command that fails is not an exception, so the script decides what it means. The console shows each command as an info line; turn on <strong>data</strong> and <strong>error</strong> to read its output there as it runs.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val du = shell("du -sh .", dir = "~/Documents", timeoutSeconds = 60)
log("Documents: \${du.out}")

val found = shell("grep -rl TODO ~/notes")
when {
    found.timedOut -> error("grep took too long")
    found.exit == 1 -> log("nothing found")             // how grep says so
    !found.ok -> error("grep failed: \${found.err}")
    else -> found.lines.forEach { log(it) }
}`}</Code>
        </CodeBox>
        <p>A script file gets its arguments one by one, whatever is in them. Use it for text the script did not write itself, which in the command line of <code>shell</code> would be read as a command:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val text = queue("intents").firstOrNull()?.text ?: "nothing yet"
val r = shellScript("~/bin/lookup.sh", listOf(text, "it's a second argument"))
if (r.ok) log("$r") else error("lookup.sh: exit \${r.exit}: \${r.err}")`}</Code>
        </CodeBox>
        <p>A template from someone else runs its commands with your rights, so read it before you press <strong>Run</strong>.</p>
      </Section>
    </>
  );
}
