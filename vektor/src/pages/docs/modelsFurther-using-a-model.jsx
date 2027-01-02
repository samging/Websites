import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Models and metrics";

/** The sections the side menu lists under the page */
export const sections = [
  ["gguf", "GGUF: Gemma, Qwen, Llama"],
  ["vectors", "Questions, vectors and masks"],
  ["model-to-model", "One model into another"],
  ["the-model-card", "The model card"],
];

export default function ModelsFurtherUsingAModel() {
  return (
    <>
      <Section id="using-a-model-from-a-script">
        <h1 id="models-and-metrics-2">Using a model from a script</h1>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel("intents")
log(m.predict("turn the lights on"))
log(m.inference("turn the lights on").first())
m.close()`}</Code>
        </CodeBox>
        <p>The first line prints <code>lights</code>, the second <code>lights:0.97</code>.</p>
        <p><code>initModel()</code> with no name opens the bundled NER model; <code>importModelOnnx(File("path.onnx"))</code> opens any ONNX model behind the same <code>inference / getStatus / close</code> interface. Models made elsewhere open the same way: <code>initModel("{'<'}name{'>'}")</code> for a folder of <code>AMP/models/imported</code> (a Hugging Face repo), <code>importModel(File("path"))</code> or <code>initModel("path")</code> for a file or folder: ONNX, TorchScript on PyTorch, or a TensorFlow SavedModel, with text in through its <code>tokenizer.json</code>, labels from its <code>config.json</code> and a tensor API (<code>.inputs</code>, <code>.outputs</code>, <code>.run(floatArrayOf(…))</code>). A GGUF is <a href="#gguf"><code>initModelOptimized</code>'s</a>. TFLite and weights alone (safetensors, <code>pytorch_model.bin</code>, h5) are refused with the way to ONNX. See <a href="libraryApiConsole.html#call-importmodel">Models from outside</a>. Every <code>initModel("name")</code> is a session the Models page lists and can terminate; what it was asked and answered is logged per session (behind <strong>Log</strong> on the page and in <code>AMP/models/intents/{'<'}name{'>'}/sessions.log</code>). ORT sessions are also printed with <code>sessions.print()</code>. A blank text has no answer (a listener answers <code>400</code> for one): <code>inference</code> gives an empty list, <code>scores</code> an empty map and <code>predict</code> fails with "the model answered nothing", and the console says the text was empty.</p>
        <p><code>initModelOptimized("name")</code> opens the same model on ExecuTorch: an ONNX model is converted once (ONNX, then <code>.pt2</code>, then <code>.pte</code> + <code>.ptd</code>) and kept in <code>AMP/models/ptdPte/{'<'}name{'>'}</code>, and one that can't be converted opens on ONNX Runtime with the reason said. A text model is exported from the Hugging Face weights it was built from, <code>initModelOptimized("qwen3-0.6b")</code> or <code>initModelOptimized("name", from = "owner/repo")</code>; Qwen2.5, Qwen3, SmolLM2, TinyLlama, OLMo-2 and Pythia are supported (<a href="tcVersions.html#executorch-text">Text generation models on ExecuTorch</a>). <code>convertModel("name", convert.PTE)</code> converts by hand, also to <code>pt2</code>, <code>mlpackage</code> or <code>aoti</code>.</p>
      </Section>

      <Section>
        <h2 id="gguf">GGUF: Gemma, Qwen, Llama</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val gemma = initModelOptimized(importFromHuggingFace("unsloth/gemma-3-270m-it-GGUF"))
gemma.answer("What is the capital of France?")`}</Code>
        </CodeBox>
        <p>It answers <code>The capital of France is Paris.</code></p>
        <ul>
          <li>Converted once: <code>.gguf</code>, then <code>.pt2</code>, then <code>.pte</code>, kept in <code>AMP/models/ptdPte</code> and checked against the GGUF's own weights.</li>
          <li>The import takes the 8-bit file; a <code>.gguf</code> on disk opens with <code>initModelOptimized(File("gemma.gguf"))</code>.</li>
          <li><code>convertModel("name", convert.PT2)</code> or <code>PTE</code> writes the file only. <a href="libraryConversions.html#conversions-gguf">CoreML and <code>AOTI</code></a> (compiled by AOTInductor) take a small one too.</li>
          <li>It needs the converter once: <code>AmieConversion/setupEnvs.sh llm2pte</code>.</li>
          <li>Up to 8B parameters on a computer with 16 GB; an 8B needs 48 GB of free disk while it converts. <a href="validModels.html#gguf-support">Which run</a></li>
          <li>Granite Docling and SmolVLM read pictures: <code>docling.answer("page.png")</code>. <a href="validModels.html#pictures-support">Text from pictures</a></li>
        </ul>
      </Section>

      <Section>
        <h2 id="vectors">Questions, vectors and masks</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val qa = initModel(importFromHuggingFace("onnx-community/tinyroberta-squad2-ONNX"))
qa.answer("Where does Anna live?", about = "Anna lives in Berlin with her two dogs.")

val m = initModel(importFromHuggingFace("sentence-transformers/all-MiniLM-L6-v2"))
val vectors = mutableListOf<FloatArray>()
listOf("a cat", "a kitten").forEach { m.answer(it) { v -> vectors += v } }

val fill = initModel(importFromHuggingFace("Xenova/distilroberta-base"))
fill.answer("Paris is the <mask> of France.")`}</Code>
        </CodeBox>
        <p>The first model answers <code>Berlin:0.99</code>, the last <code>capital:0.87</code>.</p>
        <ul>
          <li>An answer is the text's own words. A long text is read in parts; a low score means the text doesn't seem to say, and the console says so.</li>
          <li><code>predict</code> and a served model take one text: the question, then the text on the next line or after the question mark.</li>
          <li>A reranker scores two texts: <code>answer(query, about = passage)</code>.</li>
          <li>The vector is pooled as the repo's <code>1_Pooling/config.json</code> says, the mean of its words without one.</li>
          <li>No <code>tokenizer.json</code>: the model still opens, and <code>answer(text, tokens = {'{'} t -{'>'} ids {'}'})</code> gives the ids.</li>
          <li><code>[MASK]</code>, <code>{'<'}mask{'>'}</code> or <code>___</code> is read as the model's own mask. Without one, the next word is guessed; an unsure model asks for its mask by name.</li>
          <li>Any other text longer than the model takes is cut, and the console says so.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="model-to-model">One model into another: a photo and texts</h2>
        <p>A model's numbers are an <code>OnnxTensor</code>, ONNX Runtime's tensor, and <code>floats()</code> gives them as a plain vector for the next model. <code>.use {'{'} … {'}'}</code> closes a model when its block ends, so only one is in memory at a time.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import java.io.File
import kotlin.math.sqrt

fun dot(a: FloatArray, b: FloatArray) = a.indices.sumOf { (a[it] * b[it]).toDouble() }
fun alike(a: FloatArray, b: FloatArray) = dot(a, b) / sqrt(dot(a, a) * dot(b, b))

val photo: FloatArray = initModel(importFromHuggingFace("Qdrant/clip-ViT-B-32-vision")).use { eyes ->
    eyes.see(File("cats.jpg"))!!.outputs.getValue("image_embeds").floats()
}

val best = initModel(importFromHuggingFace("Qdrant/clip-ViT-B-32-text")).use { words ->
    listOf("a photo of two cats", "a photo of a bear", "a photo of food").maxByOrNull { text ->
        var score = 0.0
        words.answer(text) { v -> score = alike(photo, v) }
        score
    }
}
log(best)`}</Code>
        </CodeBox>
        <p>The first model turns the photo into 512 numbers. The second turns each text into 512 numbers of the same kind, which are compared with the photo's. It prints <code>a photo of two cats</code>.</p>
        <p>A model that takes numbers gets the vector itself, here a classifier of your own over those 512:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`initModel(File("head.onnx")).use { head ->
    log(head.inputs)
    val out = head.run(photo)
    head.run(mapOf("vector" to photo))
    head.run(mapOf("vector" to tensorOf(photo, 1, 512)))
    log(out.getValue("scores").floats().toList())
}`}</Code>
        </CodeBox>
        <ul>
          <li><code>head.inputs</code> is <code>vector float32 [1, 512]</code></li>
          <li><code>run(photo)</code> fills its only input, in the shape it declares</li>
          <li><code>run(mapOf("vector" to photo))</code> names the input, for a model of several</li>
          <li><code>tensorOf(photo, 1, 512)</code> gives a shape of your own</li>
          <li>The scores are 0.51 and 0.49</li>
        </ul>
        <ul>
          <li>The numbers must fit: as many as the next model's <code>inputs</code> say, and made for it. Vectors of two unrelated models can't be compared.</li>
          <li>An output can go on as it is, a tensor with its shape: <code>b.run(mapOf("vector" to a.run(values).getValue("scores")))</code>.</li>
          <li>Whole numbers, such as token ids, go in as a <code>LongArray</code>. An 8-bit input takes them from 0 to 255.</li>
          <li>Two ONNX files used together every time can be one: <a href="gettingStarted-serve-a-model.html#onnx-graphs"><code>vektor onnx merge a.onnx b.onnx</code></a>.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="the-model-card">The model card</h2>
        <p>A model's guide (<code>AMP/models/intents/{'<'}name{'>'}/guide.md</code>, its <strong>Guide</strong> tab, published with it) holds a short model card between two marker lines (<code>metrics/ModelCard.kt</code>), written again after every run of the model (a build, fine-tune, calibration, validation or rollback) and when the guide is saved on the page:</p>
        <CodeBox label="XML">
          <Code lang="xml">{`<!-- vektor:model-card: written again after every run of the model; your own text goes outside these two lines -->`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <p id="model-card">What is between them:</p>
        <CodeBox label="Output">
          <Code>{`- version: v2, fine-tune of v1, 2026-10-21
- data: intents.csv, 45 rows (greeting 15, lights 15, weather 15)
- fine-tuned on: music.csv, 12 rows (music 12)
- earlier versions: v1 (build)
- last run: validation of v2, 2026-10-21, on 45 rows (sample-intents.csv): accuracy 0.933 (0.867–0.978), macro F1 0.931 (0.862–0.977)
- calibration: none; calibration error 0.041 on the last run
- mixes up: “lights” taken for “weather” 2×
- texts: kept; its logs, runs and queue show the texts it is asked and gets wrong
<!-- /vektor:model-card -->`}</Code>
        </CodeBox>
        <p>The ranges are <a href="modelsFurther.html#how-far-the-scores-hold">how far the scores hold</a>, shown when the resamples didn't all score the same; a last run whose rows repeat rows it learned from says how many (<a href="modelsFurther.html#rows-it-learned-from">rows it learned from</a>). The rows per label are the ones each version learned from, after cleaning, kept with its head when it was made (<code>dataRows</code> and <code>fineTunedRows</code> in <code>module.json</code>), so a queue that grew afterwards, an edited csv or a file that isn't on this machine doesn't change them; for a model from before they were kept the card counts the file as it is now, and names a file that isn't here without its rows. Rows a script gave without a file read <code>10 rows a script gave (music 10)</code>. The dates are UTC. The card holds no row texts, only counts and label names, so a model that keeps no texts has one too.</p>
        <p>Nothing outside the marker lines is changed: write your own text above or below them. A new guide has the card after its description; a guide from before (or written by hand) gets it at its end. What is written between the markers is replaced at the next run, and a guide whose markers don't pair up (one deleted, or a second card pasted in) is left as it is, with a line in the console. The Guide tab doesn't show the marker lines, and while the guide is being edited a run that writes the card leaves what is typed as it is; <strong>Save</strong> then writes it with the card brought up to date. Everything that writes the guide (Save, the card, a fine-tune adding its labels to the list, a rename changing the title) takes its turn, so none undoes another, and Save never holds the page up while a run writes the card.</p>
      </Section>
    </>
  );
}
