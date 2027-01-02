import { Code, CodeBox, Entry, Section, Table } from "../../components/index.js";

export const title = "Converting a model";
export const description = "convertModel and initModelOptimized: ONNX, .pt2, .pt and GGUF to ExecuTorch and CoreML, or compiled by AOTInductor";

/** The sections the side menu lists under the page */
export const sections = [
  ["conversions-top", "convertModel"],
  ["conversions-to", "From what, to what"],
  ["conversions-gguf", "GGUF to .pte"],
  ["conversions-text", "Text from ONNX and .pt"],
  ["conversions-memory", "Memory"],
  ["conversions-bounded", "A big model, bounded"],
  ["conversions-result", "Result and options"],
];

export default function LibraryConversions() {
  return (
    <>
      <Section id="conversions-top">
        <h1>Converting a model</h1>
        <p><code>initModelOptimized</code> converts what it opens when it has to. <code>convertModel</code> only makes the file, to keep or to take elsewhere, and checks it before you get it.</p>
        <p>The first conversion makes a <code>.pte</code> for ExecuTorch, with its weights in a <code>.ptd</code>. The second makes a CoreML model, on a Mac.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import java.io.File
import vektor.convert
import vektor.floats
import vektor.withInterpreter

withInterpreter {
    val pte = convertModel(File("head.onnx"), convert.PTE, output = File("out"))
    println(pte.files.map { it.name })
    val coreml = convertModel(File("head.onnx"), convert.MLPACKAGE, output = File("out"))

    initModelOptimized(pte.file).use { println(it.run(FloatArray(512) { i -> i / 512f }).values.first().floats().toList()) }
    initModel(coreml.file).use { println(it.run(FloatArray(512) { i -> i / 512f }).values.first().floats().toList()) }
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`[head.pte, head.ptd, head.meta.json]
[1.2368483E-4, 0.99987626]
[1.2141466E-4, 1.0]`}</Code>
        </CodeBox>
      </Section>

      <Section id="conversions-to">
        <h2>From what, to what</h2>
        <Table>
          <thead><tr><th><code>to</code></th><th>What it is</th><th>From</th><th>Opens with</th></tr></thead>
          <tbody>
            <tr><td><code>convert.PTE</code></td><td>ExecuTorch, its weights in <code>.ptd</code> files beside it</td><td>ONNX, <code>.pt2</code>, <code>.pt</code>, GGUF</td><td><code>initModelOptimized</code></td></tr>
            <tr><td><code>convert.PT2</code></td><td>A PyTorch ExportedProgram, the step on the way</td><td>ONNX, <code>.pt</code>, GGUF</td><td>nothing: convert it on</td></tr>
            <tr><td><code>convert.MLPACKAGE</code></td><td>CoreML, on a Mac</td><td>ONNX, <code>.pt2</code>, <code>.pt</code>, GGUF</td><td><code>initModel</code></td></tr>
            <tr><td><code>convert.AOTI</code></td><td>A <code>.pt2</code> package compiled for this machine by <a href="https://docs.pytorch.org/docs/stable/user_guide/torch_compiler/torch.compiler_aot_inductor.html">AOTInductor</a>, the ahead-of-time compiler of PyTorch's TorchInductor; it runs on LibTorch</td><td>ONNX, <code>.pt2</code>, <code>.pt</code>, GGUF</td><td><code>initModel</code></td></tr>
          </tbody>
        </Table>
        <p>A <code>.pt</code> is TorchScript, from <code>torch.jit.save</code>. It says no image size: give <code>inputShape</code>, else it is 224. One from <code>torch.save</code> has only weights and is refused.</p>
        <p>A program imports them with <code>import vektor.convert</code>, in Java too; a <code>main.kts</code> needs no import.</p>
        <p>Without <code>output</code> the file is kept in <code>AMP/models/&lt;type&gt;/&lt;name&gt;</code> and made again only when its source changed. The first conversion needs the converters: <a href="install.html#converters">Install</a> says how to get them.</p>
      </Section>

      <Section id="conversions-gguf">
        <h2>GGUF to .pte</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`withInterpreter {
    val gemma = initModelOptimized(importFromHuggingFace("unsloth/gemma-3-270m-it-GGUF"))
    println(gemma.answer("What is the capital of France?"))
}`}</Code>
        </CodeBox>
        <p>It prints <code>The capital of France is Paris.</code> The two conversions, to <code>.pt2</code> and from there to <code>.pte</code>, are done for you, once.</p>
        <p><code>convertModel("name", convert.PTE)</code> or <code>convert.PT2</code> makes the file only. <code>MLPACKAGE</code> and <code>AOTI</code> make a text model that <code>initModel</code> opens:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.convert
import vektor.withInterpreter

withInterpreter {
    val smol = convertModel(File("SmolLM2-135M-Instruct-Q8_0.gguf"), convert.MLPACKAGE, output = File("out"))
    println(initModel(smol.file).answer("What is the capital of France?"))
}`}</Code>
        </CodeBox>
        <p>Those two are for small models, up to 1.5B parameters. The weights are in float, a text and its answer have 512 tokens (<code>sequenceLength</code> sets another number), and every token reads all of them again.</p>
        <p>The file opens as a text model from any folder, on its own or in another program: keep <code>tokenizer.json</code> and <code>config.json</code> beside it, as <code>convertModel</code> leaves them.</p>
        <p>Which families run and where one may fail: <a href="validModels.html#gguf-support">Valid models</a>. Three models in every format, timed: <a href="validModels.html#text-formats">the same model everywhere</a>.</p>
      </Section>

      <Section id="conversions-text">
        <h2>A text generator from ONNX or .pt</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.convert
import vektor.withInterpreter

withInterpreter {
    importFromHuggingFace("HuggingFaceTB/SmolLM2-135M-Instruct", "smol")
    val coreml = convertModel("smol", convert.MLPACKAGE)
    println(initModel(coreml.file).answer("What is the capital of France?"))
}`}</Code>
        </CodeBox>
        <p>An ONNX text generator hands its cache from one run to the next. A converted one has fixed sizes, so it goes without: it reads the whole text again for each token, and gives the scores of the next one only. A text and its answer have 512 tokens, or <code>sequenceLength</code>.</p>
        <p>So convert the GGUF when there is one: its <code>.pte</code> keeps the cache and 8-bit weights, and answers in 0.3 seconds where the one from ONNX takes 7 to 19. From ONNX alone, <code>MLPACKAGE</code> is the fastest on a Mac. For the same reason <code>initModelOptimized</code> leaves an ONNX text generator on ONNX Runtime, which is faster there.</p>
        <p>The full-precision <code>model.onnx</code> converts, with ONNX Runtime's own attention operators in it. The 4-bit files (<code>model_q4.onnx</code>) don't, and a merged decoder (<code>decoder_model_merged.onnx</code>) doesn't.</p>
        <p>A traced <code>.pt</code> of a text generator converts too, with its <code>config.json</code> and <code>tokenizer.json</code> beside it, and what comes out chats. It has 128 tokens unless <code>sequenceLength</code> says more. The <code>.pt</code> itself, opened with <code>initModel</code>, only writes a text on.</p>
      </Section>

      <Section id="conversions-memory">
        <h2>Memory</h2>
        <p>The weights stay on the disk while a <code>.pte</code> is made: in files of up to 1 GB, mapped as they are needed. It takes less memory for it, and some more time. The end is a small <code>.pte</code> and its weights in <code>name.ptd</code>, then <code>name.1.ptd</code>, <code>name.2.ptd</code> for a large model; keep them together.</p>
        <Table>
          <thead><tr><th>Qwen3 0.6B, most memory</th><th>Before</th><th>Now</th></tr></thead>
          <tbody>
            <tr><td>Reading the GGUF</td><td>4.5 GB</td><td>2.7 GB</td></tr>
            <tr><td>To <code>.pt2</code></td><td>4.0 GB</td><td>2.6 GB</td></tr>
            <tr><td>To <code>.pte</code></td><td>4.0 GB</td><td>1.7 GB</td></tr>
          </tbody>
        </Table>
        <p>When it runs, ExecuTorch packs the large layers once more, in memory, so a running model takes about the size of those. <code>initModelBounded</code> keeps them in a file instead.</p>
      </Section>

      <Section id="conversions-bounded">
        <h2>A model that is big for the machine</h2>
        <p><code>initModelBounded</code> opens a model as <code>initModelOptimized</code> does, and maps its packed weights from a file. The system drops them when another program needs the memory and reads them again. The answers are the same.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.initModelBounded

fun main() {
    initModelBounded("qwen3-8b").use { println(it.answer("What is a tide?")) }
}`}</Code>
        </CodeBox>
        <Table>
          <thead><tr><th>Qwen3 8B, 4 bits, M5 with 16 GB</th><th>Memory of its own while it answers</th><th>100 tokens</th></tr></thead>
          <tbody>
            <tr><td><code>initModelOptimized</code></td><td>5.4 GB</td><td>5.4 s</td></tr>
            <tr><td><code>initModelBounded</code></td><td>0.7 GB</td><td>5.3 s</td></tr>
          </tbody>
        </Table>
        <ul>
          <li>The first open writes the file, about as big as the program, hidden beside it in <code>AMP/models/ptdPte/name</code>. Later opens use it. It is made again when the program changes; deleting it only makes the next open slower.</li>
          <li>It shares its programs and checks with <code>initModelOptimized</code>: a model converted by one is not converted again by the other.</li>
          <li>A model of <code>modelBuilder</code> is opened bounded too, on ONNX Runtime. Its BERT encoder, nearly all of it, is mapped: a program with one took 141 MB in place of about 650, with the same scores. The file, 776 MB in <code>AMP/models/.packed</code>, serves every model on that encoder. Writing it the first time takes about 1 GB of memory for a few seconds.</li>
          <li>What it returns is always bounded. An imported model that runs on ONNX Runtime only, or a disk without room for the file, is refused with the reason.</li>
          <li>On a machine without memory for the weights, they are read from the disk for every token, which is slow.</li>
          <li>Converting a model the first time takes the memory in the table above. macOS and Linux.</li>
        </ul>
      </Section>

      <Section id="conversions-result">
        <h2>What you get, and options</h2>
        <Entry name="ConvertedModel">
          <p><code>file</code> is the model's file, <code>files</code> every file that belongs with it, <code>checks</code> how it was checked: <code>executorch matches onnxruntime on [[1, 512]]: 1 output, max diff 4.34e-19</code>.</p>
        </Entry>
        <Entry name="convertModel(what, to, output, inputShape, backend, dtype, sequenceLength)">
          <p><code>inputShape</code> and <code>sequenceLength</code> set the sizes a model leaves open, <code>dtype = "float16"</code> halves the weights, <code>backend</code> is ExecuTorch's (<code>"xnnpack"</code>). <a href="libraryApiConsole.html#call-convertmodel">The call</a></p>
        </Entry>
        <Entry title="When it can't">
          <p>It throws with the reason, and keeps no file that failed its check: an operator the target lacks, a GGUF that writes no text, a type that can't be made of that source.</p>
        </Entry>
      </Section>
    </>
  );
}
