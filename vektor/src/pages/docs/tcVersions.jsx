import { Code, CodeBox, Section } from "../../components/index.js";
import support from "../../data/support.json";

export const title = "What's new in 1.2.0V?";

/** The sections the side menu lists under the page */
export const sections = [
  ["library-only", "The library"],
  ["larger-ggufs", "Larger GGUFs, pictures"],
  ["less-memory", "Less memory, live adapters"],
  ["image-models-adapters", "Image models, adapters"],
  ["exporting", "Exporting"],
  ["executorch-text", "ExecuTorch text models"],
  ["java-api", "Java API, model checks"],
  ["what-is-template", "What is Template"],
  ["encoders-decoders", "Encoder decoder"],
  ["moreover", "Moreover"],
  ["hugging-face-models", "Hugging face models"],
  ["handleBy-errands", "HandleBy errands"],
  ["pytorch-and-tensorflow", "PyTorch and TensorFlow"],
  ["faster-builds", "Optimized builds"],
  ["template-closures", "Template closures"],
  ["function-closures", "Function closures"],
  ["session-mod", "SessionMod"],
  ["coroutine-scope", "Coroutine Scope"],
  ["delegate template", "Delegate Template"],
  ["shell-commands", "Shell commands"],
  ["compiled-build", "Compiled build"],
  ["minimal-resources", "Minimal resource requirements"],
  ["model-troubleshoot", "Model Troubleshooting"],
];

export default function TcVersions() {
  return (
    <>
      <Section>
        <h1 id="whats-new-in-120v">What's new in 1.2.0V?</h1>
        <h3 id="library-only">The library, and only the library</h3>
        <ul>
          <li><strong>One dependency.</strong> A program takes <code>org.vektor:vektor-runtime</code> from the Maven repository in the install; <code>vektor lib repo</code> prints where it is. The build runs no command any more, so it syncs in an IDE too. See <a href="firstRun.html#project-redirect">The build file</a>.</li>
          <li><strong>What the runtime uses for itself stays out of your compile classpath,</strong> and the interpreter's own jars (its terminal, its log lines) are out of <code>vektor lib</code>. Code that used one of those libraries without declaring it has to declare it now.</li>
          <li><strong><code>withInterpreter</code>, the way in for a program.</strong> <code>import vektor.withInterpreter</code>, then <code>withInterpreter {'{'} ... {'}'}</code>. It takes the interpreter's options, all optional, so a program can pass on its own. A model alone is <code>initModel("sst2")</code>, in Java too, and the other calls are as short: <code>sessions()</code>, <code>importFromHuggingFace(repo)</code>. See <a href="withInterpreter.html">withInterpreter</a>.</li>
          <li><strong>Open without tests.</strong> <code>initModel</code> tests a model once and marks it; <code>openModel</code> opens only what is marked, and tests nothing; <code>initModelForce</code> opens with no check at all. Each has its ExecuTorch twin: <code>initModelOptimized</code>, <code>openModelOptimized</code>, <code>initModelOptimizedForce</code>. They replace <code>vektor.open</code> and <code>vektor.openOptim</code>.</li>
          <li><strong>Large models in little memory.</strong> <code>initModelBounded</code> maps a model's weights from a file: Qwen3 8B takes 0.7 GB of memory of its own in place of 5.4, at the same speed. A model of <code>modelBuilder</code> is opened so too. See <a href="libraryConversions.html#conversions-bounded">A model that is big for the machine</a>.</li>
          <li><strong>Converted models answer faster on a Mac.</strong> Gemma 3 270M in 8 bits writes about a third more tokens a second on an M5. <code>--threads N</code> counts for them too, and without it they no longer take the slow cores for fast ones. See <a href="withInterpreter.html#options">the options</a>.</li>
          <li><strong>Tensors are ONNX Runtime's.</strong> <code>run</code> takes and gives <code>OnnxTensor</code>; Vektor's own <code>Tensor</code> is gone. <code>tensorOf(values, 1, 512)</code> makes one. <code>InteractionModel</code> is in the package <code>vektor</code> now. See <a href="libraryModels.html#tensors">Tensors</a>.</li>
          <li><strong><code>convertModel</code> takes <code>convert.PTE</code>,</strong> <code>PT2</code>, <code>MLPACKAGE</code> or <code>AOTI</code> in place of a string, and makes each of them from ONNX, a <code>.pt2</code>, a TorchScript <code>.pt</code> or a GGUF. See <a href="libraryConversions.html#conversions-to">From what, to what</a>.</li>
          <li><strong>A converted text generator chats.</strong> SmolLM2, Gemma 3 and Qwen3 convert from a GGUF or an ONNX file to all four formats, and what comes out answers with <code>answer</code>, opened by its path too. <a href="validModels.html#text-formats">What each takes</a></li>
          <li><strong>Closer answers on ExecuTorch and CoreML.</strong> Both computed one form of GELU for another, and CoreML ran past what 16-bit numbers hold in a Gemma. A converted Gemma now answers as its source does.</li>
          <li><strong><code>val model by ortStatic("sentiment") {'{'} initModel("sst2") {'}'}</code>.</strong> The ort blocks are delegates, with <a href="libraryRuns.html#lazy"><code>.lazy</code></a> to open at the first use. <code>terminate("sst2")</code> closes a model by its name.</li>
          <li><strong>Every call by import.</strong> <code>import vektor.modelBuilder</code>, <code>vektor.readFile</code>, <code>vektor.template</code> and the rest, called bare; <code>script()</code> is deprecated. See <a href="withInterpreter.html#by-import">Without a block</a></li>
          <li><strong><code>import vektor.ortScopes.ortStatic</code>.</strong> The ort blocks are imported like <code>initModel</code>, in Java with <code>import static</code>, and <code>ortScopes.print()</code> lists what they keep. See <a href="libraryRuns.html#first-redirect">Runs and sessions</a></li>
          <li><strong>No <code>vektor</code> at the prompt.</strong> Type <code>session list</code> or <code>model list</code> at <code>{'>>>'}</code>; with <code>vektor</code> before it works as before.</li>
          <li><strong><code>vektor template save --name shout --path shout.kts</code>.</strong> Flags say which word is which, <code>-n</code> and <code>-p</code> for short.</li>
          <li><strong>A file is a <code>File</code>.</strong> <code>initModel(File("model.onnx"))</code>, <code>convertModel(File("head.onnx"), ...)</code>, <code>shellScript(File("run.sh"))</code>; a string is a model's name. What gave a path gives a <code>File</code>: <code>convertModel(...).file</code>, <code>teach</code>, <code>textsToLabel</code>, <code>exportJvm</code>. A script needs no import for it.</li>
          <li><strong><code>source</code> is <code>readFile</code> now:</strong> <code>readFile(File("intents.csv"))</code> reads a labeled file. An old script says so at the line.</li>
          <li><strong>Debug a merged graph.</strong> Write inputs into its record and <code>vektor group debug --on dummy-chain --paramsFrom one</code> shows what goes over each wire, for matrices too, and so does <code>debug(params = "one", groupedGraph = "dummy-chain")</code> in a program; write <code>checkRules</code> and <code>group check</code> holds the graph to them. <a href="libraryMergedGraphs.html#debug-redirect">Debug a merge</a></li>
          <li><strong>ONNX models on the GPU.</strong> <code>withInterpreter("--gpu")</code> in a program, <code>vektor --gpu</code> for a script. <a href="withInterpreter.html#gpu">When it helps</a></li>
          <li><strong>One name everywhere: Vektor.</strong> The command, the library <code>org.vektor:vektor-runtime</code>, the settings (<code>VEKTOR_AMP_DIR</code>), the package interface <code>VektorPackage</code>, the install under <code>~/.local/lib/vektor</code>, and a script's API as an object, <code>vektor.log("hi")</code>. A build has to name the new library. An AMP folder, converters and package jars from an earlier version go on being used where they are.</li>
          <li><strong>Calls in full words.</strong> <code>initMod</code>, <code>openMod</code> and <code>convertMod</code> are <code>initModel</code>, <code>openModel</code> and <code>convertModel</code> now, the ending <code>Optim</code> is <code>Optimized</code>, <code>importFromHub</code> is <code>importFromHuggingFace</code>, and one text's named entities come from <code>namedEntities</code>. An old script says the new name at the line.</li>
        </ul>
        <h3 id="larger-ggufs">Larger GGUFs, and pictures</h3>
        <ul>
          <li><strong>Up to 8B on a computer with 16 GB.</strong> Llama 3.1 8B and Qwen3 8B convert in about seven minutes and answer as llama.cpp does. Above 1.5B parameters the weights keep 4 bits, and 8 if the check asks for it. <a href="validModels.html#gguf-support">Which run, and what they need</a></li>
          <li><strong>{support.gguf.tried} GGUF files tried, {support.gguf.passed} passed.</strong> New among them: Qwen 3.5, LFM2, Granite 4, MiniCPM 4, ERNIE 4.5, EXAONE 4, OLMo, Mamba, Pythia, K2 Horizon, T5, Gemma 2, Phi 4 mini, MiniCPM5, Falcon 3 and SmolLM2 1.7B.</li>
          <li><strong>Text from pictures.</strong> Granite Docling reads a page with its tables, SmolVLM answers about a photo: <code>docling.answer("page.png")</code>. <a href="validModels.html#pictures-support">Text from pictures</a></li>
        </ul>
        <h3 id="less-memory">Less memory, and an adapter that never stops</h3>
        <ul>
          <li><strong>Conversions keep the weights on the disk.</strong> Qwen3 0.6B takes 2.7 GB at most, where it took 4.5, and its weights go to <code>.ptd</code> files of up to 1 GB, which are mapped when it runs. <a href="libraryConversions.html#conversions-memory">Memory</a></li>
          <li><strong>An adapter takes new settings while it answers.</strong> <code>vektor adapter use app --field review=text</code>, or <code>adapter serve</code> again, changes the running one; and a change no longer waits behind long answers. <a href="exampleAdapter.html">Change a model while it answers</a></li>
          <li><strong>The prompt leaves no trace.</strong> <code>:quit</code> clears the terminal, what scrolled off it too, and <code>vektor --help</code> is one list of commands and one of options.</li>
        </ul>
        <h3 id="image-models-adapters">Image models, adapters and ONNX graphs</h3>
        <ul>
          <li><strong>One URL, any model: <code>vektor adapter</code>.</strong> <code>vektor adapter serve app resnet-18</code> answers at <code>http://127.0.0.1:8770/adapters/app/predict</code>, and <code>vektor adapter use app greetings</code> puts another model behind it while the application goes on calling the same address. A text, an image, a sound or tensors are encoded as the model wants them. In a script, <code>adapter("app", "resnet-18")</code>. See <a href="servingModels.html#adapters">Adapters</a>.</li>
          <li><strong>Everything that answers, in one list: <code>vektor served</code>.</strong> The served models, the adapters and the graphs shown, in every Vektor process, each with its URL. <code>vektor served graph app</code> draws the graph of the model behind one, <code>vektor served stop app</code> stops it from any terminal. See <a href="servingModels.html#served">See everything that answers</a>.</li>
          <li><strong>ONNX graphs, shown and merged.</strong> <code>vektor onnx view</code> draws a model's graph in the browser with Netron, from this machine only. <code>vektor onnx merge a.onnx b.onnx -o both.onnx</code> makes one model of several, with a JSON record of what was merged, and puts it into Models. <code>vektor group list</code> has it beside the groups, and <code>vektor group check both</code> tests it against the models it was made of. <code>vektor model graph</code> and <code>vektor group graph</code> open one by its name. See <a href="gettingStarted-serve-a-model.html#onnx-graphs">See and merge ONNX graphs</a>.</li>
          <li><strong>GGUF: Gemma 3, Qwen, Llama.</strong> <code>initModelOptimized(importFromHuggingFace("unsloth/gemma-3-270m-it-GGUF"))</code> turns the file into <code>.pt2</code>, then <code>.pte</code>, once, and answers on ExecuTorch. 54 repos tried, 38 answer as llama.cpp does, 15 Gemmas among them. See <a href="modelsFurther-using-a-model.html#gguf">GGUF</a>.</li>
          <li><strong>Question answering.</strong> <code>qa.answer("Where does Anna live?", about = text)</code> gives the words of the text, <code>Berlin:0.99</code>, however long it is; a reranker scores two texts the same way.</li>
          <li><strong>Vectors from <code>answer</code>.</strong> <code>m.answer("a cat") {'{'} v {'->'} … {'}'}</code> gives an embedding model's vector, pooled as its repo says; <code>tokens = {'{'} … {'}'}</code> takes ids of your own for a model without a tokenizer. Rerankers and labels that can hold together are scored by a sigmoid each, and a masked word is found by any spelling of the mask. See <a href="modelsFurther-using-a-model.html#vectors">Questions, vectors and masks</a>.</li>
          <li><strong>617 more text models tested, 529 answer exactly as Python does.</strong> The list is on <a href="validModels.html#text-models">Valid models</a>, the measurements in <code>vektor/model-tests/text</code> in the repository.</li>
          <li><strong>A terminal with only your lines.</strong> A conversion's progress is said in lines, not drawn as a bar, and what ONNX Runtime, PyTorch and the other native libraries print themselves goes to <code>AMP/logs.txt</code>; <code>-v</code> shows it.</li>
          <li><strong>Photos.</strong> <code>initModel("resnet-18").inference("cat.jpg")</code> reads the size, crop, channels, scale and mean the model's own files declare. See <a href="gettingStarted-serve-a-model.html#photos">Photos</a>.</li>
          <li><strong>156 image models tested.</strong> 149 answer with <code>initModel</code>, among them those that take a photo's bytes; 130 ran on ExecuTorch. The list is on <a href="validModels.html#image-models">Valid models</a>, the measurements in <code>vektor/model-tests/vision</code> in the repository.</li>
          <li><strong>8-bit models stay on ONNX Runtime.</strong> <code>initModelOptimized</code> doesn't convert a model that computes in 8-bit integers: ExecuTorch took 33 times as long at the median. See <a href="gettingStarted-serve-a-model.html#eight-bit">8-bit models</a>.</li>
          <li><strong>The converters check themselves.</strong> <code>setupEnvs.sh --check</code> converts a small model from ONNX to ExecuTorch and says whether it works. See <a href="install.html#converters">The converters</a>.</li>
          <li><strong><code>install.sh --envs</code> installs the converters too.</strong> Each one's <code>installer.txt</code> names its install script; they run side by side, and the installer says which worked. <code>install.sh</code> also works through <code>curl | bash</code>: it fetches Vektor's source first.</li>
        </ul>
      </Section>

      <Section>
        <h3 id="exporting">Exporting, and a platform picker</h3>
        <ul>
          <li><strong><code>template export</code> asks which platforms it is for.</strong> With a terminal and no <code>--platform</code>, a picker offers "this machine only" (the default, exports as before), each platform — <code>macos-arm64 + CoreML</code>, <code>linux-x64</code>, <code>linux-arm64</code>, <code>windows-x64</code> — and "all (CoreML too, on macOS)". <code>--platform {'<'}names{'>'}</code> (comma separated) answers without asking, and without a terminal the pick is never asked and the default is taken.</li>
          <li><strong><code>--platform</code> on <code>template export</code>.</strong> The export keeps the native libraries of the platforms named, and the bundle's README and <code>bundle.json</code> say them; <code>macos-arm64</code> converts the aoti models it carries to CoreML (see below).</li>
          <li><strong>Models a script opens with <code>initModel("name")</code> and <code>initModel("name", "aoti")</code> are exported.</strong> The bundle carries the compiled package, <code>AMP/aoti/{'<'}name{'>'}/model.pt2</code>, the labels <code>AMP/aoti/{'<'}name{'>'}/config.json</code>, and <code>AMP/aoti.json</code>, a map of each model name to its package and labels. <code>BundleRunner</code> opens the package from there, so no ONNX file is needed on the machine that runs the bundle. <code>initModel(name, "ort")</code> is not exported this way. A package that is not cached yet is compiled when the export runs.</li>
          <li><strong>The package's <code>ExportedProgram</code> is saved before it is compiled</strong>, by <code>torch.export.save</code> in the onnx2pt compiler (<code>--program</code>). <code>macos-arm64</code> exports turn those programs into CoreML with <code>seqPipeline.sh</code> in <a href="https://github.com/samging/AmieConversion">AmieConversion</a>, writing <code>AMP/coreml/{'<'}name{'>'}.mlpackage</code>; a failed conversion leaves no bundle behind.</li>
        </ul>
      </Section>

      <Section>
        <h3 id="executorch-text">Text generation models on ExecuTorch</h3>
        <ul>
          <li><strong><code>initModelOptimized("name", from = "owner/repo")</code> runs a text model on ExecuTorch.</strong> A text model of <code>AMP/models/text/{'<'}name{'>'}</code> is exported once from the Hugging Face weights <code>from</code> names (AmieConversion's llm2pte: the KV cache inside the program, 1024 tokens, int4 linear layers on XNNPACK, int8 embeddings) and kept in <code>AMP/models/ptdPte/{'<'}name{'>'}</code>, never exported again while it is there. It answers as <code>initModel("name")</code> does, with the same tokenizer and chat format: qwen3-0.6b answers 60 tokens in 1.1 s on ExecuTorch, 2.6 s on ONNX Runtime.</li>
          <li><strong>Checked once against the original.</strong> The program's logits are compared with the original weights' in float32. A broken program (another vocabulary, NaN, or logits under cosine 0.80) is removed and <code>initModelOptimized</code> opens the model on ONNX Runtime instead. One that works but answers less like the original (under cosine 0.95, or its next token outside the original's best 5; small models lose more to int4 weights) is kept and runs, with a warning each time it opens.</li>
          <li><strong>Supported families.</strong> Tested and answering: Qwen2.5 (0.5B), Qwen3 (0.6B), SmolLM2 (135M, 360M), TinyLlama 1.1B, OLMo-2 1B and Pythia (a base model, it continues text). Roughly 65,000 Hugging Face models of these families have under 2B parameters (Qwen2.5 and Qwen3 ~38,000, the Llama architecture ~22,000 with SmolLM2 and TinyLlama, GPT-NeoX ~4,600, OLMo-2 ~500). ONNX models on ONNX Runtime (<code>initModel</code>): very roughly 5,000 answer, 7,000 with those that open only for the tensor API; the list to check is <code>vektor/ONNX_MODELS.txt</code> in the repository. GPT-2 and LFM2 don't export; Gemma 3 and Llama 3.2 are gated and untested. The full list is <code>AmieConversion/llm2pte/SUPPORTED_MODELS.txt</code>.</li>
          <li><strong>Converting needs RAM.</strong> The export and the check load the original weights in float32, about 4 bytes per parameter: OLMo-2 1B (1.48B) peaked at 5.0 GB, Qwen2.5 1.5B passed 6 GB. Running the converted program needs far less.</li>
        </ul>
      </Section>

      <Section>
        <h3 id="java-api">From Java, and checks that say more</h3>
        <ul>
          <li><strong><code>vektor.vektor</code>, a minimal API for Java.</strong> <code>useAmp</code>, <code>initModel</code>, <code>initModelOptimized</code> and <code>importFromHuggingFace</code> open the models of an AMP folder as a script's <code>initModel</code> and <code>initModelOptimized</code> do, with no script. <code>AmpFolder</code> moved into the runtime. A program uses the installed interpreter's own jars (<code>vektor lib</code> names them), and refuses to run without them. See <a href="library.html">Vektor as a library</a>.</li>
          <li><strong>The whole script API from a program, and a live view of it.</strong> <code>withInterpreter {'{'} ... {'}'}</code> hands a block every call a <code>main.kts</code> has, <code>by template</code> and <code>by sessionMod</code> included, as one run in its env, with what it opened closed when it ends. Every process using an AMP folder (a program, <code>vektor run</code>, the prompt) answers on a socket of its own, so <code>vektor session list</code> shows what each one holds while it runs, and <code>vektor session terminate {'<'}pid{'>'}#{'<'}id{'>'}</code> closes a session inside it.</li>
          <li><strong>Tensor-only models are probed with every open size filled for their kind</strong>: an image 3x224x224, a sound 16,000 samples, an empty KV cache; <code>int64</code> and <code>int32</code> inputs are probed too. An image pair whose preprocessor config also names a feature extractor is an image model.</li>
          <li><strong>A model with no <code>tokenizer.json</code> says so</strong>, and when its <code>config.json</code> names the model it was trained from, says whose <code>tokenizer.json</code> to put in its folder, with the link.</li>
          <li><strong><code>vektor hf info</code> shows a candidate's whole size</strong>, its external data (<code>.onnx_data</code>) included.</li>
          <li><strong>Decoder-only ONNX exports chat</strong> (onnx-community's and Xenova's Qwen, Gemma 3, SmolLM2, Llama 3.2, Phi-3.5): <code>initModel</code> runs them a token at a time with their KV cache fed back, their chat template and end tokens. Feeds take the type a graph declares, float16 and bfloat16 too, so Phi-3's GenAI builds and q4f16 exports run. A single-file encoder and decoder (long-t5) answers text, and a <code>tokenizer.json</code> from a newer <code>tokenizers</code> (Kokoro, MMS-TTS, Supertonic, M2M100) is read in forms the app's library knows.</li>
          <li><strong>200 ONNX models tested, 178 pass</strong>; the list, and the causes of the rest, is <code>vektor/ONNX_MODELS.txt</code> in the repository, and every model that passed is on <a href="validModels.html">Valid models</a>.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="what-is-template">Next: projects of templates, and one name per command</h2>
        <ul>
          <li><strong><code>initModel("name", "aoti")</code>.</strong> A numeric-vector ONNX model (one float32 input, one float32 output) runs on the AOTInductor runtime of onnx2pt, the same <code>predict</code>, <code>answer</code> and <code>scores</code> as the ONNX Runtime session. <code>initModel("name", "ort")</code> is <code>initModel("name")</code>. Needs <code>AOTI_FFI_LIB</code>, <code>AOTI_PYTHON</code> and <code>AOTI_COMPILER_SCRIPT</code>. Vektor now runs on JDK 25 with Kotlin 2.3.21, and <code>--enable-native-access</code> is set in the launcher.</li>
          <li><strong>Projects group templates.</strong> <code>vektor template new {'<'}name{'>'} [--project p]</code> makes a template and opens it in <code>$VISUAL</code> or <code>$EDITOR</code>. A project (<code>vektor new p [templates]</code>) keeps an ordered list of templates in <code>AMP/projects/p/templates.txt</code>, and <code>vektor run p</code> runs them one after another in the env <code>p</code>, then the project's <code>main.kts</code>, stopping at the first that fails. <code>vektor project list</code>, <code>show</code>, <code>add</code> (<code>--at n</code> to place or move one), <code>remove</code>, <code>run</code> and <code>edit</code>. See <a href="gettingStarted-templates-and-the.html#projects">Templates grouped into a project</a>.</li>
          <li><strong>Every command is singular.</strong> <code>vektor model</code>, <code>group</code>, <code>package</code>, <code>env</code>, <code>template</code>, <code>project</code>, <code>session</code> and <code>example</code>; at the prompt <code>:session</code>. The plural names are gone.</li>
          <li><strong><code>vektor model metric {'<'}name{'>'}</code></strong> prints the model's <code>metrics.json</code>, one entry per build; <code>--last</code> the latest build only, <code>--file</code> where it is.</li>
          <li><strong><code>:docs</code> opens the book</strong>, <code>vektor docs</code> from the shell; <code>:learn</code> and <code>vektor learn</code> are gone.</li>
          <li><strong><code>log(readFile(File("x.csv")))</code> lays the file out as pandas' <code>df.info()</code> does</strong>: each column's non-null count, dtype and role, the labels with their rows. <code>logInfo(source(...))</code> and <code>source(...).info()</code> do the same, and neither needs <code>!!</code>.</li>
          <li><strong>New: <code>quietly {'{'} {'}'}</code>.</strong> Every model answer writes a console line, which floods the output when a script asks a model thousands of times to measure it. <code>quietly {'{'} {'}'}</code> runs its block without those lines, the script's own <code>log</code> lines still show, and the session logs still record every answer. See <a href="sessionResources.html#scope-functions">Scope functions</a>.</li>
          <li><strong>Metrics a script asks for now print.</strong> <code>validateMetrics</code>, <code>metricsChart</code>, <code>confusionMatrix</code>, <code>calibrationChart</code>, <code>mistakes</code>, <code>suspects</code>, <code>metricsHistory</code>, <code>trainingCurves</code>, <code>modelStatus()</code> and <code>modelChart()</code> print at the normal level, so they show without <code>-v</code>. The report a build prints on its own stays hidden.</li>
          <li><strong>New example: examples/google-assistant.</strong> One template: a model built with <code>modelBuilder</code> routes requests to google-calendar, google-tasks, google-drive, gmail-reader, google-translate and the browser, its metrics print, then each request is answered by its package.</li>
          <li><strong><code>sourceFile()</code> finds and reads a file as <code>readFile()</code> does</strong>: as given, in <code>AMP/</code>, then in <code>AMP/pluginDir/</code>, saying where it looked when it can't; a quoted field keeps its commas, where before it was split at them.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="encoders-decoders">1.1.0: aoti, encoders and decoders, projects, and the templates' three verbs</h2>
        <ul>
          <li><strong>Encoder and decoder pairs.</strong> A sequence-to-sequence export (T5, BART, Marian translation, Whisper) is two ONNX files, <code>encoder_model.onnx</code> with <code>decoder_model.onnx</code>, which no single run answers. <code>vektor hf import</code> now takes the pair whole: it lists every encoder and decoder of the folder, the full variant marked, to pick with the arrow keys (space takes or leaves the file under the cursor, Enter imports, <code>n</code> leaves; <code>--take</code> names them for a pipe or a script), with the config, tokenizer and preprocessor files alongside. Any repo with several files that run here is picked the same way, the file <code>hf info</code> says an import takes already marked. <code>hf info</code> marks the pair's files. <code>initModel("{'<'}name{'>'}")</code> opens both sessions as <code>.encoder</code> and <code>.decoder</code> (<code>.decoderWithPast</code> when exported), with <code>.tokens(text)</code>, <code>.text(ids)</code>, <code>.startToken</code> and <code>.endToken</code> from the files beside them. See <a href="gettingStarted-serve-a-model.html#encoder-decoder">Encoder and decoder pairs</a>.</li>
          <li><strong>The encoder's input made for you.</strong> <code>m.encode(text)</code> runs the tokenizer and the encoder; <code>m.encode(file)</code> reads the model's <code>preprocessor_config.json</code> and turns a wav or aiff into Whisper's log-mel spectrogram, or an image into normalized pixels, then runs the encoder. <code>m.decoderFeeds(encoded, ids)</code> fills the decoder's inputs by name, and <code>m.startTokens(encoded, "de", "translate")</code> gives the decoder's first ids from the config's forced tokens, each replaceable by a name the config knows, Whisper's language detected when none is given. A script's own part is the twelve-line greedy loop. Whisper tiny transcribes a spoken wav exactly, and a quantized T5 translates.</li>
          <li><strong><code>vektor model remove {'<'}name{'>'}</code>.</strong> Removes a model's folder whatever its kind, an intent, text, speech or imported model, closing a session of it first. Paths are printed as a shell takes them, <code>Application\ Support</code>.</li>
          <li><strong><code>vektor model info</code> on an imported model</strong> lists its files by role (the encoder, the decoders, or the model and the files beside it), the config and tokenizer files with their sizes, the start and end tokens, its labels, and how <code>initModel</code> opens it.</li>
          <li><strong><code>ortRequired</code> in place of <code>ortTimed</code>.</strong> <code>ortRequired("name")</code> keeps what its block opens while anything else is in session, a model, package, group, template or background job, and frees it within a couple of seconds once nothing else is open; its block opens it again when next run, as lazily as <code>ortStatic</code>. For what other models need beside them. <code>ortTimed</code> is gone from scripts: a saved script that calls it no longer compiles. The starter <strong>Scope functions</strong> is brought up to date in every AMP folder where it was never saved over.</li>
          <li><strong>Help that reads.</strong> <code>vektor {'<'}command{'>'} --help</code> puts every action on its own line with its description wrapped beneath and a blank line between them, as wide as the terminal; <code>:help</code> wraps the same way.</li>
          <li><strong>Projects.</strong> <code>vektor new {'<'}name{'>'}</code> makes <code>AMP/projects/{'<'}name{'>'}/main.kts</code> to start from, in an env of the same name; <code>vektor run {'<'}name{'>'}</code> runs it.</li>
          <li><strong>Export without the jars.</strong> <code>vektor template export {'<'}name{'>'} --out {'<'}folder{'>'} --no-jars</code> leaves the env's Maven jars and the package jars out of the bundle and writes <code>require.txt</code>, one line a file with the path to put it at under the bundle; the README has the same table. <code>run.jar --check</code> says which are still missing. A run with a Maven jar missing fetches it from Maven Central when it can reach it, and with a package jar missing stops and names it. Compiled bundles from <code>vektor</code> now carry the app's own classes: before this the runner was missing from <code>run.jar</code>.</li>
          <li><strong>Templates: save, edit, delete.</strong> <code>vektor template save {'<'}name{'>'} {'<'}file{'>'}</code> keeps a script file, a project or a starter as a template (a name taken is saved again, its id kept); <code>vektor template edit {'<'}name{'>'}</code> opens its file in <code>$VISUAL</code> or <code>$EDITOR</code> and takes the edit, or prints the path when neither is set; <code>vektor template delete {'<'}name{'>'}</code> removes it.</li>
          <li><strong>Piper voices import ready to speak.</strong> A Piper voice from the Hub (<code>rhasspy/piper-voices</code>, a path to one voice) lands in <code>AMP/models/speech</code>, laid out as sherpa-onnx wants it, its ONNX metadata added when the export lacks it. A path that names no voice is refused instead of another voice being taken in its place.</li>
          <li><strong>Installing on a machine without Java.</strong> <code>install.sh</code> finds a JDK 25 or installs one: Homebrew's on a Mac, apt's on Debian and Ubuntu, else a Temurin build from Adoptium into <code>~/.local/lib/jdk-25</code>; <code>--no-jdk</code> leaves that out.</li>
          <li><strong>Fixes at the prompt.</strong> <code>:help</code> lists every command line of Vektor, each as <code>vektor {'<'}command{'>'} --help</code> when it has more than one action, with no example line repeated. The line editor no longer expands <code>!!</code> as shell history, which broke Kotlin's non-null assertion in a pasted block. A name <code>initModel</code> can't find says every folder it looked in and names <code>vektor model list</code> and <code>vektor hf import</code>. A tokenizer with an empty "Precompiled" normalizer (Marian's) no longer aborts the process. <code>vektor model list</code> wraps a model's labels instead of running off the row, and a pair shows none.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="moreover">Less said twice</h2>
        <ul>
          <li><strong>System usage on the Sessions tab.</strong> The line over the sessions says what the process holds of the machine's RAM and how much of that is the encoders, the heap, the native memory, the cpu, the threads and what the sessions weigh, and "near the limit" when it is. The memory strip at the foot of the window is gone, and so is Memory in the rail; the strip shows only while something runs.</li>
          <li><strong>TensorFlow on the Hub.</strong> The Hugging Face search for TensorFlow asks for the <code>tf-keras</code> tag, where the SavedModels are, as well as <code>tf</code>, whose repos are nearly all Keras <code>.h5</code> weights that don't run here; an empty answer says so.</li>
          <li><strong>A package's manual.</strong> The package panel opens with <strong>Manual</strong>: the description of the jar's metadata, which says what the package does and the texts it answers, with its notes. <strong>Copy script</strong> beside Opens with puts a three-line script on the clipboard: open the package, call it with its first test's text, close it.</li>
          <li><strong>Paths only in Settings.</strong> The package panel's Where, Page, Download and File lines are gone, and so is the config folder's path; Settings has a <strong>Package folders</strong> group with every jar's path and config folder, Copy path, Reveal jar and Reveal config. The Model folders rows say the encoder's path; About names the encoder. A group's panel no longer says where groups.json is, and the New model form shows the chosen file's name.</li>
          <li><strong>Created moved to Settings.</strong> When a model was made is on its row under Settings, Model folders, with its kind and its folder; the About tab's Details no longer say it.</li>
          <li><strong>Three labels, and how many more.</strong> About's Labels line names the three labels with the most training rows, "chat, weather, list_files and 7 more"; the rows per label stay on the Data tab, which is also the only place that says what the preprocessor did to the rows.</li>
          <li><strong>Templates and Console in the header.</strong> The Sandbox's two toggles sit at the left of the header strip, before the + for a new template; the strip no longer names main.kts, and the Models page's New model is a + with the words in its tooltip.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="hugging-face-models">Hugging Face tasks, one New model, and two hues</h2>
        <ul>
          <li><strong>Every kind of model the Hub has.</strong> The Hugging Face search has a task menu beside its format chips: <strong>Text to speech</strong>, <strong>Speech recognition</strong>, <strong>Text classification</strong>, <strong>Token classification</strong>, <strong>Feature extraction</strong>, <strong>Text generation</strong>, <strong>Audio classification</strong> and <strong>Image classification</strong>, or <strong>Any task</strong>. A task alone lists the Hub's most downloaded models of it. A looked-up repo says its task, model type and the labels of its <code>config.json</code> before anything is downloaded, and the labels and the task are written into the imported model's <code>source.json</code>, shown on its row and panel, and found by the filter. A speech model's voices, tokens, lexicon and phoneme data, and a Piper voice's <code>.onnx.json</code>, come along with it. In a script, <code>huggingFace.search("", task = "text-to-speech")</code> (or <code>tts</code>, <code>ner</code>, <code>embeddings</code>…).</li>
          <li><strong>One New model.</strong> The Models page's <strong>New model</strong> opens one form whose first line says where the model comes from, <strong>A csv</strong> or <strong>Hugging Face</strong>; the cloud chip is gone, and the list, the rule and the panel sit closer.</li>
          <li><strong>Blue and green.</strong> The app is no longer gray alone: a dark blue fills the one primary button of a place, a lighter blue draws links, the focus ring, a focused field, the open tab's bar, a selected row's edge and the line of a build or a download, and a faint blue washes what is selected; the muted green marks what runs, succeeded or is done, the bar of a notice included. Accents, never floods; every word keeps 4.5:1 and every mark 3:1 (<code>ContrastTest</code>).</li>
        </ul>
      </Section>

      <Section>
        <h2 id="handleBy-errands">The error terminal's lines go to handleBy</h2>
        <p>- **Pull the console's error lines, and hand them to `handleBy`.** `errorLog()` is the error terminal's log: the last error lines the console showed, oldest first, a run's failures, what a command printed on stderr and why it failed, the app's own. `handleBy()` hands the last ten of them to the local text model with main.kts and the env, so after a failed command or run one call asks about what the console showed in red; `handleBy(lines)` takes any list, and `shell("x").patchBy(::handleBy)` asks about what the one command said the moment it fails. Clear, ⌘K and a new run empty it. See [Scripting API](sandbox-scripting.md#the-api).</p>
      </Section>

      <Section>
        <h2 id="models-from-hugging-face">Models from Hugging Face</h2>
        <ul>
          <li><strong>Add from Hugging Face.</strong> The cloud chip after <strong>New model</strong> on the Models page searches the Hub, in every format <code>initModel</code> opens or one of them (ONNX, TorchScript, TensorFlow, TFLite), and also takes a repo id or a huggingface.co address. It lists the repo's runnable files by format with their sizes and says why the weights-only files won't run. It picks a plain <code>model.onnx</code> with its config and tokenizer files and downloads the pick into <code>AMP/models/imported/{'<'}name{'>'}</code>, with progress and Cancel. Leaving the page doesn't stop the download. The files only take their names once their sizes check, so a closed app never leaves a half file, and the next download resumes.</li>
          <li><strong>Imported models are listed.</strong> They have their own fold, <strong>Imported</strong>, showing each model's format, source repo and size, with a Delete that asks first.</li>
          <li><strong><code>importFromHuggingFace("owner/name")</code> in a script</strong> downloads the model the first time and returns its local name, so <code>initModel(importFromHuggingFace("owner/name"))</code> works; <code>huggingFace.search("bert", format = "onnx")</code> returns repo ids. A gated or private repo reads <code>HF_TOKEN</code> from the environment, and the token is never logged or stored. See <a href="template.html#scripting-api-2">Scripting API</a>.</li>
          <li><strong>Model folders in one place.</strong> The full path of a model's folder is gone from its page (the About tab's block is <strong>Details</strong> now) and from an imported model's panel; Settings lists every model's folder in <strong>Model folders</strong>, by kind, with Copy path and Reveal</li>
          <li><strong>A language model answers in text.</strong> Logits like GPT-2's <code>[1, 1, 50257]</code> were shown as "hidden state [1, 1, 50257]"; they are a score for every token at every place, and an imported language model now decodes them: one that continues text gives the text it goes on with (greedy, up to 24 tokens) and its 5 likeliest next tokens, one that fills a mask the likeliest tokens at <code>[MASK]</code></li>
        </ul>
      </Section>

      <Section>
        <h2 id="pytorch-and-tensorflow">PyTorch and TensorFlow models</h2>
        <ul>
          <li><strong><code>initModel</code> opens models made elsewhere.</strong> <code>initModel("{'<'}name{'>'}")</code> opens <code>AMP/models/imported/{'<'}name{'>'}</code>, a Hugging Face repo or a folder copied in, and <code>initModel(File("/path/model.pt"))</code> or the new <code>importModel(File(path))</code> a model by its path: ONNX on the bundled runtime, TorchScript (<code>.pt</code>, <code>.pth</code>, <code>.torchscript</code>) on PyTorch, a TensorFlow SavedModel folder on TensorFlow. A folder of several formats opens its ONNX, else the one its <code>source.json</code> names, else the first that runs here, and says which. See <a href="libraryApiConsole.html#call-importmodel">Models from outside</a>.</li>
          <li><strong>Tensors in and out.</strong> A model from a file says what it takes and gives (<code>.inputs</code>, <code>.outputs</code>: name, shape, type) and runs on numbers: <code>.run(floatArrayOf(…))</code>, <code>.run(longArrayOf(…))</code>, <code>.run(mapOf("input_ids" to ids))</code>. Text still goes in when a <code>tokenizer.json</code> is next to it, and the labels come from its <code>config.json</code>. <code>importModelOnnx</code> models answer the same calls.</li>
          <li><strong>Natives on first use.</strong> PyTorch and TensorFlow come as DJL engines whose jars are small; their native libraries (about 40 MB for PyTorch on an Apple Silicon Mac, 130 to 150 MB for TensorFlow) are downloaded into <code>~/.djl.ai</code> the first time one of their models is opened, which the console says once. Offline, the first open says what it wanted.</li>
          <li><strong>Refused, with what would work.</strong> TFLite (DJL has no TFLite engine since 0.28), frozen TensorFlow graphs, PyTorch weights saved with <code>torch.save</code>, and weights alone (safetensors, <code>pytorch_model.bin</code>, h5) are refused, naming every file and the way to ONNX or TorchScript. PyTorch has no natives for Intel Macs, and TensorFlow 2 is in the lightweight build only, since the full build's TensorFlow 1.15 clashes with it.</li>
          <li><strong>Listed and closed like the others.</strong> Each one is a row of the Sessions tab with Terminate, closed with the <code>ortClosable</code> block around it, and <code>hasModel("name")</code> is true for an imported model. <code>importModelTensorflow</code> is <code>importModel</code> now, and the old TensorFlow 1.15 and TFLite loaders, which did nothing, are gone.</li>
          <li><strong>An Apple Silicon Mac builds the lightweight app.</strong> TensorFlow 1.15 has no natives for it, and its classes kept TensorFlow 2 out, so a Mac like that now builds without it, as a Raspberry Pi does: about 700 MB less, and <code>initModel</code> opens TensorFlow SavedModels there. <code>-Pvektor.lightweight=false</code> builds the full one</li>
        </ul>
      </Section>

      <Section>
        <h2 id="faster-builds">Quicker builds, where a turn's time goes, and setup in AMP/setup</h2>
        <ul>
          <li><strong>The editor marks wrong calls as you type.</strong> A moment after typing stops, a call to the script API with too few or too many arguments, a named argument the function hasn't, a literal of the wrong type (<code>initModel(12)</code>) or an unknown member (<code>vektor.lgo("x")</code>) gets a red wavy line and a dot by its line number; the pointer on it says what is wrong.</li>
          <li><strong><code>handleBy("error")</code> asks the local text model, and the AI pane is gone.</strong> <code>handleBy("Unresolved reference: dumy")</code> (or <code>handleBy(e)</code> for what was thrown, as in <code>handleBy({'{'} e -{'>'} handleBy(e) {'}'}) {'{'} … {'}'}</code>) asks a text model of <code>AMP/models/text</code> what is wrong and how to fix it, with main.kts and the env in its prompt, prints the answer and returns it. It only answers: the script stays as it is. The sparkle on the rail, ⌘2 and the pane that wrote whole scripts went, as a small model's whole scripts were often wrong</li>
          <li><strong>The console remembers.</strong> The lines of script typed at <code>{'>'}{'>'}{'>'}</code> share one interpreter: <code>val x = 12</code>, then <code>log(x)</code> prints 12, and a <code>fun</code>, <code>class</code> or <code>import</code> stays for the next line. A line that ends in a value prints it. A block can go over several lines: <code>for (x in 0..10)</code> waits at a <code>...</code> prompt until <code>{'{'}</code>, <code>log(x)</code> and <code>{'}'}</code> make it whole, then runs once. A blank line sends a block whose brackets are closed, Ctrl+C drops it (or stops a line that runs), and <code>reset</code> forgets the definitions. Lines run in the order they were typed.</li>
          <li><strong><code>shell</code> prints at the internal level.</strong> <code>shell("ls -l")</code> shows the command and what it prints as internal lines, its stderr as errors, so a script's own info lines aren't buried under a listing. Turn <em>Internal</em> on to see them; <code>.out</code>, <code>.lines</code> and <code>.err</code> keep everything.</li>
          <li><strong>The editor's list offers each name once.</strong> <code>info</code>, <code>log</code>, <code>error</code>, <code>data</code>, <code>output</code>, <code>import</code>, <code>initModel</code>, <code>sessionMod</code> and the rest with overloads were listed once per overload (<code>info(message: String)</code> and <code>info(message: Any?)</code>); each is one row now, the form a script writes most: <code>initModel("")</code>, <code>info("")</code>, <code>import("")</code>.</li>
          <li><strong>The sandbox's bar reads as IntelliJ's.</strong> The env is a flat run-configuration widget (a small box, its name, a chevron), and Run, Stop and export are thin outlined icons, a green triangle, a red square and an arrow, all of one size.</li>
          <li><strong>Gray, not blue, as IntelliJ's dark chrome.</strong> Every background, border and text gray is neutral now (the editor #0E0E0E, the panels and bars #151515, the borders #242424, the text #BFBFBF), at the same steps of lightness, so every word still reaches 4.5:1. The primary button (New model, Open session, Validate, Build) is filled light gray with dark words in place of blue, and while disabled is a plain gray chip. A selected model is a gray step with a brighter edge, the chosen completion a gray step, the open tab's underline and the keyboard's focus ring are light gray, the editor's selection is a gray band as the IDE's inactive selection, and the Metrics charts and the confusion matrix are grays told apart by lightness and by each series' mark. Text selected in any field is the same gray. The code's colours are as they were, and the flags named slate and blue keep their hues.</li>
          <li><strong>A line between the line numbers and the code.</strong> The editor's gutter ends in a thin gray line down its full height, as in IntelliJ, so the numbers no longer run into the text.</li>
          <li><strong>Darker still.</strong> Every surface is a step darker (the editor from #131417 to #0D0E10, the panels and bars from #1B1C20 to #141518, the borders from #2B2D32 to #222428), the text a little dimmer and the editor's colours less bright; every word still reaches 4.5:1.</li>
          <li><strong>Full screen fills the screen on a Mac.</strong> The window drew its own frame, and macOS moves such a window into a full screen Space without making it bigger, so it sat at its old size in black. On a Mac the window is now the system's, its title bar see-through under the header: the red, yellow and green buttons are at the header's left, the green one or <strong>View → Enter Full Screen</strong> (⌃⌘F) gives full screen at the screen's size, and the window resizes from any edge as any Mac window does. Windows and Linux keep the header's − □ × (F11 for full screen). The app also starts with <code>--add-exports=java.desktop/com.apple.eawt=ALL-UNNAMED</code>, without which Java 21 refused the request.</li>
          <li><strong>One bar at the top, the page's own.</strong> As in an IDE, the window's bar is the page's toolbar: the sandbox's main.kts, <strong>+</strong>, env, Run and export; the Models page's tabs; Settings' back arrow and its sections as tabs, which scroll to them. The row the window had over each page is gone, 31dp back on every page, and there is no title.</li>
          <li><strong>Fewer words.</strong> A template is one line in the Templates pane, its about line and tags in the name's tooltip, Load an icon; Running in the background shows only with a run in it. Settings rows are a name and a control, the rest in their tooltips. The Metrics charts have short titles (Per label, Confusion matrix, Training by epoch, Calibration…) and no legend in sentences, which the Guide tab has; the Try line says <em>Ask it something</em>; the sidebar's tips are the pages' names. The About tab's Reveal folder stands at the end of the Where line again, however long the path.</li>
          <li><strong>The console reads from the top down, as a terminal does.</strong> The <code>{'>'}{'>'}{'>'}</code> prompt is on the line after the output, not in a bar at the foot of the pane: a fresh console is the greeting and the prompt at the top, each line pushes the prompt down, and once the pane is full it scrolls with the prompt at its foot. A click under the prompt puts the cursor in it. The prompt has no hint in it, only a blinking block cursor (an outline while the console hasn't the keyboard); the hint is the tooltip of <code>{'>'}{'>'}{'>'}</code>, and the send arrow is gone: Enter sends.</li>
          <li><strong>The console greets you as Python does.</strong> <code>Vektor 1.0.0 (default, Nov 06 2026, 02:23:55) [Kotlin 2.1.0, JDK 21.0.11] on darwin</code>, then <code>Type "help", "sessions", "terminate all" or log("hi") for more information.</code>; the input line's prompt is <code>{'>'}{'>'}{'>'}</code>. Clear and a run leave it there.</li>
          <li><strong>Run details, off by default.</strong> The console strip shows only its level toggles, Find, Details and Clear: no <code>Finished in 0s</code>, no memory line under it. Settings → Editor → Console → <strong>Run details</strong> brings them back, over the editor too while the console is hidden.</li>
          <li><strong>+ beside main.kts.</strong> A new template in one click: the editor is emptied (the script in it kept under Previous scripts), the Templates window opens on the save form with the cursor in Name.</li>
          <li><strong>A double click on Load no longer loads twice.</strong> The second click could land on another row, often a Previous script, which put back the script just replaced, so a loaded template seemed to jump back. A Load within a second of another is ignored.</li>
          <li><strong>The console shows only what the script logs.</strong> <code>Running pluginDir/main.kts</code>, <code>Finished in 0s</code> and the <code>Resources:</code> line are at the internal level now, off at start: the strip over the console already says how the run went and what it used. A script that logs nothing leaves the console closed. A session the script left open is still named, at info.</li>
          <li><strong><code>log</code> takes any value.</strong> <code>log(pkg.run("scan"))</code> was a type mismatch, since a package answers a list; <code>log</code>, <code>info</code>, <code>error</code>, <code>data</code> and <code>output</code> now take any value, a list or an array one element a line, a map <code>key: value</code>.</li>
          <li><strong>New template.</strong> The Templates window has a <strong>New template</strong> button at the top: it starts a new, empty script (the one in the editor is kept under Previous scripts) and opens the save form with the cursor in Name. It used to keep the script in the editor, which made copies of whatever was open.</li>
          <li><strong>Talk to Vektor exports.</strong> Its Whisper and voice were taken for intent models and stopped the export; they now go along with <code>speech.jar</code>, and a script that opens only speech or text models carries no encoder.</li>
          <li><strong>Export from a script.</strong> <code>exportJvm("main.kts")</code> writes the same bundle as <strong>Export…</strong>; <code>planOnly = true</code> only says what would go in. See <a href="template.html#scripting-api-2">Scripting API</a>.</li>
          <li><strong><code>ortAsync</code> and <code>handleBy</code>.</strong> <code>ortAsync("warm")</code> is <code>ortClosable</code> on a thread of its own, returning a job that ends with the script; <code>handleBy({'{'} e -{'>'} "" {'}'}) {'{'} {'}'}</code> gives the handler's value when the block throws, never for a stop or a cancel. See <a href="template.html#scripting-api-2">Scripting API</a>. A running block is a row of the Sessions tab, <em>Background block</em>, with Terminate.</li>
          <li><strong>The export panel after writing.</strong> Show it stands alone: the export button, which had nothing left to write into that folder, no longer squeezes in beside it.</li>
          <li><strong>Words level with their icons, badges that fit their words.</strong> Text that named no line height took Material's 24sp, and Compose Desktop put that line's room nearly all above an 11-13sp word, so words sat low: under the icon of a button or a list row, at the bottom of a badge. Such text now has its font's own line. A list row's icon sits on its name's line, the flags and the meta under the name. The UI goldens are now taken in the app's theme, as the window shows it; before, they never had the 24sp line, so they never saw this.</li>
        </ul>
        <ul>
          <li><strong>Builds embed about five times quicker.</strong> The encoder takes the rows 32 at a time, each batch rows of the same number of tokens, so 1,000 rows take about 2.1 s instead of 11 on a Mac and the benchmark ends in 17 s instead of 26. The vectors are the same to the bit as one row at a time, so a model trains exactly as before; rows of different lengths are never mixed, because padding them moved the vectors by a few millionths.</li>
          <li><strong>The encoder stops copying what nobody reads.</strong> Every answer used to copy its whole hidden state into a list that nothing read.</li>
          <li><strong><code>setup.sh</code> is in <code>AMP/setup/</code>.</strong> It sets up the whole AMP folder, not only the voice, so it moved out of <code>voice/</code>: run <code>./AMP/setup/setup.sh</code> from the repository.</li>
          <li><strong>Talk to Vektor says where a turn's time went.</strong> <code>Took … ms: hearing …, intent …, Llama …, voice …, playing …</code> in the console after each turn, so a slow answer shows which part was slow.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="the-app-says-what-it-waits-for">The app says what it waits for</h2>
      </Section>

      <Section>
        <h2 id="template-closures">Templates end with the block that called them</h2>
        <p>A template called in an <code>ortClosable</code> block now ends when that block ends, and what it opened closes with it. Before, it went on running after the block, and its session stayed open. This holds at any depth, so a template called by a template ends too, and a delegate used again in a later block starts a new run.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`fun ask(text: String) = ortClosable("one question") {
    val label by template("Function: label a text")
    label(text)
}
log(ask("turn the lights on"))`}</Code>
        </CodeBox>
        <p>When <code>ask</code> returns, the template has ended and its model session is closed.</p>
      </Section>

      <Section>
        <h2 id="function-templates">Function templates</h2>
        <p>A new Functions group of starters are templates you call like functions. Each takes a line of input and answers with a line: <strong>Function: clean a text</strong>, <strong>Function: count words</strong>, <strong>Function: label a text</strong> and <strong>Function: label and score</strong>. Four more show how to combine them: <strong>Function: clean, then label</strong>, <strong>Functions: a pipeline in ortClosable</strong>, <strong>Functions: keep the model between calls</strong> and <strong>Functions: a command as a function</strong>. An existing <code>AMP</code> folder gets them once. See <a href="sessionResources.html#scope-functions">Scope functions</a>.</p>
        <p>What landed in the update of 31 October 2026, and where to read more about each part.</p>
      </Section>

      <Section>
        <h2 id="function-closures">Scope functions</h2>
        <p><code>ortClosable</code>, <code>ortStatic</code>, <code>ortTimed</code> and <code>ortLimited</code> take a block and decide how long what it opens stays open. Write them around a function's body, so every call of the function lives as long as its scope says; a model a script only asks is opened by delegate, <code>val m by sessionMod("name")</code>, with no block around it.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m by sessionMod("dummy")
log(m.predict("turn the lights on"))

fun labelOnce(text: String) = ortClosable("one time") {
    initModel("dummy").predict(text)
}

fun search(text: String) = ortStatic("search") { initModel("dummy").predict(text) }
log(search("what's the weather"))

fun recent(text: String) = ortTimed("recent", 40) { initModel("dummy").predict(text) }

fun echo(text: String) = ortLimited("pool", 3) { initModel("echo-1.0.jar").run(text) }

ortScopes.print().forEach { log(it) }
ortScopes.free("search")`}</Code>
        </CodeBox>
        <ul>
          <li><code>sessionMod</code>: a model to ask, a delegate with no block. It goes when the run ends</li>
          <li><code>labelOnce</code>: what its call opens is closed when the call ends, however it ends</li>
          <li><code>search</code>: its model stays open across runs, under a name you can free</li>
          <li><code>recent</code>: its model is freed by itself once nothing has asked it for 40 seconds</li>
          <li><code>echo</code>: at most three package instances; the oldest is closed when a fourth is opened</li>
          <li><code>ortScopes.print()</code> lists what each scope holds, and <code>ortScopes.free("search")</code> closes what <code>search</code> holds</li>
        </ul>
        <ul>
          <li><code>ortTimed(name, idleSeconds) {'{'} {'}'}</code> keeps what its block opens like <code>ortStatic</code>, and frees it once nothing has used it for that long: the block not run again, no session it holds asked. One daemon timer serves every timed scope, and the <strong>Sessions</strong> tab counts down on its rows, as in <em>timed recent, 40s left</em>.</li>
          <li><code>ortLimited(name, max)</code> keeps at most <code>max</code> sessions under the name, freeing the oldest first when one more is opened; the tab says <em>limited pool, 2 of 3</em>.</li>
          <li><code>ortForever</code> is <code>ortStatic</code> now. A saved script that calls it still runs, the console says the new name, and the editor no longer offers it.</li>
        </ul>
        <p>The Models page, <strong>Sessions</strong> tab, says which scope holds a session, as in <em>static search</em>. The whole starter is <strong>Scope functions: ortClosable and ortStatic</strong> in the sandbox's Templates pane; an existing <code>AMP</code> folder gets it once, and one that has it under its old title gets it renamed and brought up to date, as long as it is still the starter. See <a href="sessionResources.html#scope-functions">Scope functions</a>.</p>
      </Section>

      <Section>
        <h3 id="session-mod">sessionMod</h3>
        <p><code>sessionMod("name")</code> is a model to ask and nothing more: a snapshot of the head it has now. It can't train or change the model, leaves no trace in its log, and stays on its head when the model is trained again. It was called <code>sharedModel</code> until now; a saved script that says so still runs, and the console says the new name.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m by sessionMod("dummy")
log(m.predict("turn the lights on"))
log("v\${m.version}: \${m.labels}")

val same = sessionMod("dummy")`}</Code>
        </CodeBox>
        <p><code>val m by sessionMod("dummy")</code> is a delegate: it goes when the run ends, or with <code>m.close()</code>. <code>val same = sessionMod("dummy")</code> holds the same snapshot as an object.</p>
        <p>See <a href="sessionResources.html#ask-without-touching-the-model-sessionmod">Ask without touching the model</a>.</p>
      </Section>

      <Section>
        <h3 id="coroutine-scope">Background templates</h3>
        <p><code>coroutineTemplate</code> starts a saved template in the background while the script goes on. <code>main.kts</code> feeds it lines, the template reads them with <code>input()</code> and answers with <code>output(text)</code>.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val job = coroutineTemplate("Background template: a reader")
job.send("turn the lights on")
log(job.receive())
job.closeInput()
log(job.await())`}</Code>
        </CodeBox>
        <ul>
          <li><code>coroutineTemplate</code> starts the saved template and goes on</li>
          <li><code>send</code> gives it a line for its <code>input()</code></li>
          <li><code>receive</code> gives its next <code>output()</code></li>
          <li><code>closeInput</code> says that no more input is coming</li>
          <li><code>await</code> waits for the end</li>
        </ul>
        <p>Each background run shows on the <strong>Sessions</strong> tab, keeps running after the run that started it, and says what it used when it ends. The two halves are starters in the Templates pane: <strong>Background templates: coroutineTemplate</strong>, which you load and Run, and <strong>Background template: a reader</strong>, the template it starts; an existing <code>AMP</code> folder gets them once. See <a href="gettingStarted-templates-and-the.html">Scripting API</a>.</p>
      </Section>

      <Section>
        <h3 id="run-several-saved-templates-at-once">Run several saved templates at once</h3>
        <p><strong>Run in background</strong>, the play icon on each row of the Templates pane, starts a saved template beside the script in the editor. The pane counts what runs, and each run has its live figures and <strong>Stop</strong>. Before a start, memory is checked: too little and it is refused, saying what is short and what to close. See <a href="gettingStarted-templates-and-the.html">Templates in the background</a>.</p>
      </Section>

      <Section>
        <h3 id="delegate template">Delegate to a template</h3>
        <p><code>template("name")</code> calls a saved template like a function, on one run:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val reader by template("reader")
log(reader("turn the lights on"))
log(reader("what is the weather"))
reader.close()`}</Code>
        </CodeBox>
        <p>The first call starts the template, sends the line and returns its next <code>output()</code>. The second goes to the same run. <code>close()</code> closes its input and waits.</p>
        <p>A failed template makes the call throw. When the script ends its <code>template</code> values are closed for it. <strong>Stop</strong> on a script, and <code>cancel()</code> or <strong>Terminate</strong> on a run, now end what it started, nested runs included; a template can't start itself. See <a href="gettingStarted-serve-a-model.html#serve-model">Scripting API</a>.</p>
      </Section>

      <Section>
        <h3 id="shell-commands">Shell commands</h3>
        <p><code>shell</code> and <code>shellScript</code> run commands and script files on this computer, in your login shell.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val r = shell("du -sh ~/Documents")
log(r.out)
shellScript(File("~/bin/backup.sh"), listOf("--dry-run"))`}</Code>
        </CodeBox>
        <p>The output follows in the console as it arrives. A command that fails turns the console's error level on, so its reason is in view. A command stops at its timeout, 120 seconds unless you give another, and when the app exits. Only a script in the sandbox can run one: the HTTP endpoints have no way to. See <a href="template.html#scripting-api-2">Scripting API</a>.</p>
      </Section>

      <Section>
        <h3 id="compiled-build">Exporting a script, compiled</h3>
        <p>The export square on the strip over the editor (<strong>⌘E</strong>) makes a folder that runs the script with plain <code>java</code>, and by default the script and its templates go in compiled to classes: no compiler in the bundle, no compile at start, Java 25 or newer. The pane lists every saved template to take along; <code>java -jar run.jar --template "name"</code> runs one, <code>--list</code> says what there is, and templates called with <code>template("name")</code> or <code>coroutineTemplate</code> go along and call each other in the bundle as they do here. A script that calls two templates comes to 20 MB, starts and ends in 0.3 s and peaks at 87 MB, where the old way took 189 MB, 4.3 s and 430 MB. The pane ends on the bundle's path, its size and the exact <code>java -jar</code> line, with <strong>Copy</strong>. <strong>Script</strong> keeps the old way, the text with the compiler beside it. A script that doesn't compile is refused with its errors and nothing is written. See <a href="tcVersions.html#exporting">Exporting a script</a>.</p>
      </Section>

      <Section>
        <h3 id="minimal-resources">Resources for every run</h3>
        <p>Each run ends with what it used: memory and its peak, heap, CPU time and ONNX Runtime calls, then the sessions left open. <strong>Recent runs</strong> shows a short form of the same line, and background templates print it too. A background template's line doesn't count its own run, or the runs that hold it, among the sessions left open.</p>
        <CodeBox label="Output">
          <Code>{`Resources: memory 1.20 GB, peak 1.40 GB, 180.0 MB more than before · heap 340.0 MB of 4.00 GB · cpu 2.10 s · ort 12 runs in 640 ms · sessions 3 opened, 2 closed, 1 still open
Still open: web-ample #3 (static search)`}</Code>
        </CodeBox>
        <p>The Models page, <strong>Sessions</strong> tab, has a <strong>Scripts</strong> section too: each script and template that ran, what it holds, its answers, its CPU and what it allocated; while main.kts runs, what its meter reads so far is under it.</p>
        <p>Every session's row has a resources line under it, in file sizes, since ONNX Runtime doesn't say what it holds: a model session its head and its encoder (<code>head 9 KB · encoder 415.6 MB, shared by 3 · 12 ms a run · last used 3s ago</code>; the encoder is named once with how many share it), a package its jar, a bare ONNX session its file, a group the sum of its heads, and a background template what its meter reads right now (<code>memory 1.20 GB, peak 1.40 GB · heap 340.0 MB of 4.00 GB · cpu 2.10 s · ort 12 runs in 640 ms</code>). Over the rows, a totals line: what the process holds, how much of that is the encoders, the heap against its limit, and how many sessions are open and what they weigh together (<code>Process 1.85 GB, of which encoders 415.6 MB · heap 340.0 MB of 4.00 GB · 20 sessions weigh 436.0 MB</code>). See <a href="sessionResources.html#see-what-a-script-uses">Running sessions</a>.</p>
      </Section>

      <Section>
        <h3 id="model-troubleshoot">Modules that miss something are refused</h3>
        <p><code>initModel</code> no longer opens a model or package that lacks something. It stops before anything opens and names what is missing: an encoder file, a head, labels that don't match, or a package config still holding its template. The same check backs the requirements list on the Models page. See <a href="sessionResources.html">Running sessions</a>.</p>
      </Section>
    </>
  );
}
