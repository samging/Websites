import { Entry, Section, Table } from "../../components/index.js";

export const title = "CLI Reference";

/** The sections the side menu lists under the page */
export const sections = [
  ["cli-commands-redirect", "CLI commands"],
  ["scripting-api-redirect", "Scripting API"],
  ["exit-statuses-redirect", "Exit Statuses"],
  ["internal-jdk-redirect", "Internal JDK Interpreter"],
];

export default function Template() {
  return (
    <>
      <Section>
        <h1 id="cli-reference">CLI Reference</h1>
      </Section>

      <Section id="cli-commands-redirect">
        <h2 id="cli-commands-2">CLI commands</h2>
        <br />
        <Entry name="model">
          <p><code>list</code>, <code>build {'<'}csv{'>'} --name n [--test csv]</code>, <code>validate {'<'}n{'>'}</code>, <code>metric {'<'}n{'>'} [--last] [--file]</code>, <code>serve {'<'}n{'>'} [--port]</code>, <code>info {'<'}n{'>'}</code>, <code>graph {'<'}n{'>'} [--port] [--no-open]</code></p>
        </Entry>
        <Entry name="group">
          <p><code>list</code> (the <a href="gettingStarted-serve-a-model.html#onnx-graphs">merged graphs</a> too), <code>add {'<'}group{'>'} {'<'}models{'>'}</code>, <code>remove {'<'}group{'>'} [model]</code>, <code>open {'<'}group{'>'} [texts]</code>, <code>graph {'<'}name{'>'} [--port] [--no-open]</code>; <code>--env</code> for another env. For merged graphs: <code>info {'<'}name{'>'}</code>, <code>check {'<'}name{'>'} [--offline] [--allow-finetuned]</code>, <code>import {'<'}file.onnx{'>'} [--name]</code>, <code>rename {'<'}name{'>'} {'<'}new{'>'}</code>, <code>remove {'<'}name{'>'}</code></p>
        </Entry>
        <Entry name="package">
          <p><code>list</code>, <code>search [query]</code>, <code>add {'<'}jar{'>'}</code>, <code>maven {'<'}coordinate{'>'}</code>, <code>test {'<'}jar{'>'}</code>, <code>info {'<'}jar{'>'}</code>, <code>config [jar] [key=value]</code>, <code>setup {'<'}jar{'>'}</code></p>
        </Entry>
        <Entry name="env">
          <p><code>list</code>, <code>new {'<'}name{'>'}</code>, <code>use {'<'}name{'>'}</code>, <code>show {'<'}name{'>'}</code></p>
        </Entry>
        <Entry name="template">
          <p><code>list</code>, <code>new {'<'}name{'>'} [--project p]</code>, <code>show {'<'}name{'>'}</code>, <code>run {'<'}name{'>'}</code>, <code>edit {'<'}name{'>'}</code>, <code>save {'<'}name{'>'} {'<'}file{'>'}</code>, <code>delete {'<'}name{'>'}</code>, <code>export {'<'}name{'>'} --out {'<'}folder{'>'}</code></p>
        </Entry>
        <Entry name="project">
          <p><code>list</code>, <code>show {'<'}p{'>'}</code>, <code>new {'<'}p{'>'} [templates]</code>, <code>add {'<'}p{'>'} {'<'}templates{'>'} [--at n]</code>, <code>remove {'<'}p{'>'} {'<'}template{'>'}</code>, <code>run {'<'}p{'>'}</code>, <code>edit {'<'}p{'>'}</code></p>
        </Entry>
        <Entry name="session">
          <p><code>list</code> (every process using the AMP folder, live), <code>runs</code>, <code>terminate {'<'}pid{'>'}#{'<'}id{'>'} | {'<'}pid{'>'}:{'<'}name{'>'} | {'<'}pid{'>'}:all</code></p>
        </Entry>
        <Entry name="lib">
          <p><code>repo</code>: the Maven repository a project takes the library from. <code>path</code> (also plain <code>vektor lib</code>) and <code>classpath</code>: its jars, for a program built without Gradle. See <a href="library.html">Vektor as a library</a></p>
        </Entry>
        <Entry name="hf">
          <p><code>search {'<'}query{'>'} [--format] [--task] [--limit]</code>, <code>info {'<'}repo{'>'}</code>, <code>import {'<'}repo{'>'} [--model-name]</code></p>
        </Entry>
        <Entry name="adapter">
          <p><code>serve {'<'}name{'>'} [model] [--port] [--optim] [--path] [--field review=text] [--host --key]</code>, <code>use {'<'}name{'>'} [model] [--optim] [--keep]</code>, <code>list</code>, <code>remove {'<'}name{'>'}</code>: <a href="servingModels.html#adapters">one local URL</a> for whichever model answers now</p>
        </Entry>
        <Entry name="served">
          <p><code>list</code> (also plain <code>vektor served</code>), <code>graph {'<'}name{'>'} [--port] [--no-open]</code>, <code>stop {'<'}name{'>'} | all</code>: <a href="servingModels.html#served">everything that answers now</a>, models, adapters and graphs, in every Vektor process</p>
        </Entry>
        <Entry name="onnx">
          <p><code>view {'<'}model | file.onnx{'>'} [--port] [--no-open]</code>, <code>merge {'<'}a{'>'} {'<'}b{'>'} [more] -o merged.onnx [--map out=in] [--parallel] [--share-inputs] [--force] [--view]</code>: <a href="gettingStarted-serve-a-model.html#onnx-graphs">graphs shown and merged</a></p>
        </Entry>
        <Entry name="run">
          <p><code>run {'<'}file{'>'} [args]</code></p>
        </Entry>
        <Entry name="docs">
          <p>The book, <a href="gettingStarted.html">Learn Vektor</a>, offline in the browser; <code>docs path</code> prints where it is</p>
        </Entry>
      </Section>

      <Section id="scripting-api-redirect">
        <h2 id="scripting-api-2">Scripting API</h2>
        <Entry name={<><code>log</code>, <code>info</code>, <code>error</code>, <code>data</code></>}>
          <p>A console line at that level; lists, maps and answers printed as such</p>
        </Entry>
        <Entry name={<><code>readFile</code>, <code>relate</code></>}>
          <p>A labeled csv; a test file for it. <code>log(readFile(File("x.csv")))</code> or <code>.info()</code> says what it holds, as pandas' <code>df.info()</code>: columns, their types and roles, labels and their rows</p>
        </Entry>
        <Entry name={<code>dataset</code>}>
          <p>Labeled texts shared in <a href="https://github.com/samging/VektorData">VektorData</a>, by name: <code>modelBuilder("house-commands", dataset("house-commands"))</code></p>
        </Entry>
        <Entry name={<><code>modelBuilder</code>, <code>buildOptions</code></>}>
          <p>Trains and exports an intent model, with options</p>
        </Entry>
        <Entry name={<><code>fineTune</code>, <code>calibrate</code>, <code>versions</code>, <code>rollback</code></>}>
          <p>Teaches a model more, makes its scores honest, the heads it had</p>
        </Entry>
        <Entry name={<><code>validateMetrics</code>, <code>confusionMatrix</code>, <code>mistakes</code>, <code>suspects</code></>}>
          <p>The stored validation as tables</p>
        </Entry>
        <Entry name={<><code>initModel</code>, <code>sessionMod</code></>}>
          <p>A session of a model, a package or an imported model; one for a block</p>
        </Entry>
        <Entry name={<><code>initModelOptimized</code>, <code>convertModel</code></>}>
          <p>A model on ExecuTorch, converted once and kept in <code>AMP/models/ptdPte</code>; <a href="modelsFurther-using-a-model.html#gguf">a GGUF</a> too; a text model with <code>from = "owner/repo"</code> (<a href="tcVersions.html#executorch-text">supported families</a>); a model that computes in 8-bit stays on ONNX Runtime. A conversion by hand to pt2, pte, mlpackage or aoti</p>
        </Entry>
        <Entry name="group">
          <p>The models of a group asked together</p>
        </Entry>
        <Entry name="packages">
          <p>The package jars: what the repositories offer, a download, a jar's check, metadata and tests; <code>packages.config</code> and <code>packages.setConfig</code> read and set its config files</p>
        </Entry>
        <Entry name={<><code>importFromHuggingFace</code>, <code>importModel</code></>}>
          <p>A model of the Hub; one from a <code>File</code>. An encoder and decoder pair opens as <code>.encoder</code> and <code>.decoder</code> (<a href="gettingStarted-serve-a-model.html#encoder-decoder">pairs</a>)</p>
        </Entry>
        <Entry name={<><code>serve</code>, <code>stopServing</code></>}>
          <p>A model over HTTP</p>
        </Entry>
        <Entry name="adapter">
          <p>One local URL whose model can be changed while it answers: <code>.url</code>, <code>.use("other")</code>, <code>.close()</code></p>
        </Entry>
        <Entry name={<><code>ortClosable</code>, <code>ortStatic</code>, <code>ortRequired</code>, <code>ortLimited</code>, <code>ortBounded</code>, <code>ortAsync</code></>}>
          <p>How long what a block opens lives</p>
        </Entry>
        <Entry name="quietly">
          <p>A block without the console line of each model answer, to measure a model on thousands of texts</p>
        </Entry>
        <Entry name={<><code>database</code>, <code>shell</code>, <code>shellScript</code></>}>
          <p>Postgres; the login shell</p>
        </Entry>
        <Entry name={<><code>implementation</code>, <code>environment</code></>}>
          <p>A Maven package into the env; the env to run in</p>
        </Entry>
        <Entry name={<><code>coroutineTemplate</code>, <code>template</code>, <code>input</code>, <code>output</code></>}>
          <p>A template in the background, and the two ends of its conversation</p>
        </Entry>
        <Entry name={<><code>handleBy</code>, <code>errorLog</code></>}>
          <p>Running on after an error; what the text model makes of one</p>
        </Entry>
        <p><code>:api</code> at the prompt has every function with its signature, and the <a href="template.html#scripting-api-2">Scripting API</a> has the rest.</p>
      </Section>

      <Section id="exit-statuses-redirect">
        <h2 id="exit-statuses-2">Exit Statuses</h2>
        <Table>
          <thead>
            <tr><th>Code</th><th>Meaning</th></tr>
          </thead>
          <tbody>
            <tr><td>0</td><td>The script finished, or the command did what it was asked</td></tr>
            <tr><td>1</td><td>The script failed, or the command couldn't</td></tr>
            <tr><td>2</td><td>A command line Vektor can't read</td></tr>
          </tbody>
        </Table>
      </Section>

      <Section id="internal-jdk-redirect">
        <h2 id="internal-jdk-interpreter">Internal jdk interpreter</h2>
        <p>Vektor is a Gradle module, <code>vektor</code>, and reimplements nothing: the script engine, the model groups, the packages, the envs, the templates, the Hub imports and the model server live in the engine module it depends on, <code>runtime</code>, reached through one facade there, <code>HeadlessVektor</code>, the script runtime for a program with no window. No UI toolkit is on its class path.</p>
        <p>The sources are short. <code>Main.kt</code> is the entry point and the exit codes, <code>CommandLine.kt</code> reads the command line, <code>Repl.kt</code> is the prompt, <code>ScriptRun.kt</code> runs a file as <code>main.kts</code>, and <code>Commands.kt</code>, <code>ModelCommands.kt</code> and <code>Learn.kt</code> are the commands. <code>jdk.sh</code> is the JDK 25 lookup, spliced into the built <code>bin/vektor</code> and sourced by the launcher, and <code>install.sh</code> the install onto the PATH. The tests run against a folder of their own, never your AMP.</p>
        <p>Vektor is open source: you can redistribute it and modify it under the Apache License 2.0. Its text is the LICENSE file at the root of the repository.</p>
      </Section>
    </>
  );
}
