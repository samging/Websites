import { Code, CodeBox, Entry, Label, Section } from "../../components/index.js";

export const title = "Further API reading";

/** The sections the side menu lists under the page */
export const sections = [
  ["logging-four-levels-four-toggles", "Logging: four levels, four toggles"],
  ["ask-a-model-initmodel-and-its-interface", "Ask a model: initModel and its interface"],
  ["train-your-own-model-from-a-csv", "Train your own model from a csv"],
  ["named-entities", "Named entities: namedEntities and initModel()"],
  ["embeddings-forwardcontext", "Embeddings: forwardContext"],
  ["any-onnx-model-importmodelonnx", "Any ONNX model: importModelOnnx"],
];

export default function FurtherApi() {
  return (
    <>
      <Section>
        <h1 id="further-api-reading">Further API reading</h1>
        <p>Every script on this page runs as it is in the sandbox: paste it into <code>main.kts</code>, press <strong>Run</strong> (⌘↵), read the console. The shorter versions are one click away in the app: the disk icon on the strip over the editor (templates) lists them as starter templates and <strong>Load</strong> puts one in the editor (your own script is kept under <code>AMP/pluginDir/backup/</code>). Nothing here needs an account; the one call that does, <code>saveState</code>, says so. They are ordered from the first thing to try to the things you will do once a model exists. The exact signatures are in the <a href="template.html#scripting-api-2">Scripting API</a>; this page is about <em>what to type</em>.</p>
        <p>One habit that saves time: open a model or a database once at the top of the script and keep it open between runs (see <a href="sessionResources.html">Running sessions</a>). The first run loads, every later run is instant.</p>
      </Section>

      <Section>
        <h2 id="logging-four-levels-four-toggles">Logging: four levels, four toggles</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`log("plain line")
info("same as log")
data("rows: 3, columns: text,label")
error("something is off")
log("explicit", LogLevel.INTERNAL)`}</Code>
        </CodeBox>
        <ul>
          <li><code>log</code> and <code>info</code>: the script's own output</li>
          <li><code>data</code>: what the script produced, kept apart from chatter</li>
          <li><code>error</code>: shown in red. The error toggle turns on by itself when a run fails</li>
          <li><code>LogLevel.INTERNAL</code>: what the app itself says about sessions, builds and envs</li>
        </ul>
        <ul>
          <li>The console shows <strong>info</strong> only when the app starts; the other three toggles on the console strip have counts, so <code>error 1</code> means one line is waiting behind a toggle. <strong>all</strong> turns everything on.</li>
          <li>Everything, whatever the toggles, goes to <code>AMP/logs.txt</code>.</li>
          <li>Every <code>inference</code> of a model is also a <strong>data</strong> line (<code>dummy "sunny" -{'>'} lights 0.671, weather 0.496, …</code>), so <code>data</code> is where to look when a model answers.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="ask-a-model-initmodel-and-its-interface">Ask a model: initModel and its interface</h2>
        <p>Every fresh <code>AMP/</code> has a model called <strong>dummy</strong> (labels <code>greeting</code>, <code>lights</code>, <code>weather</code>), so this runs before anything is trained:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel("dummy")

log(m.predict("turn the lights on"))
log(m.scores("turn the lights on").toString())
m.predictions("hello there").forEach { p -> log("\${p.label} \${p.score}") }
m.inference("hello there").forEach { log(it) }
log(m.getStatus().toString())`}</Code>
        </CodeBox>
        <p><code>initModel</code> opens the model's session, or gives the one already open. Here <code>predict</code> answers <code>lights</code>, the label with the best score, and <code>scores</code> gives <code>{'{'}lights=0.67, weather=0.50, greeting=0.33{'}'}</code>. Leave the model open while you iterate, or end with <code>m.close()</code>.</p>
        <p>What <code>initModel</code> gives you is an <code>InteractionModel</code>:</p>
        <Entry name="predict(text)">
          <p><code>String</code></p>
          <p><Label>Use it for:</Label> The label. Throws when the model answers nothing</p>
        </Entry>
        <Entry name="scores(text)">
          <p><code>Map{'<'}String, Float{'>'}</code></p>
          <p><Label>Use it for:</Label> Every label with its score, best first; a confidence check</p>
        </Entry>
        <Entry name="predictions(text)">
          <p><code>List{'<'}Prediction{'>'}</code></p>
          <p><Label>Use it for:</Label> <code>label</code> and <code>score</code> as values, in the model's order</p>
        </Entry>
        <Entry name="inference(text)">
          <p><code>List{'<'}String{'>'}</code></p>
          <p><Label>Use it for:</Label> The raw answer: <code>label:score</code> for a classifier, a tag per token for NER, whatever <code>run(text)</code> returned for a package</p>
        </Entry>
        <Entry name="getStatus()">
          <p><code>Any</code></p>
          <p><Label>Use it for:</Label> The manifest of a model, the metadata of the NER model, the status map of a package</p>
        </Entry>
        <Entry name="close()">
          <p><Label>Use it for:</Label> Frees the session; the Models page's Terminate does the same</p>
        </Entry>
        <p>The three forms of <code>initModel</code>:</p>
        <Entry name={<>initModel("name")</>}>
          <p>A model exported to <code>AMP/models/intents/{'<'}name{'>'}</code></p>
          <p><Label>How many:</Label> <strong>One per model.</strong> A second call returns the open session</p>
        </Entry>
        <Entry name={<>initModel("name.jar")</>}>
          <p>A package jar (env, <code>AMP/pluginDir</code>, a path, or fetched from the server)</p>
          <p><Label>How many:</Label> <strong>A new instance every call</strong>; close what you open</p>
        </Entry>
        <Entry name="initModel()">
          <p>The bundled BERT NER model</p>
          <p><Label>How many:</Label> A plain object you own; close it yourself</p>
        </Entry>
        <p>A confidence gate, the most common thing to write around <code>scores</code>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel("dummy")
listOf("turn the lights on", "what's the weather", "asdf qwerty").forEach { text ->
    val scores = m.scores(text)
    val (label, score) = scores.entries.first()
    if (score < 0.5f) log("$text -> not sure ($label \${"%.2f".format(score)})")
    else log("$text -> $label \${"%.2f".format(score)}")
}`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="train-your-own-model-from-a-csv">Train your own model from a csv</h2>
        <p><code>AMP/sample-intents.csv</code> (45 rows, <code>text,label</code>) is written on first start; any csv with a text column and a label column works (the columns are found by their headers: <code>text</code>, <code>label</code>, <code>intent</code>, …).</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val train = readFile(File("sample-intents.csv"))
relate(train, File("intents-test.csv"))

val built = modelBuilder("intents", train)
built.modelStatus()
built.modelChart()

val m = initModel("intents")
log(m.predict("switch off the kitchen light"))`}</Code>
        </CodeBox>
        <ul>
          <li><code>readFile</code> looks the file up as given, then in <code>AMP/</code>, then in <code>AMP/pluginDir/</code></li>
          <li><code>relate</code> is optional: it validates on that file instead of a 20% split</li>
          <li><code>modelBuilder</code> cleans the rows, embeds them, tries four heads, keeps the best and exports it as ONNX</li>
          <li><code>modelStatus()</code> prints the validation table: precision, recall and F1 per label</li>
          <li><code>modelChart()</code> draws the same as bars, with the build history and the confusion matrix</li>
          <li>The last line answers <code>lights</code></li>
        </ul>
        <p>Before building, <code>checkData(train)</code> prints what the preprocessor would clean, drop and refuse, and whether a build could start. The console tells you what the preprocessor did to the rows (what it dropped and why), how every candidate head scored, which one was kept, and what the validation says about it (a head that memorises, one that barely beats the majority label, labels it confuses). When the data cannot give a classifier the build stops with the reason in red (<code>label 'weather' has 3 rows after cleaning, at least 5 are needed…</code>); the reasons and what to do about each are in <a href="modelsFurther.html#before-training-the-preprocessor">Models and metrics</a>. Your own heads instead of the four defaults:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val train = readFile(File("sample-intents.csv"))
val options = buildOptions(
    candidates = listOf(
        architecture(hidden = listOf(32, 16), epochs = 200, learningRate = 0.005),
        architecture(hidden = emptyList(), epochs = 100),
        architecture(hidden = listOf(64), activation = "Tanh"),
    ),
    pickBy = "accuracy",
    balanceClasses = true,
    seed = 7,
)
val built = modelBuilder("intents-custom", train, options)
built.modelStatus()`}</Code>
        </CodeBox>
        <p>An empty <code>hidden</code> list is a linear head. With <code>balanceClasses</code>, a rare label weighs as much as a frequent one. The same data and <code>seed</code> always give the same model.</p>
        <p>Later, without rebuilding:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`validateMetrics("intents")
metricsChart("intents", labels = listOf("lights"))
metricsHistory("intents")
confusionMatrix("intents")`}</Code>
        </CodeBox>
        <ul>
          <li><code>validateMetrics</code>: the validation the build stored</li>
          <li><code>metricsChart</code>: the bars, here those of one label</li>
          <li><code>metricsHistory</code>: accuracy and macro F1 across the builds</li>
          <li><code>confusionMatrix</code>: which label is taken for which</li>
        </ul>
        <p>The build's phases and progress show on the console strip; the Models page lists the model with its metrics as plots once it is exported. What happens inside: <a href="modelsFurther.html#building-one">Building a model</a>.</p>
      </Section>

      <Section>
        <h2 id="named-entities">Named entities: namedEntities and initModel()</h2>
        <p>Both use the bundled BERT NER model (people, organisations, places, misc). <code>namedEntities</code> opens and closes the model for one text, so it is the right call for a one-off; <code>initModel()</code> keeps it open for many texts.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val tags = namedEntities("Angela Merkel met Tim Cook in Berlin")
log(tags.joinToString(" "))

val ner = initModel()
listOf("Apple opened a store in Paris", "Marie Curie worked in Warsaw").forEach { text ->
    log("$text -> \${ner.inference(text).joinToString(" ")}")
}
ner.close()`}</Code>
        </CodeBox>
        <p><code>namedEntities</code> prints the tags and returns them, one per token: <code>O B-PER I-PER O B-PER I-PER O B-LOC O</code>. The model <code>initModel()</code> opens isn't listed on the Models page, so close it in the script.</p>
        <p>The tags line up with the tokenizer's tokens: <code>[CLS]</code> and <code>[SEP]</code> at the ends (always <code>O</code>) and one tag per word piece, so a name split into <code>Mer</code> and <code>##kel</code> gets <code>B-PER</code> and <code>I-PER</code>. The token ids of a text come from <code>forwardContext(text) {'{'} ids -{'>'} … {'}'}</code> when you need to line them up yourself.</p>
      </Section>

      <Section>
        <h2 id="embeddings-forwardcontext">Embeddings: forwardContext</h2>
        <p><code>forwardContext(text)</code> runs the encoder, BGE, on a text and returns its hidden state, <code>[batch][token][hidden]</code>: 768 numbers for each token. Their mean is one vector for the whole text, which is what <code>modelBuilder</code> trains its head on. Texts that mean the same have vectors that point the same way:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`fun embed(text: String): FloatArray? {
    val hidden = forwardContext(text) ?: return null
    val tokens = hidden[0]
    return FloatArray(tokens[0].size) { i -> tokens.sumOf { it[i].toDouble() }.toFloat() / tokens.size }
}

fun cosine(a: FloatArray, b: FloatArray): Double {
    var dot = 0.0; var x = 0.0; var y = 0.0
    for (i in a.indices) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
    return dot / Math.sqrt(x * y)
}

val lights = embed("turn the lights on")!!
listOf("switch the lamp off", "will it rain tomorrow", "good morning").forEach { text ->
    log("$text -> \${"%.3f".format(cosine(lights, embed(text)!!))}")
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`switch the lamp off -> 0.778
will it rain tomorrow -> 0.546
good morning -> 0.650`}</Code>
        </CodeBox>
        <ul>
          <li>Compare the values with each other, not with a fixed limit: with this encoder even unrelated texts score above 0.5</li>
          <li>The block gets the token ids, when you need them: <code>forwardContext(text) {'{'} ids -{'>'} log(ids.toList()) {'}'}</code></li>
          <li>It returns null, with an error line, when the text is blank or the encoder failed</li>
          <li>For vectors from a model of your choice, see <a href="modelsFurther-using-a-model.html#vectors">Questions, vectors and masks</a></li>
        </ul>
      </Section>

      <Section>
        <h2 id="any-onnx-model-importmodelonnx">Any ONNX model: importModelOnnx</h2>
        <p>A model file with the same <code>inference / getStatus / close</code> interface. A transformer (an <code>input_ids</code> input) reads text with the <code>tokenizer.json</code> next to it, or with the ids <a href="modelsFurther-using-a-model.html#vectors"><code>tokens</code></a> gives; labels come from a <code>config.json</code> (<code>id2label</code>) next to it when there is one; a model with one float input takes the text as comma-separated numbers.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = importModelOnnx(File("/Users/me/models/sentiment/model.onnx"))
if (m == null) {
    error("the model could not be opened; the console says why")
} else {
    log(m.getStatus().toString())
    log(m.predict("what a great day"))
    m.scores("what a great day").forEach { (label, p) -> log("$label \${"%.3f".format(p)}") }
    m.close()
}`}</Code>
        </CodeBox>
        <p><code>getStatus()</code> names the inputs, outputs, labels and producer. The prediction here is <code>POSITIVE</code>.</p>
        <p>Its session appears under ORT sessions (<code>sessions.print()</code>), not on the Models page.</p>
      </Section>
    </>
  );
}
