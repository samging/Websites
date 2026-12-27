import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Models and metrics";

/** The sections the side menu lists under the page */
export const sections = [
  ["using-a-model-from-a-script", "Using a model from a script"],
  ["vectors", "Questions, vectors and masks"],
  ["the-model-card", "The model card"],
  ["model-card", "Model card"],
];

export default function ModelsFurtherUsingAModel() {
  return (
    <>
      <Section>
        <h1 id="models-and-metrics-2">Models and metrics</h1>
      </Section>

      <Section>
        <h2 id="using-a-model-from-a-script">Using a model from a script</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initMod("intents")
log(m.predict("turn the lights on"))             // "lights"
log(m.inference("turn the lights on").first())   // "lights:0.97"
m.close()`}</Code>
        </CodeBox>
        <p><code>initMod()</code> with no name opens the bundled NER model; <code>importModelOnnx("path.onnx")</code> opens any ONNX model behind the same <code>inference / getStatus / close</code> interface. Models made elsewhere open the same way: <code>initMod("{'<'}name{'>'}")</code> for a folder of <code>AMP/models/imported</code> (a Hugging Face repo), <code>importModel("path")</code> or <code>initMod("path")</code> for a file or folder: ONNX, TorchScript on PyTorch, or a TensorFlow SavedModel, with text in through its <code>tokenizer.json</code>, labels from its <code>config.json</code> and a tensor API (<code>.inputs</code>, <code>.outputs</code>, <code>.run(floatArrayOf(…))</code>). TFLite and weights alone (safetensors, <code>pytorch_model.bin</code>, gguf, h5) are refused with the way to ONNX. See <a href="libraryApiConsole.html#call-importmodel">Models from outside</a>. Every <code>initMod("name")</code> is a session the Models page lists and can terminate; what it was asked and answered is logged per session (behind <strong>Log</strong> on the page and in <code>AMP/models/intents/{'<'}name{'>'}/sessions.log</code>). ORT sessions are also printed with <code>sessions.print()</code>. A blank text has no answer (a listener answers <code>400</code> for one): <code>inference</code> gives an empty list, <code>scores</code> an empty map and <code>predict</code> fails with "the model answered nothing", and the console says the text was empty.</p>
        <p><code>initModOptim("name")</code> opens the same model on ExecuTorch: an ONNX model is converted once (ONNX, then <code>.pt2</code>, then <code>.pte</code> + <code>.ptd</code>) and kept in <code>AMP/models/ptdPte/{'<'}name{'>'}</code>, and one that can't be converted opens on ONNX Runtime with the reason said. A text model is exported from the Hugging Face weights it was built from, <code>initModOptim("qwen3-0.6b")</code> or <code>initModOptim("name", from = "owner/repo")</code>; Qwen2.5, Qwen3, SmolLM2, TinyLlama, OLMo-2 and Pythia are supported (<a href="tcVersions.html#executorch-text">Text generation models on ExecuTorch</a>). <code>convertMod("name", "pte")</code> converts by hand, also to <code>pt2</code>, <code>mlpackage</code> or <code>aoti</code>.</p>
      </Section>

      <Section>
        <h2 id="vectors">Questions, vectors and masks</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val qa = initMod(huggingFace("onnx-community/tinyroberta-squad2-ONNX"))
qa.answer("Where does Anna live?", about = "Anna lives in Berlin with her two dogs.")    // "Berlin:0.99"

val m = initMod(huggingFace("sentence-transformers/all-MiniLM-L6-v2"))
val vectors = mutableListOf<FloatArray>()
listOf("a cat", "a kitten").forEach { m.answer(it) { v -> vectors += v } }

val fill = initMod(huggingFace("Xenova/distilroberta-base"))
fill.answer("Paris is the <mask> of France.")    // "capital:0.87"`}</Code>
        </CodeBox>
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
        <h2 id="the-model-card">The model card</h2>
        <p>A model's guide (<code>AMP/models/intents/{'<'}name{'>'}/guide.md</code>, its <strong>Guide</strong> tab, published with it) holds a short model card between two marker lines (<code>metrics/ModelCard.kt</code>), written again after every run of the model (a build, fine-tune, calibration, validation or rollback) and when the guide is saved on the page:</p>
        <CodeBox label="XML">
          <Code lang="xml">{`<!-- amie:model-card: written again after every run of the model; your own text goes outside these two lines -->`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="model-card">Model card</h2>
        <CodeBox label="Output">
          <Code>{`- version: v2, fine-tune of v1, 2026-10-21
- data: intents.csv, 45 rows (greeting 15, lights 15, weather 15)
- fine-tuned on: music.csv, 12 rows (music 12)
- earlier versions: v1 (build)
- last run: validation of v2, 2026-10-21, on 45 rows (sample-intents.csv): accuracy 0.933 (0.867–0.978), macro F1 0.931 (0.862–0.977)
- calibration: none; calibration error 0.041 on the last run
- mixes up: “lights” taken for “weather” 2×
- texts: kept; its logs, runs and queue show the texts it is asked and gets wrong
<!-- /amie:model-card -->`}</Code>
        </CodeBox>
        <p>The ranges are <a href="modelsFurther.html#how-far-the-scores-hold">how far the scores hold</a>, shown when the resamples didn't all score the same; a last run whose rows repeat rows it learned from says how many (<a href="modelsFurther.html#rows-it-learned-from">rows it learned from</a>). The rows per label are the ones each version learned from, after cleaning, kept with its head when it was made (<code>dataRows</code> and <code>fineTunedRows</code> in <code>module.json</code>), so a queue that grew afterwards, an edited csv or a file that isn't on this machine doesn't change them; for a model from before they were kept the card counts the file as it is now, and names a file that isn't here without its rows. Rows a script gave without a file read <code>10 rows a script gave (music 10)</code>. The dates are UTC. The card holds no row texts, only counts and label names, so a model that keeps no texts has one too.</p>
        <p>Nothing outside the marker lines is changed: write your own text above or below them. A new guide has the card after its description; a guide from before (or written by hand) gets it at its end. What is written between the markers is replaced at the next run, and a guide whose markers don't pair up (one deleted, or a second card pasted in) is left as it is, with a line in the console. The Guide tab doesn't show the marker lines, and while the guide is being edited a run that writes the card leaves what is typed as it is; <strong>Save</strong> then writes it with the card brought up to date. Everything that writes the guide (Save, the card, a fine-tune adding its labels to the list, a rename changing the title) takes its turn, so none undoes another, and Save never holds the page up while a run writes the card.</p>
      </Section>
    </>
  );
}
