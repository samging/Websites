import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Further API reading";

/** The sections the side menu lists under the page */
export const sections = [
  ["scores-you-can-trust-cross-validation-calibration-mistakes", "Scores you can trust: cross-validation, calibration, mistakes"],
  ["when-something-goes-wrong", "When something goes wrong"],
  ["from-java", "From Java: vektor.open"],
  ["shell-commands-look-something-up-on-the-computer", "Shell commands: look something up on the computer"],
];

export default function FurtherApiTeachAModel() {
  return (
    <>
      <Section id="teach-a-model-more-fine-tune-versions-rollback">
        <h1 id="further-api-reading-3">Teach a model more: fine-tune, versions, rollback</h1>
        <p>A trained model learns a new label, or a few corrections, without a new build. <code>fineTune</code> keeps the head it has, gives each new label an output of its own, and replays the rows it was trained on so it keeps what it knew (details in <a href="modelsFurther.html#fine-tuning-teaching-a-model-more">Fine-tuning</a>). This one teaches <a href="furtherApi.html#train-your-own-model-from-a-csv">"intents"</a> a label it doesn't know:</p>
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
val tuned = fineTune("intents", music)
tuned.modelStatus()

val m = initModel("intents")
log(m.predict("play something relaxing"))
log(m.predict("switch off the kitchen light"))

versions("intents").forEach { log(it.describe()) }`}</Code>
        </CodeBox>
        <ul>
          <li><code>fineTune</code> replays <code>sample-intents.csv</code>, so the old labels stay</li>
          <li><code>modelStatus()</code> shows the metrics after, and those of the head before on the same rows</li>
          <li><code>initModel("intents")</code> opens on the new head: “play something relaxing” is <code>music</code>, and “switch off the kitchen light” is still <code>lights</code></li>
          <li><code>versions</code> prints <code>v2 · fine-tune of v1 …</code> and <code>v1 · build …</code></li>
        </ul>
        <p>A correction is a row it gets wrong with the right label; the new row wins over the one it learned. The model it replaced is one call away:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`fineTune("intents", listOf("is it bright outside" to "weather"), fineTuneOptions(epochs = 60))

if (!rollback("intents", 1)) error("no v1 to go back to")
log(initModel("intents").predict("play some jazz"))`}</Code>
        </CodeBox>
        <p><code>rollback</code> makes v1's head the next version, so “play some jazz” is not <code>music</code> any more: v1 never learned it.</p>
      </Section>

      <Section>
        <h2 id="scores-you-can-trust-cross-validation-calibration-mistakes">Scores you can trust: cross-validation, calibration, mistakes</h2>
        <p>On a small file one validation split is luck, and a head is often surer than it is right. Cross-validation compares the heads on rows they did not see, five times over. Calibration makes a score of 0.8 right about 80% of the time. The reports then say which rows the model got wrong and which labels look wrong:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val train = readFile(File("sample-intents.csv"))
val options = buildOptions(
    candidates = searchSpace(hidden = listOf(emptyList(), listOf(32)), dropouts = listOf(0.0, 0.2), patience = 10),
    folds = 5,
    calibrate = true,
)
modelBuilder("intents-checked", train, options)

suspects("intents-checked")
mistakes("intents-checked")
calibrationChart("intents-checked")
trainingCurves("intents-checked")`}</Code>
        </CodeBox>
        <ul>
          <li><code>suspects</code>: training rows whose label looks wrong. It needs <code>folds</code></li>
          <li><code>mistakes</code>: validation rows the model got wrong, the surest first</li>
          <li><code>calibrationChart</code>: how often each score is right, and a gate worth using</li>
          <li><code>trainingCurves</code>: loss and accuracy by epoch</li>
        </ul>
        <p>The reports are <strong>internal</strong> lines: turn that level on in the console, or start <code>vektor</code> with <code>-v</code>. Calibration needs at least 10 validation rows. The 45 rows of <code>sample-intents.csv</code> leave 9, so there the console says it was skipped; a file of your own with 50 rows or more has enough.</p>
        <p>Below the gate, let the script say so instead of guessing:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel("intents-checked")
val (label, score) = m.scores("dim the lights a bit").entries.first()
log(if (score >= 0.8) label else "not sure ($label \${"%.2f".format(score)})")`}</Code>
        </CodeBox>
        <p><strong>What to label next.</strong> <code>textsToLabel</code> takes the texts the model is least sure about and writes them, with its guess, to <code>AMP/{'<'}name{'>'}-to-label.csv</code>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val asked = File.createTempFile("asked", ".txt")
asked.writeText("is it bright out\\ndim it a little\\nhey\\nwill I need sunglasses\\nmake it cosy in here")
val file = textsToLabel("intents", asked, limit = 3)
log(file ?: "nothing to label")`}</Code>
        </CodeBox>
        <p>Fill in the label column, then teach it the rows with <code>fineTune("intents", readFile(File("intents-to-label.csv")))</code>. With <code>diverse = true</code> it picks texts unlike each other among its closest calls.</p>
        <p><strong>Corrections from a script.</strong> <code>teach</code> puts a text with its right label in the same file, the model's queue. <code>planFineTune</code> says what a fine-tune on the labeled rows would do, and trains nothing. After the fine-tune, <code>regradeQueue</code> asks the new head about every text of the queue:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val queued = teach("intents", "put the radio on", "music")
teach("intents", "play my road trip songs", "music")
teach("intents", "some music for the kitchen", "music")
queue("intents").forEach { log("\${it.label.ifBlank { "?" }} · \${it.text}") }

val plan = planFineTune("intents")
if (plan.ok && queued != null) {
    fineTune("intents", readFile(queued))
    val graded = regradeQueue("intents")
    log("\${graded.count { it.labeled && it.guess == it.label }} of \${graded.count { it.labeled }} corrections answered right")
} else log("not yet: \${plan.problems + plan.tooFew}")`}</Code>
        </CodeBox>
        <ul>
          <li>The last line prints <code>3 of 3 corrections answered right</code></li>
          <li><code>teach</code> returns the queue's path, or null for a model that keeps no texts</li>
          <li><code>planFineTune("intents", readFile(File("more.csv")))</code> plans on a file instead</li>
          <li>The vectors of texts already embedded are kept, so a second build of the same file is mostly training. <code>embeddingCache.print()</code> shows them, and <code>embeddingCache.clear()</code> frees the disk</li>
        </ul>
        <p>How each of these works: <a href="modelsFurther.html#cross-validation-and-searching-heads">cross-validation</a>, <a href="modelsFurther.html#scores-you-can-trust-calibration">calibration</a>, <a href="modelsFurther.html#what-to-label-next">what to label next</a>.</p>
      </Section>

      <Section>
        <h2 id="when-something-goes-wrong">When something goes wrong</h2>
        <ul>
          <li>A script that throws stops with <code>Error: …</code> in red and <code>failed after 3s</code> on the console strip; the error level turns itself on. The tooltip of the status keeps the last error.</li>
          <li>
            A model that is not there: <code>initModel("nope")</code> throws <code>Module 'nope' not found in …/AMP/models/intents</code>. Wrap it when the script should go on:
            <CodeBox label="Kotlin">
              <Code lang="kotlin">{`val m = runCatching { initModel("intents") }.getOrElse { e ->
    error("no 'intents' model yet (\${e.message}); building one")
    modelBuilder("intents", readFile(File("sample-intents.csv")))
    initModel("intents")
}`}</Code>
            </CodeBox>
          </li>
          <li>A terminated session: an <code>inference</code> on a session terminated from the Models page throws <code>Model intents (#2) is closed</code>; call <code>initModel</code> again to get a fresh one.</li>
          <li>A second <strong>Run</strong> while a script runs only logs "Script is already running"; there is no stop. A script that loops forever is stopped by terminating the session it uses, or by closing the app.</li>
          <li><code>importPlugin</code>, <code>saveState</code>, <code>loadState</code>, <code>listStates</code>, <code>packages.fetch</code> and <code>importModelOnnx</code> never throw: they log one Error line and return nothing (<code>null</code>, an empty list). Database calls and <code>initModel</code> do throw, so that the script does not go on with no data; the examples above show the <code>try</code>.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="from-java">From Java: vektor.initModel</h2>
        <p>A Java or Kotlin program asks the same models with no script around it, through <code>vektor.initModel(name)</code>. The build file, the imports and a whole example in both languages: <a href="gettingStarted-use-it-as.html">Use it as a library</a>. The full guide: <a href="library.html">Vektor as a library</a>.</p>
      </Section>

      <Section>
        <h2 id="shell-commands-look-something-up-on-the-computer">Shell commands: look something up on the computer</h2>
        <p><code>shell</code> runs a command in your login shell and gives back what it printed. A command that fails is not an exception, so the script decides what it means. The console shows each command as an info line; turn on <strong>data</strong> and <strong>error</strong> to read its output there as it runs.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val du = shell("du -sh .", dir = File("~/Documents"), timeoutSeconds = 60)
log("Documents: \${du.out}")

val found = shell("grep -rl TODO ~/notes")
when {
    found.timedOut -> error("grep took too long")
    found.exit == 1 -> log("nothing found")
    !found.ok -> error("grep failed: \${found.err}")
    else -> found.lines.forEach { log(it) }
}`}</Code>
        </CodeBox>
        <p><code>grep</code> exits with 1 when it finds nothing, which is no failure here.</p>
        <p>A script file gets its arguments one by one, whatever is in them. Use it for text the script did not write itself, which in the command line of <code>shell</code> would be read as a command:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val text = queue("intents").firstOrNull()?.text ?: "nothing yet"
val r = shellScript(File("~/bin/lookup.sh"), listOf(text, "it's a second argument"))
if (r.ok) log("$r") else error("lookup.sh: exit \${r.exit}: \${r.err}")`}</Code>
        </CodeBox>
        <p>A template from someone else runs its commands with your rights, so read it before you press <strong>Run</strong>.</p>
      </Section>
    </>
  );
}
