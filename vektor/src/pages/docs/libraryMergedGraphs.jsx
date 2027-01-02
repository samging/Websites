import { Code, CodeBox, Entry, Section, Table } from "../../components/index.js";

export const title = "Merged graphs";
export const description = "Two ONNX models can be made into one file.";

/** The sections the side menu lists under the page */
export const sections = [
  ["how-redirect", "How a merge works"],
  ["make-redirect", "Make one"],
  ["view-redirect", "Look inside"],
  ["record-redirect", "The JSON record"],
  ["kotlin-redirect", "From a program"],
  ["debug-redirect", "Debug a merge"],
];

export default function LibraryMergedGraphs() {
  return (
    <>
      <Section id="libraryMergedGraphs-top">
        <h1 id="page-merged-graphs">Merged graphs</h1>
        <p>Two ONNX models can be made into one file. This page does it with two dummy models, small enough to work out by hand, then looks inside the result and breaks it on purpose.</p>
        <p>The files: <a href="../resources/dummy-merge/left.onnx" download="">left.onnx</a>, <a href="../resources/dummy-merge/right.onnx" download="">right.onnx</a>, <a href="../resources/dummy-merge/wrong.onnx" download="">wrong.onnx</a>, the merged <a href="../resources/dummy-merge/dummy-chain.onnx" download="">dummy-chain.onnx</a> with <a href="../resources/dummy-merge/dummy-chain.json" download="">dummy-chain.json</a>, and <a href="../resources/dummy-merge/dummy-parallel.onnx" download="">dummy-parallel.onnx</a> with <a href="../resources/dummy-merge/dummy-parallel.json" download="">dummy-parallel.json</a>. <a href="../resources/dummy-merge/make_dummy.py" download="">make_dummy.py</a> writes the first three; it needs the Python package <code>onnx</code>.</p>
      </Section>

      <Section id="how-redirect">
        <h2 id="how-a-merge-works">How a merge works</h2>
        <p>An ONNX file is a graph: operators, joined by the tensors one gives and the next takes. <code>left</code> turns four numbers into three, <code>right</code> turns three into two:</p>
        <svg className="graph-drawing" viewBox="0 0 500 222" width="500" role="img" aria-label="left.onnx turns x into features, right.onnx turns features into scores">
          <rect x="112" y="4" width="250" height="92" fill="none" stroke="var(--line)" strokeDasharray="5 4" />
          <text x="122" y="23" fill="var(--muted)">left.onnx</text>
          <text x="55" y="49" textAnchor="middle" fill="var(--font-color)">x</text>
          <text x="55" y="76" textAnchor="middle" fill="var(--muted)">[1, 4]</text>
          <path d="M10 58H123" stroke="var(--muted)" fill="none" />
          <path d="M122 54L130 58L122 62Z" fill="var(--muted)" />
          <rect x="130" y="38" width="92" height="40" fill="var(--panel)" stroke="var(--link)" />
          <text x="176" y="63" textAnchor="middle" fill="var(--font-color)">Gemm</text>
          <path d="M222 58H245" stroke="var(--muted)" fill="none" />
          <path d="M244 54L252 58L244 62Z" fill="var(--muted)" />
          <rect x="252" y="38" width="92" height="40" fill="var(--panel)" stroke="var(--link)" />
          <text x="298" y="63" textAnchor="middle" fill="var(--font-color)">Relu</text>
          <path d="M344 58H467" stroke="var(--muted)" fill="none" />
          <path d="M466 54L474 58L466 62Z" fill="var(--muted)" />
          <text x="404" y="49" textAnchor="middle" fill="var(--font-color)">features</text>
          <text x="404" y="76" textAnchor="middle" fill="var(--muted)">[1, 3]</text>
          <rect x="112" y="122" width="250" height="92" fill="none" stroke="var(--line)" strokeDasharray="5 4" />
          <text x="122" y="141" fill="var(--muted)">right.onnx</text>
          <text x="55" y="167" textAnchor="middle" fill="var(--font-color)">features</text>
          <text x="55" y="194" textAnchor="middle" fill="var(--muted)">[1, 3]</text>
          <path d="M10 176H123" stroke="var(--muted)" fill="none" />
          <path d="M122 172L130 176L122 180Z" fill="var(--muted)" />
          <rect x="130" y="156" width="92" height="40" fill="var(--panel)" stroke="#d2a8ff" />
          <text x="176" y="181" textAnchor="middle" fill="var(--font-color)">Gemm</text>
          <path d="M222 176H245" stroke="var(--muted)" fill="none" />
          <path d="M244 172L252 176L244 180Z" fill="var(--muted)" />
          <rect x="252" y="156" width="92" height="40" fill="var(--panel)" stroke="#d2a8ff" />
          <text x="298" y="181" textAnchor="middle" fill="var(--font-color)">Softmax</text>
          <path d="M344 176H467" stroke="var(--muted)" fill="none" />
          <path d="M466 172L474 176L466 180Z" fill="var(--muted)" />
          <text x="404" y="167" textAnchor="middle" fill="var(--font-color)">scores</text>
          <text x="404" y="194" textAnchor="middle" fill="var(--muted)">[1, 2]</text>
        </svg>
        <p>Take <code>x = [1, 2, 3, 4]</code>. The weights in <code>make_dummy.py</code> were chosen so it can be followed by hand:</p>
        <Table>
          <thead>
            <tr><th>Model</th><th>Operator</th><th>What it does</th><th>Result</th></tr>
          </thead>
          <tbody>
            <tr><td>left</td><td>Gemm</td><td>times the weights, plus the bias</td><td>[3, -1, 2.5]</td></tr>
            <tr><td>left</td><td>Relu</td><td>negatives become 0</td><td>[3, 0, 2.5], the <code>features</code></td></tr>
            <tr><td>right</td><td>Gemm</td><td>times the weights, plus the bias</td><td>[0.5, 1.5]</td></tr>
            <tr><td>right</td><td>Softmax</td><td>shares that add up to 1</td><td>[0.2689, 0.7311], the <code>scores</code></td></tr>
          </tbody>
        </Table>
        <h3 id="a-chain">A chain</h3>
        <p>What <code>left</code> gives is wired into what <code>right</code> takes. <code>features</code> is no longer an output: it is a tensor inside the graph, so the merged model takes <code>x</code> and gives the scores in one call.</p>
        <svg className="graph-drawing" viewBox="0 0 810 100" width="810" role="img" aria-label="In the chain the output of left feeds the input of right inside one graph">
          <rect x="112" y="4" width="560" height="92" fill="none" stroke="var(--line)" strokeDasharray="5 4" />
          <text x="122" y="23" fill="var(--muted)">dummy-chain.onnx</text>
          <text x="55" y="49" textAnchor="middle" fill="var(--font-color)">x</text>
          <text x="55" y="76" textAnchor="middle" fill="var(--muted)">[1, 4]</text>
          <path d="M10 58H123" stroke="var(--muted)" fill="none" />
          <path d="M122 54L130 58L122 62Z" fill="var(--muted)" />
          <rect x="130" y="38" width="92" height="40" fill="var(--panel)" stroke="var(--link)" />
          <text x="176" y="63" textAnchor="middle" fill="var(--font-color)">Gemm</text>
          <path d="M222 58H245" stroke="var(--muted)" fill="none" />
          <path d="M244 54L252 58L244 62Z" fill="var(--muted)" />
          <rect x="252" y="38" width="92" height="40" fill="var(--panel)" stroke="var(--link)" />
          <text x="298" y="63" textAnchor="middle" fill="var(--font-color)">Relu</text>
          <path d="M344 58H433" stroke="var(--muted)" fill="none" />
          <path d="M432 54L440 58L432 62Z" fill="var(--muted)" />
          <text x="404" y="49" textAnchor="middle" fill="var(--font-color)">features</text>
          <text x="404" y="76" textAnchor="middle" fill="var(--muted)">[1, 3]</text>
          <rect x="440" y="38" width="92" height="40" fill="var(--panel)" stroke="#d2a8ff" />
          <text x="486" y="63" textAnchor="middle" fill="var(--font-color)">Gemm</text>
          <path d="M532 58H555" stroke="var(--muted)" fill="none" />
          <path d="M554 54L562 58L554 62Z" fill="var(--muted)" />
          <rect x="562" y="38" width="92" height="40" fill="var(--panel)" stroke="#d2a8ff" />
          <text x="608" y="63" textAnchor="middle" fill="var(--font-color)">Softmax</text>
          <path d="M654 58H783" stroke="var(--muted)" fill="none" />
          <path d="M782 54L790 58L782 62Z" fill="var(--muted)" />
          <text x="730" y="49" textAnchor="middle" fill="var(--font-color)">m2_scores</text>
          <text x="730" y="76" textAnchor="middle" fill="var(--muted)">[1, 2]</text>
        </svg>
        <h3 id="side-by-side">Side by side</h3>
        <p>With <code>--parallel</code> nothing is wired. The two graphs share a file and a call, and each keeps its input and output:</p>
        <svg className="graph-drawing" viewBox="0 0 500 186" width="500" role="img" aria-label="Side by side both graphs keep their own input and output in one file">
          <rect x="112" y="4" width="250" height="178" fill="none" stroke="var(--line)" strokeDasharray="5 4" />
          <text x="122" y="23" fill="var(--muted)">dummy-parallel.onnx</text>
          <text x="55" y="49" textAnchor="middle" fill="var(--font-color)">x</text>
          <text x="55" y="76" textAnchor="middle" fill="var(--muted)">[1, 4]</text>
          <path d="M10 58H123" stroke="var(--muted)" fill="none" />
          <path d="M122 54L130 58L122 62Z" fill="var(--muted)" />
          <rect x="130" y="38" width="92" height="40" fill="var(--panel)" stroke="var(--link)" />
          <text x="176" y="63" textAnchor="middle" fill="var(--font-color)">Gemm</text>
          <path d="M222 58H245" stroke="var(--muted)" fill="none" />
          <path d="M244 54L252 58L244 62Z" fill="var(--muted)" />
          <rect x="252" y="38" width="92" height="40" fill="var(--panel)" stroke="var(--link)" />
          <text x="298" y="63" textAnchor="middle" fill="var(--font-color)">Relu</text>
          <path d="M344 58H467" stroke="var(--muted)" fill="none" />
          <path d="M466 54L474 58L466 62Z" fill="var(--muted)" />
          <text x="404" y="49" textAnchor="middle" fill="var(--font-color)">features</text>
          <text x="404" y="76" textAnchor="middle" fill="var(--muted)">[1, 3]</text>
          <text x="55" y="131" textAnchor="middle" fill="var(--font-color)">m2_features</text>
          <text x="55" y="158" textAnchor="middle" fill="var(--muted)">[1, 3]</text>
          <path d="M10 140H123" stroke="var(--muted)" fill="none" />
          <path d="M122 136L130 140L122 144Z" fill="var(--muted)" />
          <rect x="130" y="120" width="92" height="40" fill="var(--panel)" stroke="#d2a8ff" />
          <text x="176" y="145" textAnchor="middle" fill="var(--font-color)">Gemm</text>
          <path d="M222 140H245" stroke="var(--muted)" fill="none" />
          <path d="M244 136L252 140L244 144Z" fill="var(--muted)" />
          <rect x="252" y="120" width="92" height="40" fill="var(--panel)" stroke="#d2a8ff" />
          <text x="298" y="145" textAnchor="middle" fill="var(--font-color)">Softmax</text>
          <path d="M344 140H467" stroke="var(--muted)" fill="none" />
          <path d="M466 136L474 140L466 144Z" fill="var(--muted)" />
          <text x="404" y="131" textAnchor="middle" fill="var(--font-color)">m2_scores</text>
          <text x="404" y="158" textAnchor="middle" fill="var(--muted)">[1, 2]</text>
        </svg>
        <p>Both models have tensors called <code>features</code>, <code>weights</code> and <code>bias</code>, and a graph can't have two of one name. So everything of the second model gets the prefix <code>m2_</code>. That is why the output is <code>m2_scores</code>.</p>
      </Section>

      <Section id="make-redirect">
        <h2 id="make-one">Make one</h2>
        <p>In the folder with the downloaded files:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`mkdir out
vektor onnx merge left.onnx right.onnx -o out/dummy-chain.onnx
vektor onnx merge left.onnx right.onnx -o out/dummy-parallel.onnx --parallel`}</Code>
        </CodeBox>
        <p>Vektor first runs each model on ExecuTorch, then the merged one, and writes nothing if one fails. The chain ends with:</p>
        <CodeBox label="Output">
          <Code>{`  features -> features of right.onnx
…/out/dummy-chain.onnx: 4 operators, runs on ExecuTorch with initModelOptimized
  inputs   x float[1, 4]
  outputs  m2_scores float[1, 2]
  record   …/out/dummy-chain.json: left, right
  model    'dummy-chain' in model list and group list; initModel("dummy-chain") opens it, group check dummy-chain checks it`}</Code>
        </CodeBox>
        <p>The first line is the wire. The last says the graph was put into Models as well, where <code>initModel</code> finds it by name.</p>
      </Section>

      <Section id="view-redirect">
        <h2 id="look-inside">Look inside</h2>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor onnx view left.onnx
vektor group graph dummy-chain`}</Code>
        </CodeBox>
        <p>The first command takes a file, the second a merged graph by its name.</p>
        <p>Netron draws the graph in your browser, from your machine only, until <code>ctrl-c</code>. Things to try:</p>
        <ul>
          <li>Click a <code>Gemm</code> to see its weights and bias</li>
          <li>In <code>dummy-chain</code>, find the second <code>Gemm</code>: its input is the <code>Relu</code>'s output, and its weights are called <code>m2_weights</code></li>
          <li>Open <code>dummy-parallel</code>: two separate columns, with nothing between them</li>
        </ul>
        <p>You can also drop a file into <a href="https://netron.app">netron.app</a>.</p>
      </Section>

      <Section id="record-redirect">
        <h2 id="the-json-record">The JSON record</h2>
        <p>The graph doesn't remember what it was made of. The <code>.json</code> beside it does. This is the part about <code>right</code>, from the chain:</p>
        <CodeBox label="dummy-chain.json">
          <Code lang="json">{`"right": {
    "file": "/tmp/dummy-merge/right.onnx",
    "sha256": "3047b1c5d1311297d12a7937beec220023e1e38b4d85ab2a46781dcb59d2bbda",
    "bytes": 238,
    "initModelOptimized": "executorch",
    "order": 2,
    "prefix": "m2_",
    "nodes": { "first": 2, "count": 2 },
    "inputs": {
        "features": { "name": null, "type": "float[1, 3]", "from": { "model": "left", "output": "features" } }
    },
    "outputs": {
        "scores": { "name": "m2_scores", "type": "float[1, 2]" }
    },
    "debugParams": { "one": [] },
    "checkRules": {}
}`}</Code>
        </CodeBox>
        <Table>
          <thead>
            <tr><th>Key</th><th>Meaning</th></tr>
          </thead>
          <tbody>
            <tr><td><code>sha256</code>, <code>bytes</code></td><td>A fingerprint of the file that was merged. One changed byte gives another</td></tr>
            <tr><td><code>order</code>, <code>prefix</code></td><td>It came second, so its names start with <code>m2_</code>. The first model's prefix is empty</td></tr>
            <tr><td><code>nodes</code></td><td>Where its operators are: 2 of them, from number 2 on, counting from 0</td></tr>
            <tr><td><code>name</code></td><td>What the input or output is called in the merged graph. <code>null</code>: it was wired inside, and can't be fed or read from outside</td></tr>
            <tr><td><code>type</code></td><td>What the model's ONNX file declares, noted when it was merged. Changing it here changes nothing: ONNX Runtime holds the model to its own file</td></tr>
            <tr><td><code>from</code>, <code>to</code></td><td>The other end of the wire. <code>left</code>'s <code>features</code> has the <code>to</code> that matches this <code>from</code></td></tr>
            <tr><td><code>initModelOptimized</code></td><td>What it ran on when it was merged</td></tr>
            <tr><td><code>debugParams</code></td><td>Inputs you write, for <a href="#debug-params">group debug</a></td></tr>
            <tr><td><code>checkRules</code></td><td>Rules you write, for <a href="#check-rules">group check</a></td></tr>
          </tbody>
        </Table>
        <p>In <code>dummy-parallel.json</code> the same input has <code>"name": "m2_features"</code> and no <code>from</code>. <code>vektor group info dummy-chain</code> prints the record in short:</p>
        <CodeBox label="Output">
          <Code>{`dummy-chain: 2 models merged one after another, 2026-12-25
  file: …/models/onnx/dummy-chain/dummy-chain.onnx, 2 KB, 4 operators, ran on executorch
  inputs: x float[1, 4]
  outputs: m2_scores float[1, 2]
  left: …/left.onnx, SHA-256 8060d0d4453a
    input x: x
    output features: into the next
  right: …/right.onnx, SHA-256 3047b1c5d131
    input features: from features of left
    output scores: m2_scores`}</Code>
        </CodeBox>
      </Section>

      <Section id="kotlin-redirect">
        <h2 id="from-a-program">From a program</h2>
        <p>Merging and checking are commands of <code>vektor</code>. The library has no function for them. The merged graph itself is a model as any other. This program asks it, then runs the two models one after another and compares:</p>
        <p><code>features</code> is what the merged graph no longer shows.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import java.io.File
import vektor.withInterpreter

fun main() {
    val x = floatArrayOf(1f, 2f, 3f, 4f)

    val whole = withInterpreter {
        val merged = initModel("dummy-chain")
        println("takes \${merged.inputs}, gives \${merged.outputs}")
        merged.run(mapOf("x" to x))["m2_scores"]
    }

    val apart = withInterpreter {
        val features = initModel(File("left.onnx")).run(mapOf("x" to x)).getValue("features")
        println(features)
        initModel(File("right.onnx")).run(mapOf("features" to features))["scores"]
    }

    println(whole)
    println(apart)
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`takes [x float32 [1, 4]], gives [m2_scores float32 [1, 2]]
features float32 [1, 3]: 3.0, 0.0, 2.5
m2_scores float32 [1, 2]: 0.26894143, 0.7310586
scores float32 [1, 2]: 0.26894143, 0.7310586`}</Code>
        </CodeBox>
        <p>The same numbers both ways, and the ones worked out by hand. Running the parts is also how to see a tensor the chain hides, such as <code>features</code>. <a href="firstRun.html#project-redirect">First program</a> has the build for a program like this.</p>
      </Section>

      <Section id="debug-redirect">
        <h2 id="debug-a-merge">Debug a merge</h2>
        <h3 id="is-it-still-right">Is it still right?</h3>
        <p><code>vektor group check</code> does what the program above did, on made-up input, and checks the files by the record:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor group check dummy-chain`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`dummy-chain: …/models/onnx/dummy-chain/dummy-chain.onnx
  ok      the merged file is the one its record names
  ok      left: the file that was merged
  unsure  left: it did not come from the Hub: no source.json in AMP/models says where it is from
  ok      right: the file that was merged
  unsure  right: it did not come from the Hub: no source.json in AMP/models says where it is from
  ok      right: scores is the same from the merged graph
'dummy-chain' holds up`}</Code>
        </CodeBox>
        <Table>
          <thead>
            <tr><th>Line</th><th>Meaning</th></tr>
          </thead>
          <tbody>
            <tr><td><code>ok</code></td><td>Tested, and it holds</td></tr>
            <tr><td><code>unsure</code></td><td>Nothing to test it by. These two were made by a script, so there is no Hugging Face version to compare with. It doesn't fail the check</td></tr>
            <tr><td><code>wrong</code></td><td>Tested, and it doesn't hold. The check fails, with exit code 1</td></tr>
          </tbody>
        </Table>
        <h3 id="debug-params">See what goes over each wire</h3>
        <p>Write inputs into the record, in the model they are for. <code>vektor group info dummy-chain</code> says where the graph is; its <code>.json</code> is beside it. In <code>left</code>:</p>
        <CodeBox label="dummy-chain.json">
          <Code lang="json">{`"debugParams": { "one": [[1, 2, 3, 4]] }`}</Code>
        </CodeBox>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor group debug --paramsFrom one --on dummy-chain`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`dummy-chain on debugParams "one"
  left
    in   x float32 [1, 4]: 1.0, 2.0, 3.0, 4.0  (debugParams one)
    out  features float32 [1, 3]: 3.0, 0.0, 2.5
  right
    in   features float32 [1, 3]: 3.0, 0.0, 2.5  (features of left)
    out  scores float32 [1, 2]: 0.26894143, 0.7310586
  merged graph
    ok     right: scores is the same from the merged graph`}</Code>
        </CodeBox>
        <ul>
          <li>A set is a list, one value for each input in the record's order, or an object: <code>{`{ "x": [1, 2, 3, 4] }`}</code>. For an image, a value may be a picture's path</li>
          <li>What a set leaves out comes over its wire, else it is made up. <code>[]</code>, as the merge writes it, makes up all of it</li>
          <li>Given to <code>right</code>, a set takes the place of what <code>left</code> gives, so you can try <code>right</code> alone</li>
          <li>Without <code>--paramsFrom</code> every set runs. NaN and infinite values are pointed out where they first show</li>
        </ul>
        <p>A matrix works too, a list of rows: <code>{`"one": [[[1, 2, 3, 4], [5, 6, 7, 8]]]`}</code>. A model that takes one row, such as <code>float[1, 4]</code>, is run on each of them, and the rows are shown under each other:</p>
        <CodeBox label="Output">
          <Code>{`dummy-chain on debugParams "one"
  left
    in   x float32 [2, 4]:  (debugParams one)
           1.0, 2.0, 3.0, 4.0
           5.0, 6.0, 7.0, 8.0
    out  features float32 [2, 3]:
           3.0, 0.0, 2.5
           11.0, 0.0, 4.5`}</Code>
        </CodeBox>
        <h3 id="debug-library">Debug it from a program</h3>
        <p><code>debug</code> gives the same as an object. In a script it needs no import:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.debug

fun main() {
    val seen = debug(params = "one", groupedGraph = "dummy-chain")
    println(seen)
    check(seen.passed) { seen.problems }
    println(seen["left"].gave.getValue("features"))
}`}</Code>
        </CodeBox>
        <ul>
          <li>Printed, it is what <code>group debug</code> shows. <code>problems</code> says what went wrong, a line each, and <code>["left"]</code> has what that model was <code>given</code> and <code>gave</code></li>
          <li>The files are first held against the SHA-256 in the record. A model that moved is found in <code>AMP/models</code> by it; one that changed is an <code>IllegalStateException</code>. Merging again with <code>--overwrite</code> writes the new SHA-256</li>
          <li>A merged file somewhere else goes as a <code>File</code>: <code>debug("one", File("out/dummy-chain.onnx"))</code></li>
        </ul>
        <h3 id="check-rules">Your own rules</h3>
        <p><code>group check</code> also holds a model's outputs to rules you write into the record. In <code>right</code>:</p>
        <CodeBox label="dummy-chain.json">
          <Code lang="json">{`"checkRules": {
    "a probability": { "output": "scores", "min": 0, "max": 1, "sum": 1 },
    "the second wins": { "params": "one", "argmax": 0 }
}`}</Code>
        </CodeBox>
        <CodeBox label="Output of vektor group check dummy-chain">
          <Code>{`  ok      right: your rule "a probability"
  wrong   right: your rule "the second wins": scores is largest at 1, not 0
'dummy-chain' has 1 thing wrong, above`}</Code>
        </CodeBox>
        <Table>
          <thead>
            <tr><th>Key</th><th>What must hold</th></tr>
          </thead>
          <tbody>
            <tr><td><code>min</code>, <code>max</code></td><td>Every value is in between</td></tr>
            <tr><td><code>sum</code>, <code>argmax</code></td><td>Each row adds up to it, is largest at that position, counted from 0</td></tr>
            <tr><td><code>shape</code></td><td>The sizes, <code>null</code> for any</td></tr>
            <tr><td><code>equals</code></td><td>The values themselves</td></tr>
            <tr><td><code>tolerance</code></td><td>How far off <code>sum</code> and <code>equals</code> may be, 0.001 unless given</td></tr>
            <tr><td><code>output</code>, <code>params</code></td><td>Which output, not needed when there is one; which <code>debugParams</code> to run on, else made-up input</td></tr>
          </tbody>
        </Table>
        <p>Both stay when you merge again with <code>--overwrite</code>.</p>
        <h3 id="break-it">Break it on purpose</h3>
        <Entry title="Shapes that don't fit">
          <p><code>wrong.onnx</code> is <code>right</code>, but it wants five features. <code>vektor onnx merge left.onnx wrong.onnx -o out/no.onnx</code> ends with the line below and writes nothing. View both files and compare the output of one with the input of the other.</p>
          <CodeBox label="Output">
            <Code>{`Not merged: features float[1, 3] can't feed features float[1, 5] of wrong.onnx: their shapes differ`}</Code>
          </CodeBox>
        </Entry>
        <Entry title="A wire Vektor can't guess">
          <p>Names that match are wired, else what fits by type and shape. When that isn't clear, say it: <code>--map output=input</code>, here <code>--map features=features</code>. A name that isn't there is answered with those that are:</p>
          <CodeBox label="Output">
            <Code>{`Not merged: nope=features names no output and input. Outputs: features float[1, 3]. Inputs of right.onnx: features float[1, 3]`}</Code>
          </CodeBox>
        </Entry>
        <Entry title="A model that changed">
          <p>Add one byte to <code>left.onnx</code>, with <code>printf x {'>'}{'>'} left.onnx</code>, and check again. The merged graph still works, but it can no longer be shown to be made of this file:</p>
          <CodeBox label="Output">
            <Code>{`  ok      the merged file is the one its record names
  wrong   left: …/left.onnx has changed since it was merged, and no model of AMP is the one that was
  ok      right: the file that was merged
  wrong   not compared with its models: 'left' isn't there to compare with`}</Code>
          </CodeBox>
          <p>Download <code>left.onnx</code> again and it holds up.</p>
        </Entry>
        <Entry title="A model that is gone">
          <p>The downloaded <code>dummy-chain.json</code> names files in <code>/tmp/dummy-merge</code>, where the dummies were merged. After <code>vektor group import dummy-chain.onnx</code> the graph opens, but <code>group check</code> says <code>left.onnx is gone</code>. Put <code>left.onnx</code> and <code>right.onnx</code> in that folder, or merge them yourself.</p>
        </Entry>
        <h3 id="sizes-and-weights">Image sizes and graphs with no weights</h3>
        <Entry title="Models that want images of different sizes">
          <p><code>mobilevit-xx-small</code> takes 256 pixels and <code>mobilenet_v2_1.0_224</code> takes 224. The merge reads each size from the model's own configs and notes it in the merged graph, so each input is converted with its own:</p>
          <CodeBox label="Output">
            <Code>{`inputs pixel_values float32 [1, 3, 256, 256], m2_pixel_values float32 [1, 3, 224, 224]`}</Code>
          </CodeBox>
          <p>With <code>--share-inputs</code> there is one image for both, and it has the size of the first model that says one.</p>
        </Entry>
        <Entry title="A graph with no weights">
          <p>A graph that is only a <code>Softmax</code> merges as any other. It has no weights, so its <code>.ptd</code> holds one byte that nothing reads: ExecuTorch wants the file to be there.</p>
        </Entry>
        <p>Every option of the commands is in <a href="gettingStarted-serve-a-model.html#onnx-graphs">See and merge ONNX graphs</a>.</p>
      </Section>
    </>
  );
}
