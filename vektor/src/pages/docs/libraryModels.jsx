import { Code, CodeBox, Entry, Field, Label, Section, Signature, When } from "../../components/index.js";

export const title = "Asking a model";
export const description = "Import a model from Hugging Face, then ask it for labels, text, tensors or answers in the background";

/** The sections the side menu lists under the page */
export const sections = [
  ["import-redirect", "Import one"],
  ["ask-redirect", "Ask it"],
  ["chat-redirect", "Text generation"],
  ["tensors-redirect", "Tensors"],
  ["background-redirect", "In the background"],
  ["types-asking-a-model", "Types"],
];

export default function LibraryModels() {
  return (
    <>
      <Section id="libraryModels-top">
        <h1 id="page-asking-a-model">Asking a model</h1>
      </Section>

      <Section id="import-redirect">
        <h2 id="import-from-hugging-face">Import one from Hugging Face</h2>
        <p>A model is downloaded once, into <code>AMP/models</code>, and opened from there by its name, offline. <a href="validModels.html">Valid models</a> lists those that were tested. All three ways give the same folder:</p>
        <h3 id="from-the-command-line">From the command line</h3>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5, 7, 8, 9, 10, 12]}>{`vektor hf search sentiment --format onnx --limit 3
lxyuan/distilbert-base-multilingual-cased-sentiments-student  Text classification  829739 downloads  317 likes  ONNX, …
oliverguhr/german-sentiment-bert                              Text classification  227522 downloads  76 likes   ONNX, …
Xenova/twitter-roberta-base-sentiment-latest                  Text classification  20446 downloads   0 likes    ONNX

vektor hf info Xenova/distilbert-base-uncased-finetuned-sst-2-english
  …
  ONNX: onnx/model_quantized.onnx (64.5 MB)  <- what import takes
  labels: NEGATIVE, POSITIVE

vektor hf import Xenova/distilbert-base-uncased-finetuned-sst-2-english --model-name sst2
importFromHuggingFace: Xenova/distilbert-base-uncased-finetuned-sst-2-english is in AMP/models/onnx/sst2; initModel("sst2") opens it`}</Code>
        </CodeBox>
        <p><code>hf info</code> shows which file <code>import</code> takes; <code>--take {'<'}number or file{'>'}</code> takes another. <code>vektor --amp {'<'}folder{'>'} hf …</code> imports into another AMP folder.</p>
        <h3 id="from-the-program">From the program</h3>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.importFromHuggingFace

val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.importFromHuggingFace;

String name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");`}</Code>
          </When>
        </CodeBox>
        <p>It downloads on the first run and returns at once on the later ones, when the folder is there. It returns the name to open the model by.</p>
        <h3 id="from-a-file">Several, from a JSON file</h3>
        <CodeBox label="models.json">
          <Code lang="json">{`{"models": [
    {"repo": "Xenova/distilbert-base-uncased-finetuned-sst-2-english", "name": "sst2"},
    {"repo": "https://huggingface.co/Xenova/all-MiniLM-L6-v2/blob/main/onnx/model.onnx", "name": "minilm"},
    "Xenova/bert-base-NER"
]}`}</Code>
        </CodeBox>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.importFromHuggingFace

val names = importFromHuggingFace(File("models.json"))`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.importFromHuggingFace;

List<String> names = importFromHuggingFace(new File("models.json"));`}</Code>
          </When>
        </CodeBox>
        <p><code>repo</code> is a repo, or the address of one file in it. <code>name</code> is what you open the model by; without it, the repo's own name. The names come back in the file's order, and the models that are there already are not downloaded again. If some can't be had, the rest still come in, and the exception names the missing ones.</p>
        <h3 id="from-a-script-or-a-run-block">From a script, or a <code>run</code> block</h3>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel(importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2"))`}</Code>
        </CodeBox>
        <p>A gated repo, one whose terms you accept on its page as Llama's, or a private one, answers that it needs a token. Then <a href="hfToken.html">set HF_TOKEN</a>.</p>
      </Section>

      <Section id="ask-redirect">
        <h2 id="asking-a-model">Ask it</h2>
        <p><code>initModel("sst2")</code> gives an <code>InteractionModel</code>. The answers below are those of the sentiment classifier of the <a href="firstRun.html">first program</a>. These calls are on every model:</p>
        <Entry name="predict(text)">
          <p>The best label</p>
          <p><Label>Here:</Label> <code>POSITIVE</code></p>
        </Entry>
        <Entry name="scores(text)">
          <p>Each label with its score, a <code>Map{'<'}String, Float{'>'}</code></p>
          <p><Label>Here:</Label> <code>{'{'}NEGATIVE=0.9996912, POSITIVE=3.088138E-4{'}'}</code></p>
        </Entry>
        <Entry name="predictions(text)">
          <p>The labels as <code>Prediction</code>s (<code>getLabel()</code>, <code>getScore()</code>), best first</p>
          <p><Label>Here:</Label> <code>[POSITIVE:0.99988216, NEGATIVE:1.17812764E-4]</code></p>
        </Entry>
        <Entry name="answer(text)">
          <p>The first raw answer, or <code>null</code></p>
          <p><Label>Here:</Label> <code>POSITIVE:0.99988216</code></p>
        </Entry>
        <Entry name="answer(question, about = text)">
          <p>A question answering model gives the words of the text that answer it, <code>Berlin:0.98</code>; a reranker scores the two together. <a href="modelsFurther-using-a-model.html#vectors">Questions, vectors and masks</a></p>
        </Entry>
        <Entry name="answer(text, embed = { v -> … })">
          <p>An embedding model hands the text's vector to <code>embed</code>. <a href="modelsFurther-using-a-model.html#vectors">Questions, vectors and masks</a></p>
        </Entry>
        <Entry name="run(text)">
          <p>Every raw answer, a <code>List{'<'}String{'>'}</code></p>
        </Entry>
        <Entry name={<>inference("cat.jpg")</>}>
          <p>A model with one image input takes the path of a photo (jpg, png, gif or bmp) and answers <code>label:probability</code> lines, the most likely first. A model that is no classifier describes its outputs, and <code>run</code> with tensors gives the numbers. <a href="validModels.html#image-models">100 image models</a> are tested</p>
        </Entry>
        <Entry name={<><code>getAbilities()</code>, <code>can(what)</code></>}>
          <p>What it does: <code>run</code>, plus <code>chat</code> and <code>generate</code> for a text-generation model, <code>fill</code> for one that fills a masked word</p>
          <p><Label>Here:</Label> <code>can("generate")</code> is <code>false</code></p>
        </Entry>
        <Entry name={<><code>getInputs()</code>, <code>getOutputs()</code></>}>
          <p>Its tensors as <code>TensorSpec</code>s: name, type, shape, -1 for a size it leaves open</p>
          <p><Label>Here:</Label> <code>[input_ids int64 [-1, -1], attention_mask int64 [-1, -1]]</code></p>
        </Entry>
        <Entry name="close()">
          <p>Frees its native session; <code>try</code>-with-resources calls it</p>
        </Entry>
        <p>An encoder and decoder pair (Whisper, T5, Marian, NLLB) also has <code>getEncoder()</code>, <code>getDecoder()</code>, <code>encode(text)</code> or <code>encode(file)</code>, <code>startTokens</code> and <code>decoderFeeds</code>, to write a decoding loop of your own. A model with a tokenizer has <code>tokens(text)</code> and <code>text(ids)</code>. The scripting pages describe these: <a href="furtherApi.html">Further API</a>.</p>
      </Section>

      <Section id="chat-redirect">
        <h2 id="text-generation">Text generation</h2>
        <p>A text-generation model has <code>getAbilities()</code> of <code>[run, chat, generate]</code>. That covers an ONNX Runtime GenAI build, a decoder-only ONNX export such as onnx-community's Qwen, Gemma 3, SmolLM2, Llama 3.2 and Phi-3.5, and an LLM on ExecuTorch through <code>openOptim</code>. <code>run</code> takes either a plain text or a chat as JSON:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.importFromHuggingFace
import vektor.initModel

val smol = importFromHuggingFace("onnx-community/SmolLM2-135M-Instruct-ONNX-MHA", "smol")
initModel(smol).use { m ->
    println(m.run("""{"messages":[{"role":"user","content":"Name three colors."}],"temperature":0,"max_tokens":20}"""))
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;

String smol = importFromHuggingFace("onnx-community/SmolLM2-135M-Instruct-ONNX-MHA", "smol");
try (InteractionModel m = initModel(smol)) {
    System.out.println(m.run("{\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"Name three colors.\\"}],"
            + "\\"temperature\\":0,\\"max_tokens\\":20}"));
}`}</Code>
          </When>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`[The three colors are:

- Red (blue)
- Green (yellow)
-]`}</Code>
        </CodeBox>
        <Entry name="messages">
          <p>The turns, each a <code>role</code> (<code>system</code>, <code>user</code>, <code>assistant</code>) and its <code>content</code>, put into the model's own chat template</p>
        </Entry>
        <Entry name="temperature">
          <p>0 picks the likeliest token each time, so the same question gets the same answer. Higher values vary more.</p>
          <p><Label>Default:</Label> 0.7</p>
        </Entry>
        <Entry name="max_tokens">
          <p>The most tokens it writes; it also stops at the model's end-of-turn token</p>
          <p><Label>Default:</Label> 256</p>
        </Entry>
        <p>A plain text is one user message at the defaults, so its answers vary from run to run. Asked "Name three colors.", the same 135M model once said "Five colors.". Use the JSON form with <code>"temperature":0</code> when the answer has to be repeatable. The answer above stops mid-list because it reached <code>max_tokens</code>.</p>
      </Section>

      <Section id="tensors-redirect">
        <h2 id="tensors">Tensors</h2>
        <p><code>run(Map{'<'}String, Object{'>'} feeds)</code> runs a model on tensors you give it, one per input it declares. Each value is a <code>long[]</code>, <code>float[]</code>, <code>int[]</code> or an <code>OnnxTensor</code>. A plain array takes the declared shape, with the last open size filling up and the others 1. It returns the outputs by name:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.floats
import vektor.shape

val out = m.run(mapOf(
    "input_ids" to longArrayOf(101, 1045, 2293, 2023, 3075, 102),
    "attention_mask" to longArrayOf(1, 1, 1, 1, 1, 1)))
val logits = out.getValue("logits")
println(logits.shape)
println(logits.floats().toList())`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import ai.onnxruntime.OnnxTensor;
import java.util.Arrays;
import java.util.Map;
import static vektor.Tensors.*;

Map<String, OnnxTensor> out = m.run(Map.of(
        "input_ids", new long[]{101, 1045, 2293, 2023, 3075, 102},
        "attention_mask", new long[]{1, 1, 1, 1, 1, 1}));
OnnxTensor logits = out.get("logits");
System.out.println(getShape(logits));
System.out.println(Arrays.toString(floats(logits)));`}</Code>
          </When>
        </CodeBox>
        <p>It prints <code>[1, 2]</code>, then <code>[-4.3560143, 4.690282]</code>. In a <code>main.kts</code>, which needs no imports for these, <code>log(logits)</code> prints both in one line: <code>float32 [1, 2]: -4.3560143, 4.690282</code>.</p>
        <p>A missing input or one the model doesn't have is refused, with the inputs it takes in the message. For a shape of your own, make a tensor with <code>tensorOf</code>:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.tensorOf

val ids = tensorOf(longArrayOf(101, 102))
val image = tensorOf(pixels, 1, 3, 224, 224)`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.Tensors.tensorOf;

OnnxTensor ids = tensorOf(new long[]{101, 102});
OnnxTensor image = tensorOf(pixels, 1, 3, 224, 224);`}</Code>
          </When>
        </CodeBox>
        <p>The first has the shape <code>[1, 2]</code>. The second takes an array of floats in the shape you give.</p>
        <p><strong>Vektor is not a tensor library and has no tensor type of its own.</strong> What a model takes and gives is ONNX Runtime's <a href="https://onnxruntime.ai/docs/api/java/ai/onnxruntime/OnnxTensor.html"><code>OnnxTensor</code></a>, on every runtime. A model compiled by AOTInductor computes on LibTorch's own tensors (ATen) inside, and its answers reach you as <code>OnnxTensor</code> too.</p>
        <p>Four short functions save you ONNX Runtime's buffers: <code>tensorOf</code> makes one of its tensors from an array, and <code>shape</code>, <code>floats()</code> and <code>longs()</code> read one. In Kotlin they are imported from <code>vektor</code>, in Java they are functions of <code>vektor.Tensors</code>. There is no tensor math: do it in the model, or give the array to a library made for it. A tensor you got is yours: it can be read after its model is closed, and goes into another model as it is.</p>
      </Section>

      <Section id="background-redirect">
        <h2 id="in-the-background">In the background</h2>
        <p><code>inBackground(text)</code> queues a question and returns a <code>ModelJob</code> at once:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`val job = m.inBackground("what a waste of time")
val answers = job.await()`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import org.example.project.components.terminal.window.controller.modules.ModelJob;

ModelJob job = m.inBackground("what a waste of time");
List<String> answers = job.await();`}</Code>
          </When>
        </CodeBox>
        <p>Your code goes on between the two lines. <code>answers</code> is <code>[NEGATIVE:0.9998086, POSITIVE:1.9138677E-4]</code>.</p>
        <Entry name="await()">
          <p>Waits for the end and returns the raw answers; throws if the job failed or was cancelled</p>
        </Entry>
        <Entry name="await(long timeoutMillis)">
          <p>The same, or <code>null</code> if it hasn't ended in time</p>
        </Entry>
        <Entry name="getDone()">
          <p>Whether it has ended, however it ended</p>
        </Entry>
        <Entry name="cancel()">
          <p>Takes it out of the queue, or stops it where it is; it never waits</p>
        </Entry>
        <p>Close the model only after its jobs have ended: closing it ends the jobs still on it.</p>
      </Section>

      <Section id="types-asking-a-model">
        <h2 id="types">Types</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-modelanswers">ModelAnswers <span className="type-kind">interface</span></h3>
        <p>The asking half of a model: everything you can ask it, nothing that closes or changes it. Every <code>InteractionModel</code> has these calls, and a <code>SessionMod</code> has only these.</p>
        <Field><code>val abilities: Set{'<'}String{'>'}</code> What it can be asked to do, in the words <code>can</code> takes; anything can at least run</Field>
        <Entry name="inference">
          <Signature>fun inference(text: String): List{'<'}String{'>'}</Signature>
          <p>Asks the model with the text and returns its raw answer lines: label:score lines for a classifier, the generated text for a text model.</p>
        </Entry>
        <Entry name="getStatus">
          <Signature>fun getStatus(): Any</Signature>
          <p>What the model says about itself: its manifest or its sessions' metadata, for printing.</p>
        </Entry>
        <Entry name="can">
          <Signature>fun can(what: String): Boolean</Signature>
          <p>Whether it can do <code>what</code>, to look before calling: chat and generate for a text model, fill for one that fills a masked word, classify and fineTune for a built model, tag for the NER model, hear and speak for the speech models, run for all. Any case will do</p>
        </Entry>
        <Entry name="run">
          <Signature>fun run(text: String): List{'<'}String{'>'}</Signature>
          <p>Calls it with <code>text</code> and returns every raw answer as it came: what a package's run(text) returned, a model's lines</p>
        </Entry>
        <Entry name="answer">
          <Signature>fun answer(text: String): String?</Signature>
          <p>The first raw answer to <code>text</code> as it came, scores and all; null when there was none</p>
        </Entry>
        <Entry name="answer">
          <Signature>fun answer(text: String, about: String? = null, tokens: ((String) -{'>'} LongArray)? = null, embed: ((FloatArray) -{'>'} Unit)? = null): String?</Signature>
          <p><code>about</code> is the text a question is about, or the passage a reranker scores; <code>tokens</code> gives the ids of a text to a model without a <code>tokenizer.json</code>; <code>embed</code> is given the text's vector. Each is used only when it is needed</p>
        </Entry>
        <Entry name="inference">
          <Signature>fun inference(text: String, ask: Ask): List{'<'}String{'>'}</Signature>
          <p><code>inference</code> asked for a reason; a model that logs its answers logs only what was asked for</p>
        </Entry>
        <Entry name="predictions">
          <Signature>fun predictions(text: String): List{'<'}Prediction{'>'}</Signature>
          <p>The answers of <code>inference</code> parsed: a classifier's <code>label:score</code> lines become label and score, best first</p>
        </Entry>
        <Entry name="predict">
          <Signature>fun predict(text: String): String</Signature>
          <p>The predicted label: the best answer of <code>inference</code> without its score (the argmax of a classifier)</p>
        </Entry>
        <Entry name="scores">
          <Signature>fun scores(text: String): Map{'<'}String, Float{'>'}</Signature>
          <p>Every label with its score, best first; answers that carry no score are left out</p>
        </Entry>
        <Entry name="inBackground">
          <Signature>fun inBackground(text: String): ModelJob</Signature>
          <p>Asks for <code>run</code> of <code>text</code> on a thread of its own and returns at once: <code>job.await()</code> is its answers. See <code>ModelJob</code></p>
        </Entry>
        <h3 id="type-interactionmodel">InteractionModel <span className="type-kind">interface</span></h3>
        <p>An open model. <code>initModel(name)</code> gives you one, in a run or outside one. Ask it with <code>predict</code> (one label), <code>scores</code> (every label and its score) or <code>run</code> (the raw answer), and close it when you are done; a <code>try</code>-with-resources or a Kotlin <code>use {'{'} {'}'}</code> does that for you. A model opened from a file also takes tensors: <code>inputs</code> and <code>outputs</code> say which, <code>run(values)</code> runs it on numbers.</p>
        <Field><code>val inputs: List{'<'}TensorSpec{'>'}</code> The tensors it takes: name, shape and type. Empty for a model that takes text only</Field>
        <Field><code>val outputs: List{'<'}TensorSpec{'>'}</code> The tensors it gives; a TorchScript model knows them after its first run</Field>
        <Field><code>val encoder: InteractionModel</code> The encoder of an encoder and decoder pair, a model that takes tensors; every other model refuses</Field>
        <Field><code>val decoder: InteractionModel</code> The decoder of the pair: the encoder's hidden states and the ids so far in, the next token's logits out</Field>
        <Field><code>val decoderWithPast: InteractionModel?</code> The pair's decoder that takes the past attention state back, when its export has one</Field>
        <Field><code>val startToken: Long?</code> The id a pair's decoder starts from (decoder_start_token_id of its config); null on every other model, or when the config lacks it</Field>
        <Field><code>val endToken: Long?</code> The id that ends a pair's decoding (eos_token_id of its config); null on every other model, or when the config lacks it</Field>
        <Field><code>val preprocessor: JsonObject?</code> A pair's <code>preprocessor_config.json</code>, which says how audio or an image becomes the encoder's input; null for a text pair or any other model</Field>
        <Entry name="close">
          <Signature>fun close()</Signature>
          <p>Closes the model and frees what it holds; a model opened in a try-with-resources or a use block is closed for you.</p>
        </Entry>
        <Entry name="run">
          <Signature>fun run(values: FloatArray): Map{'<'}String, OnnxTensor{'>'}</Signature>
          <p>Runs it on these floats, as its one input in the shape it declares; every output by name</p>
        </Entry>
        <Entry name="run">
          <Signature>fun run(values: LongArray): Map{'<'}String, OnnxTensor{'>'}</Signature>
          <p>The same with longs, such as token ids</p>
        </Entry>
        <Entry name="run">
          <Signature>fun run(feeds: Map{'<'}String, Any{'>'}): Map{'<'}String, OnnxTensor{'>'}</Signature>
          <p>Runs it on one value per input name: a FloatArray, LongArray, IntArray or DoubleArray in the shape the input declares, or an <code>OnnxTensor</code> with a shape of its own. Every output by name</p>
        </Entry>
        <Entry name="startTokens">
          <Signature>fun startTokens(encoded: Encoded? = null, vararg tokens: String): LongArray</Signature>
          <p>The ids the decoder starts from: <code>startToken</code> and the forced ids after it, as the config files have them. Each of <code>tokens</code> names one to put in their place, by the names the config knows: a language (<code>"de"</code>, Whisper's <code>lang_to_id</code>), a task (<code>"translate"</code>, <code>"transcribe"</code>, its <code>task_to_id</code>), <code>"timestamps"</code> or <code>"notimestamps"</code>. A language left open and not named is detected from <code>encoded</code> with one decoder step, else English. Empty without a config; refused with the names known when one is not.</p>
        </Entry>
        <Entry name="encode">
          <Signature>fun encode(text: String): Encoded</Signature>
          <p>The encoder run on <code>text</code> through the tokenizer, or, when <code>preprocessor</code> takes audio or an image, on the file <code>text</code> names</p>
        </Entry>
        <Entry name="encode">
          <Signature>fun encode(file: File): Encoded</Signature>
          <p>The encoder run on an audio file (wav, aiff) as log-mel features, or on an image file as pixels, as <code>preprocessor</code> says</p>
        </Entry>
        <Entry name="decoderFeeds">
          <Signature>fun decoderFeeds(encoded: Encoded, ids: LongArray): Map{'<'}String, Any{'>'}</Signature>
          <p>The decoder's inputs for one step: <code>ids</code> so far, the hidden states of <code>encoded</code>, and its mask when the decoder names one</p>
        </Entry>
        <Entry name="tokens">
          <Signature>fun tokens(text: String): Tokens</Signature>
          <p>The ids of <code>text</code> and their attention mask, from the tokenizer beside the model; refused without one</p>
        </Entry>
        <Entry name="text">
          <Signature>fun text(ids: LongArray): String</Signature>
          <p>The words of <code>ids</code>, from the same tokenizer</p>
        </Entry>
        <h3 id="type-prediction">Prediction <span className="type-kind">data class</span></h3>
        <p>One answer of a model: a label and its score, from <code>model.predictions(text)</code>. An answer without a score, such as a package's text, is kept whole with a null score.</p>
        <Field><code>val label: String</code> The label, or the whole answer when it has no score.</Field>
        <Field><code>val score: Float?</code> Its score, 0 to 1; null for an answer without one.</Field>
        <h3 id="type-ask">Ask <span className="type-kind">enum</span></h3>
        <p>What a model call asks for, so the model logs its answer in that shape: one label (<code>predict</code>) or every label and score (<code>scores</code>, <code>inference</code>).</p>
        <p>Its values: <code>INFERENCE</code>, <code>PREDICT</code>, <code>SCORES</code>.</p>
        <Entry name="INFERENCE">
          <p>Every answer, as inference(text).</p>
        </Entry>
        <Entry name="PREDICT">
          <p>The one label, as predict(text).</p>
        </Entry>
        <Entry name="SCORES">
          <p>Every label and its score, as scores(text).</p>
        </Entry>
        <h3 id="type-tensorspec">TensorSpec <span className="type-kind">data class</span></h3>
        <p>The description of one input or output of a model: its name, shape and element type. Read <code>model.inputs</code> to know what to feed <code>model.run(...)</code>.</p>
        <Field><code>val name: String</code> The tensor's name in the model, the key its feeds and outputs go by.</Field>
        <Field><code>val shape: List{'<'}Long{'>'}?</code> Its shape, -1 for a dimension the model leaves open (the batch, the sequence); null when the model doesn't say.</Field>
        <Field><code>val type: String?</code> Its element type as the model declares it, such as FLOAT or INT64; null when the model doesn't say.</Field>
        <h3 id="type-tensor">OnnxTensor <span className="type-kind">class of ONNX Runtime</span></h3>
        <p>Numbers with a shape: what <code>model.run(values)</code> gives back, one per output, and what it takes. It is <code>ai.onnxruntime.OnnxTensor</code> with every function ONNX Runtime gives it, not a class of Vektor. To make and read one in a line, these come from the package <code>vektor</code> (in Java from <code>vektor.Tensors</code>, the tensor as the first argument).</p>
        <Entry name="tensorOf">
          <Signature>fun tensorOf(values: FloatArray, vararg shape: Long): OnnxTensor</Signature>
          <p>A tensor of the values, copied, in the shape; without one, <code>[1, n]</code>. Also of a LongArray, an IntArray or a DoubleArray</p>
        </Entry>
        <Field><code>val OnnxTensor.shape: List{'<'}Long{'>'}</code> Its shape, outermost dimension first.</Field>
        <Entry name="floats">
          <Signature>fun OnnxTensor.floats(): FloatArray</Signature>
          <p>Its values as floats, flat, whatever their type; a text tensor has none</p>
        </Entry>
        <Entry name="longs">
          <Signature>fun OnnxTensor.longs(): LongArray</Signature>
          <p>Its values as longs, a float cut to its whole part</p>
        </Entry>
        <Entry name="close">
          <Signature>fun close()</Signature>
          <p>Frees it at once. One never closed gives its values' memory back when Java collects it, so only a loop over many large ones needs it</p>
        </Entry>
        <h3 id="type-encoded">Encoded <span className="type-kind">class</span></h3>
        <p>What the encoder of an encoder and decoder pair (Whisper, T5, a vision model) made of its input, as <code>model.encode(text or file)</code> gives it. You hand it to the decoder step by step with <code>decoderFeeds</code>.</p>
        <Field><code>val outputs: Map{'<'}String, OnnxTensor{'>'}</code> Every output of the encoder, by name.</Field>
        <Field><code>val mask: LongArray?</code> The attention mask of what went in; null for audio or an image.</Field>
        <Field><code>val hidden: OnnxTensor</code> The states a decoder takes: last_hidden_state, else the encoder's first output.</Field>
        <h3 id="type-tokens">Tokens <span className="type-kind">class</span></h3>
        <p>A text as token ids, as <code>model.tokens(text)</code> gives it from the tokenizer next to the model, ready to feed a tensor run; <code>model.text(ids)</code> turns ids back into words.</p>
        <Field><code>val ids: LongArray</code> The token ids.</Field>
        <Field><code>val mask: LongArray</code> The attention mask, 1 for every id, the same length as ids.</Field>
        <Field><code>val size: Int</code> How many tokens.</Field>
        <h3 id="type-modeljob">ModelJob <span className="type-kind">class</span></h3>
        <p>One question asked in the background, what <code>model.inBackground(text)</code> gives you: your code goes on while the model answers. <code>await()</code> gives the answers when they are there.</p>
        <Field><code>val id: Int</code> The job's number.</Field>
        <Field><code>val name: String</code> The model it asks</Field>
        <Field><code>val askedAt: Instant</code> When it was asked.</Field>
        <Field><code>val done: Boolean</code> Whether it has ended, however it did</Field>
        <Entry name="await">
          <Signature>fun await(): List{'<'}String{'>'}</Signature>
          <p>Waits for the end; every raw answer as it came. Throws when it failed or was cancelled, saying so</p>
        </Entry>
        <Entry name="await">
          <Signature>fun await(timeoutMillis: Long): List{'<'}String{'>'}?</Signature>
          <p>The same, waiting <code>timeoutMillis</code> at most; null when it hasn't ended by then</p>
        </Entry>
        <Entry name="cancel">
          <Signature>fun cancel()</Signature>
          <p>Takes it out of the queue, or stops it where it is. Never waits, and a job that ended stays as it ended</p>
        </Entry>
      </Section>
    </>
  );
}
