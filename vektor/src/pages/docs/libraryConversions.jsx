import { Code, CodeBox, Entry, Section, Table } from "../../components/index.js";

export const title = "Converting a model";
export const description = "convertMod and initModOptim: ONNX, .pt2 and GGUF to ExecuTorch, CoreML and AOTInductor";

/** The sections the side menu lists under the page */
export const sections = [
  ["conversions-top", "convertMod"],
  ["conversions-to", "From what, to what"],
  ["conversions-gguf", "GGUF to .pte"],
  ["conversions-memory", "Memory"],
  ["conversions-result", "Result and options"],
];

export default function LibraryConversions() {
  return (
    <>
      <Section id="conversions-top">
        <h1>Converting a model</h1>
        <p><code>initModOptim</code> converts what it opens when it has to. <code>convertMod</code> only makes the file, to keep or to take elsewhere, and checks it before you get it.</p>
        <p>The first conversion makes a <code>.pte</code> for ExecuTorch, with its weights in a <code>.ptd</code>. The second makes a CoreML model, on a Mac.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.withInterpreter

withInterpreter {
    val pte = convertMod("head.onnx", "pte", output = "out/")
    println(pte.files.map { it.name })
    val coreml = convertMod("head.onnx", "mlpackage", output = "out/")

    initModOptim(pte.path).use { println(it.run(FloatArray(512) { i -> i / 512f })) }
    initMod(coreml.path).use { println(it.run(FloatArray(512) { i -> i / 512f })) }
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`[head.pte, head.ptd, head.meta.json]
{scores=scores float32 [1, 2]: 1.2368483E-4, 0.99987626}
{softmax=softmax float32 [1, 2]: 1.2141466E-4, 1.0}`}</Code>
        </CodeBox>
      </Section>

      <Section id="conversions-to">
        <h2>From what, to what</h2>
        <Table>
          <thead><tr><th><code>to</code></th><th>What it is</th><th>From</th><th>Opens with</th></tr></thead>
          <tbody>
            <tr><td><code>"pte"</code></td><td>ExecuTorch, its weights in <code>.ptd</code> files beside it</td><td>ONNX, <code>.pt2</code>, GGUF</td><td><code>initModOptim</code></td></tr>
            <tr><td><code>"pt2"</code></td><td>A PyTorch ExportedProgram, the step on the way</td><td>ONNX, GGUF</td><td>nothing: convert it on</td></tr>
            <tr><td><code>"mlpackage"</code></td><td>CoreML, on a Mac</td><td>ONNX, <code>.pt2</code></td><td><code>initMod</code></td></tr>
            <tr><td><code>"aoti"</code></td><td>AOTInductor, compiled for this machine</td><td>ONNX</td><td><code>initMod</code></td></tr>
          </tbody>
        </Table>
        <p>Without <code>output</code> the file is kept in <code>AMP/models/&lt;type&gt;/&lt;name&gt;</code> and made again only when its source changed. The first conversion needs the converters: <a href="install.html#converters">Install</a> says how to get them.</p>
      </Section>

      <Section id="conversions-gguf">
        <h2>GGUF to .pte</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`withInterpreter {
    val gemma = initModOptim(huggingFace("unsloth/gemma-3-270m-it-GGUF"))
    println(gemma.answer("What is the capital of France?"))
}`}</Code>
        </CodeBox>
        <p>It prints <code>The capital of France is Paris.</code> The two conversions, to <code>.pt2</code> and from there to <code>.pte</code>, are done for you, once.</p>
        <p><code>convertMod("name", "pte")</code> or <code>"pt2"</code> makes the file only. Which families run and where one may fail: <a href="validModels.html#gguf-support">Valid models</a>.</p>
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
        <p>When it runs, the <code>.ptd</code> files are mapped too, not read whole. ExecuTorch still repacks the large layers into memory of its own, so a running model takes about the size of those.</p>
      </Section>

      <Section id="conversions-result">
        <h2>What you get, and options</h2>
        <Entry name="ConvertedModel">
          <p><code>path</code> is the model's file, <code>files</code> every file that belongs with it, <code>checks</code> how it was checked: <code>executorch matches onnxruntime on [[1, 512]]: 1 output, max diff 4.34e-19</code>.</p>
        </Entry>
        <Entry name="convertMod(what, to, output, inputShape, backend, dtype, sequenceLength)">
          <p><code>inputShape</code> and <code>sequenceLength</code> set the sizes a model leaves open, <code>dtype = "float16"</code> halves the weights, <code>backend</code> is ExecuTorch's (<code>"xnnpack"</code>). <a href="libraryApiConsole.html#call-convertmod">The call</a></p>
        </Entry>
        <Entry title="When it can't">
          <p>It throws with the reason, and keeps no file that failed its check: an operator the target lacks, a GGUF that writes no text, a type that can't be made of that source.</p>
        </Entry>
      </Section>
    </>
  );
}
