import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: console and models";
export const description = "Every call of the interpreter's API, as the block of withInterpreter and vektor.script() have it.";

/** The sections the side menu lists under the page */
export const sections = [
  ["ref-the-console", "The console"],
  ["ref-models", "Models"],
  ["ref-hugging-face", "Hugging Face"],
  ["types-api-console-and-models", "The types these calls hand you"],
];

export default function LibraryApiConsole() {
  return (
    <>
      <Section id="libraryApiConsole-top">
        <h1 id="page-api-console-and-models">API: console and models</h1>
        <span id="reference-redirect"></span>
        <p>Every call of the interpreter's API, as the block of <code>withInterpreter</code> and <code>vektor.script()</code> have it. The signatures are Kotlin's: <code>= …</code> is a default value, which Java must pass itself. <code>T</code> is what a block returns, and <code>() -{'>'} T</code> a block, a lambda in Java too. The descriptions are the interpreter's own, the ones <code>:api</code> at the prompt shows.</p>
      </Section>

      <Section id="ref-the-console">
        <h2 id="the-console">The console</h2>
        <p className="group-intro">What a program prints and reads. <code>log</code> writes a line at a level, and <code>info</code>, <code>error</code> and <code>data</code> are the same at one level each. <code>output</code> and <code>input</code> are how a template and <code>main.kts</code> pass lines to each other. <code>logInfo</code> lays out a data file. In a program these lines go to Vektor's console: <code>vektor.onLog</code> hands them to you.</p>
        <Entry id="call-log" name="log">
          <Signature>log(message: String, level: LogLevel = LogLevel.INFO)</Signature>
          <p>Prints a line in the console at the given level</p>
          <Signature>log(message: Any?, level: LogLevel = LogLevel.INFO)</Signature>
          <p>Prints any value in the console at the given level: a list or an array one element a line (log(pkg.run("x")) prints every answer), a map key: value</p>
        </Entry>
        <Entry id="call-info" name="info">
          <Signature>info(message: String)</Signature>
          <p>Prints an info line in the console</p>
          <Signature>info(message: Any?)</Signature>
          <p>Prints any value as info lines, a list one element a line</p>
        </Entry>
        <Entry id="call-error" name="error">
          <Signature>error(message: String)</Signature>
          <p>Prints an error line in the console</p>
          <Signature>error(message: Any?)</Signature>
          <p>Prints any value as error lines, a list one element a line</p>
        </Entry>
        <Entry id="call-data" name="data">
          <Signature>data(message: String)</Signature>
          <p>Prints a data line in the console</p>
          <Signature>data(message: Any?)</Signature>
          <p>Prints any value as data lines, a list one element a line</p>
        </Entry>
        <Entry id="call-output" name="output">
          <Signature>output(text: String)</Signature>
          <p>In a template: its next answer to job.receive() in main.kts; a foreground run logs the text</p>
          <Signature>output(value: Any?)</Signature>
          <p>The same for any value, as its text: a list one element a line</p>
        </Entry>
        <Entry id="call-input" name="input">
          <Signature>input(): String?</Signature>
          <p>The next line, waiting for one; null once input is closed. In main.kts a line typed in the console, or of standard input in an exported bundle; in a template the next line main.kts gave it</p>
        </Entry>
        <Entry id="call-loginfo" name="logInfo">
          <Signature>logInfo(source: DataSource?)</Signature>
          <p>Logs a data file as pandas' df.info() lays it out: logInfo(source("x.csv")), the same as log(source("x.csv"))</p>
        </Entry>
      </Section>

      <Section id="ref-models">
        <h2 id="models">Models</h2>
        <p className="group-intro">Opening a model and asking it. <code>initMod</code> is the call you will use most: it opens a model by its name, whether you built it, imported it from the Hub, or it is a package jar or a path. <code>initModOptim</code> opens the same model on ExecuTorch when it can, which is faster for text generation. <code>sessionMod</code> asks a model without holding a session of it. <code>importModel</code> opens a model file by its path, <code>convertMod</code> converts one by hand, and <code>hasModel</code> says whether a name is taken before you build.</p>
        <Entry id="call-initmod" name="initMod">
          <Signature>initMod(): InteractionModel</Signature>
          <p>Opens the default interaction model</p>
          <Signature>initMod(modelName: String): InteractionModel</Signature>
          <p>The session of the module modelBuilder exported to AMP/models/intents/{'<'}modelName{'>'}: the one already open on it, else a new one; one that lacks something it needs is refused, naming it. A new instance of a package jar when the name ends in .jar (local, else fetched from the Vektor server or the GitHub repositories of AMP/github.json; "github:owner/repo/x.jar[@ref]" takes it from that repository). A fetched jar is kept only when it has a package class. A model: .predict(text) is the label, .scores(text) every label with its score, .run(text) the raw label:score lines. A package: .run(text) is every answer of its run(text), .answer(text) the first, null when none. After those, a model of AMP/models/{'<'}type{'>'}/{'<'}name{'>'} (a Hugging Face repo or a folder copied in) or a model by its path ("/path/model.pt"), as importModel opens it: ONNX, TorchScript or a TensorFlow SavedModel, text in with its tokenizer.json, labels from its config.json, a question answered from a text through .answer(question, about = text), an embedding model's vector through .answer(text) {'{'} v -{'>'} … {'}'}, and .answer(text, tokens = {'{'} t -{'>'} ids {'}'}) for a model without a tokenizer.json, tensors through .inputs, .outputs and .run(floatArrayOf(…)). A folder of several formats opens its ONNX, else the format its source.json names, else the first that runs here. What convertMod wrote that is no .pte runs too: an .mlpackage on CoreML (macOS), an AOTInductor .pt2 on libtorch</p>
        </Entry>
        <Entry id="call-initmodoptim" name="initModOptim">
          <Signature>initModOptim(modelName: String, inputShape: LongArray? = null, backend: String = "xnnpack", dtype: String = "float32", sequenceLength: Int = 128, from: String? = null): InteractionModel</Signature>
          <p>The model on ExecuTorch when it can be (an ONNX model that computes in 8-bit integers stays on ONNX Runtime, which runs it many times faster): AmieConversion digests it (ONNX IR and opset, inputs, outputs, operators), its rules plan the route, and it is converted (ONNX -{'>'} .pt2 -{'>'} .pte + .ptd, a .pt2 -{'>'} .pte + .ptd, a .pte as it is; kept in AMP/models/ptdPte/{'<'}name{'>'} and converted again only when its source really changed) or, for ONNX they rule out, opened on ONNX Runtime as initMod does, saying why. The first open checks it against its source and as initMod checks hers. It answers as initMod's models do, text in with its tokenizer; its shapes are fixed by the conversion (inputShape for the first input, else batch 1 and sequenceLength tokens). For a GGUF sequenceLength is how many tokens its program keeps, the answer included: 4,096 when you give none, or fewer when the model or the memory asks for it. backend "xnnpack" or "portable", dtype "float32", "float16" or "bfloat16"</p>
        </Entry>
        <Entry id="call-convertmod" name="convertMod">
          <Signature>convertMod(what: String, to: String, output: String? = null, inputShape: LongArray? = null, backend: String = "xnnpack", dtype: String = "float32", sequenceLength: Int = 128): ConvertedModel</Signature>
          <p>A model converted by hand with AmieConversion to "pt2" (ExportedProgram), "pte" (ExecuTorch + .ptd), "mlpackage" (CoreML) or "aoti" (AOTInductor), written to output (a file or folder) or kept in AMP/models/{'<'}type{'>'}/{'<'}name{'>'} (converted again only when its source really changed, every change in AMP/models/changes.log), and checked: .path, .files</p>
        </Entry>
        <Entry id="call-hasmodel" name="hasModel">
          <Signature>hasModel(modelName: String): Boolean</Signature>
          <p>Whether AMP has a model of that name, built or a text model: if (!hasModel("x")) modelBuilder("x", data)</p>
        </Entry>
        <Entry id="call-sessionmod" name="sessionMod">
          <Signature>sessionMod(modelName: String): SessionMod</Signature>
          <p>A model to ask and nothing more: a snapshot of the head it has now. .predict(text), .scores(text), .run(text), .answer(text), .predictions(text), .version, .labels. It trains nothing, changes nothing, needs no session of the model and stays on its head when the model is trained again; it goes when the run ends, or with .close(). val m by sessionMod("name") works too</p>
          <Signature>sessionMod(modelName: String, block: SessionMod.() -{'>'} T): T</Signature>
          <p>The same for one block, the model's functions at hand: sessionMod("name") {'{'} predict("text") {'}'}. It goes when the block ends; returns the block's value</p>
        </Entry>
        <Entry id="call-importmodel" name="importModel">
          <Signature>importModel(path: Path): InteractionModel?</Signature>
          <p>Any model by its path with initMod's interface: an .onnx file, a TorchScript file (.pt, .pth, .torchscript), a TensorFlow SavedModel folder, or a folder holding one such as a Hugging Face repo. Text in when a tokenizer.json is next to it, labels from its config.json, tensors through .inputs, .outputs, .run(floatArrayOf(…)), .run(longArrayOf(…)) and .run(mapOf("name" to values)). PyTorch's and TensorFlow's natives are downloaded on first use. TFLite, frozen graphs and weights alone are refused with what would work: an error line and null</p>
          <Signature>importModel(path: String): InteractionModel?</Signature>
          <p>Any model by its path with initMod's interface: ONNX, TorchScript, a TensorFlow SavedModel or a folder holding one; an error line and null when it can't be opened</p>
        </Entry>
        <Entry id="call-importmodelonnx" name="importModelOnnx">
          <Signature>importModelOnnx(it: Path): InteractionModel?</Signature>
          <p>A fixed ONNX model with initMod's interface; its session is managed by sessions</p>
          <Signature>importModelOnnx(path: String): InteractionModel?</Signature>
          <p>A fixed ONNX model with initMod's interface, by file path</p>
        </Entry>
        <Entry id="call-initamie" name="initAmie">
          <Signature>initAmie(text: String): List{'<'}String{'>'}</Signature>
          <p>Named entities with the bundled BERT NER model: one tag per token (O, B-PER, I-ORG…), printed and returned; a one-off call, initMod() keeps the model open</p>
        </Entry>
        <Entry id="call-forwardcontext" name="forwardContext">
          <Signature>forwardContext(text: String, tokens: (LongArray) -{'>'} Unit = {'{'}{'}'}): Array{'<'}Array{'<'}FloatArray{'>'}{'>'}?</Signature>
          <p>Runs text through the context model; tokens receives the input ids, returns last_hidden_state</p>
        </Entry>
      </Section>

      <Section id="ref-hugging-face">
        <h2 id="hugging-face">Hugging Face</h2>
        <p className="group-intro">Getting models from the Hub. <code>huggingFace.search</code> finds the repos that <code>initMod</code> can open; <code>huggingFace("owner/repo")</code> downloads one into the AMP folder once and returns the name to open it by. A gated or private repo needs <a href="hfToken.html">HF_TOKEN</a>.</p>
        <Entry id="call-huggingface" name="huggingFace">
          <Signature>huggingFace(repo: String, name: String = ""): String</Signature>
          <p>A model of the Hugging Face Hub as AMP/models/{'<'}type{'>'}/{'<'}name{'>'}, by its repo id (owner/name) or huggingface.co address; returns the name, so initMod(huggingFace("owner/repo")) opens it. The first call downloads the file the Models page would pick (a plain model.onnx when there is one) with its config and tokenizer files; later calls find the folder and ask nothing. name is the folder's name, blank for the repo's last part; a private or gated repo needs HF_TOKEN in the app's environment</p>
          <Signature>huggingFace: HuggingFaceScript</Signature>
          <p>The Hugging Face Hub searched for models initMod opens: huggingFace.search("bert", format = "onnx") the repo ids, the most downloaded first, each printed with its task, downloads and formats; format is onnx, torchscript, tensorflow, tflite or all (the default), limit how many (20), task a Hugging Face task such as text-to-speech or text-classification (or a word for it: tts, ner, embeddings) or any (the default). An id goes on to huggingFace("…")</p>
        </Entry>
      </Section>

      <Section id="types-api-console-and-models">
        <h2 id="the-types-these-calls-hand-you">The types these calls hand you</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-loglevel">LogLevel <span className="type-kind">enum</span></h3>
        <p>The level of a line you write with <code>log(message, level)</code>.</p>
        <p>Its values: <code>INFO</code>, <code>ERROR</code>, <code>DATA</code>, <code>INTERNAL</code>.</p>
        <Entry name="INFO">
          <p>An ordinary line.</p>
        </Entry>
        <Entry name="ERROR">
          <p>An error line.</p>
        </Entry>
        <Entry name="DATA">
          <p>A line of data, such as a table.</p>
        </Entry>
        <Entry name="INTERNAL">
          <p>Vektor's own lines, shown with -v.</p>
        </Entry>
        <h3 id="type-sessionmod">SessionMod <span className="type-kind">class</span></h3>
        <p>A read-only snapshot of a model you trained, as <code>sessionMod("name")</code> gives it: it answers like the model but cannot train or change it, and keeps answering from the same version while the model is fine-tuned. Close it, or hold it with <code>val m by sessionMod("name")</code> in Kotlin and it closes when the run ends.</p>
        <Field><code>val name: String</code> The model's name.</Field>
        <Field><code>val version: Int</code> The number of the head it answers with, which stays what it was when it was taken</Field>
        <Field><code>val labels: List{'<'}String{'>'}</code> The labels it answers with, in its head's order.</Field>
        <Entry name="getValue">
          <Signature>fun getValue(thisRef: Any?, property: KProperty{'<'}*{'>'}): SessionMod</Signature>
          <p>What lets val m by sessionMod("name") hold it as a Kotlin delegate.</p>
        </Entry>
        <h3 id="type-convertedmodel">ConvertedModel <span className="type-kind">data class</span></h3>
        <p>What <code>convertMod</code> wrote: the converted model's file, every file that belongs with it and how it was checked against the original. Open the result with <code>initMod(converted.path)</code>.</p>
        <Field><code>val file: File</code> The model file written.</Field>
        <Field><code>val format: ModelFile</code> Its format.</Field>
        <Field><code>val files: List{'<'}File{'>'}</code> Every file of it: a .pte and its .ptd, say.</Field>
        <Field><code>val checks: List{'<'}String{'>'}</code> How it was checked against the original.</Field>
        <Field><code>val path: String</code> The model file's path.</Field>
        <h3 id="type-modelfile">ModelFile <span className="type-kind">enum</span></h3>
        <p>The model file formats <code>convertMod</code> converts between, and which runtime opens each.</p>
        <p>Its values: <code>ONNX</code>, <code>PROGRAM</code>, <code>PTE</code>, <code>COREML</code>, <code>AOTI</code>.</p>
        <Field><code>val word: String</code> As convertMod's <code>to</code> and the messages name it</Field>
        <Field><code>val extension: String</code> The extension of the file written</Field>
        <Field><code>val aliases: Set{'<'}String{'>'}</code> What else convertMod's <code>to</code> takes for it</Field>
        <Field><code>val label: String</code> Its name in messages, such as "an ExportedProgram (.pt2)".</Field>
        <Field><code>val kind: ModelKind</code> The kind modelrt knows it as</Field>
        <Field><code>val target: Target?</code> The target modelrt's plan has for it; null for ONNX, which nothing converts to</Field>
        <Field><code>val opens: Boolean</code> Whether initModOptim takes a model given as this file: converted to a .pte on the way, or a .pte as it is</Field>
        <Field><code>val runsOnInitMod: Boolean</code> Whether initMod runs this file as it is: the converted formats that are no .pte</Field>
        <h3 id="type-huggingfacescript">HuggingFaceScript <span className="type-kind">class</span></h3>
        <p><code>huggingFace</code> in a run, for searching the Hub: <code>huggingFace.search("bert")</code> lists models you could import, and <code>format = "supported"</code> only the ones Vektor can open. Importing is <code>huggingFace("owner/repo", "name")</code>.</p>
        <Entry name="search">
          <Signature>fun search(text: String = "", format: String = "all", limit: Int = 20, task: String = "any", size: String? = null): List{'<'}String{'>'}</Signature>
          <p>The repo ids of up to <code>limit</code> models matching <code>text</code>, the most downloaded first, in <code>format</code>: all, the default, for every type of model; supported for only those initMod runs; or one format, onnx, torchscript, tensorflow, tflite, or gguf, which initModOptim runs, or safetensors, pytorch-weights, keras, which nothing runs yet and of <code>task</code> (the Hub's pipeline tag, such as text-to-speech or text-classification, a word for it such as tts or ner, or any, the default); each found one is printed with its task, downloads and formats. Blank <code>text</code> lists the most downloaded of the format and task. Pass an id to huggingFace("…") to bring it in</p>
        </Entry>
      </Section>
    </>
  );
}
