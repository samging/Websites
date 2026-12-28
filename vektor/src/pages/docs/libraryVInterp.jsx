import { Code, CodeBox, Entry, Section, Signature, Table, When } from "../../components/index.js";

export const title = "withInterpreter";
export const description = "The entry points of a program: a block with everything Vektor can do, or a model you open yourself";

/** The sections the side menu lists under the page */
export const sections = [
  ["block-redirect", "A block with everything"],
  ["options-redirect", "The interpreter's options"],
  ["amp-redirect", "withInterpreterOpen and the rest"],
  ["amieblock-redirect", "Signatures"],
  ["before-redirect", "The names before"],
];

export default function LibraryVInterp() {
  return (
    <>
      <Section id="libraryVInterp-top">
        <h1 id="page-amiemodels">withInterpreter</h1>
        <p>A program uses Vektor through functions of the package <code>vektor</code>. All their names start with <code>withInterpreter</code>:</p>
        <ul>
          <li><a href="#block-redirect"><code>withInterpreter {'{'} ... {'}'}</code></a> runs a block that has everything Vektor can do, and closes what the block opened.</li>
          <li><a href="#amp-redirect"><code>withInterpreterOpen("sst2")</code></a> opens one model, which you ask and close yourself.</li>
        </ul>
      </Section>

      <Section id="block-redirect">
        <h2 id="the-whole-api-amiemodels-run">A block with everything</h2>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.withInterpreter

fun main() = withInterpreter {
    val name = huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    println(initMod(name).predict("I love this library"))    // POSITIVE
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.Vektor.withInterpreter;

public class Main {
    public static void main(String[] args) throws Exception {
        withInterpreter(amie -> {
            String name = amie.huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
            System.out.println(amie.initMod(name).predict("I love this library"));    // POSITIVE
            return null;
        });
    }
}`}</Code>
          </When>
        </CodeBox>
        <p>The block has the interpreter's API: the calls a <code>main.kts</code> makes, such as <code>initMod(...)</code> or <code>log(...)</code>. They are listed in the <a href="libraryApiConsole.html#reference-redirect">Reference</a>. The block runs as the interpreter runs a script:</p>
        <Entry title={<>A run of its own, <code>library:{'<'}name{'>'}</code></>}>
          <p>Like a <code>main.kts</code> run: the sessions it opens are its own, and the run's records show where they came from.</p>
        </Entry>
        <Entry title="Its env">
          <p>The default env, or the one <code>--env</code> names (<code>AMP/env/{'<'}env{'>'}</code>, its groups and packages). The env in force before is put back afterwards.</p>
        </Entry>
        <Entry title="Cleanup, however it ends">
          <p>It is an <code>ortClosable</code> block named <code>library:{'<'}name{'>'}</code>. The models, groups and packages it opened are closed when it ends, and so are the templates and jobs it started in the background, even when it throws.</p>
        </Entry>
        <Entry title="Its lines">
          <p><code>log</code>, <code>info</code>, <code>error</code>, <code>output</code> and the models' answers go to <code>AMP/logs.txt</code>, and to <code>onLog</code> when it is set.</p>
        </Entry>
        <p>It returns what the block returns:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.withInterpreter
import vektor.withInterpreterSessions

val label = withInterpreter { initMod("sst2").predict("I love this library") }
println(label)                      // POSITIVE
println(withInterpreterSessions())  // [] : closed when the block ended`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.Vektor.withInterpreter;
import static vektor.Vektor.withInterpreterSessions;

String label = withInterpreter(amie -> amie.initMod("sst2").predict("I love this library"));
System.out.println(label);                      // POSITIVE
System.out.println(withInterpreterSessions());  // [] : closed when the block ended`}</Code>
          </When>
        </CodeBox>
        <p>A longer one, which also calls a <a href="libraryRuns.html#delegation-redirect">saved template</a>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.withInterpreter
import vektor.withInterpreterSessions

val answer = withInterpreter("--name", "demo") {
    val sst2 = huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    val model = initMod(sst2)
    log("open now: \${withInterpreterSessions()}")
    val shout by template("shout")
    "\${model.predict("I love this library")} / \${shout("hello")}"
}
println(answer)                                 // POSITIVE / HELLO!`}</Code>
        </CodeBox>
        <p>Run, it printed, through <code>onLog</code>, among the check's lines:</p>
        <CodeBox label="Output">
          <Code>{`[vektor] open now: [#1  onnx:model_quantized  ONNX session  closable library:demo]
[vektor] shout: HELLO!
[vektor] closed when ortClosable 'library:demo' ended: 1 session closed
answer: POSITIVE / HELLO!`}</Code>
        </CodeBox>
        <p>Blocks nest as they do in a script: an <code>ortClosable</code>, <code>ortStatic</code> or <code>ortLimited</code> block inside keeps its own rules, and an inner <code>ortClosable</code> closes what it opened when it ends, before the outer block does. Return answers from the block, not the models it opened: those are closed by the time <code>withInterpreter</code> returns. To keep a model open across blocks, open it with <code>withInterpreterOpen</code>, or in an <code>ortStatic</code> block, and close it yourself.</p>
        <p><code>withInterpreterScript()</code> is the same API with none of this: no run, no env change, no cleanup. It is the prompt's way of working, where what is opened stays open until it is closed or terminated.</p>
      </Section>

      <Section id="options-redirect">
        <h2 id="options">The interpreter's options</h2>
        <p>All are optional. Without any, the block runs on the CPU, in the default env. They are written as for the <code>vektor</code> command, a value after its option or after <code>=</code>:</p>
        <Table>
          <thead><tr><th>Option</th><th>What it does</th><th>Without it</th></tr></thead>
          <tbody>
            <tr><td><code>--gpu</code></td><td>The ONNX models the block opens run on the GPU</td><td>On the CPU</td></tr>
            <tr><td><code>--threads N</code></td><td>How many CPU threads each ONNX model gets</td><td>One per core</td></tr>
            <tr><td><code>--env NAME</code></td><td>The env the block runs in, with its packages and groups</td><td>The default env</td></tr>
            <tr><td><code>--amp DIR</code></td><td>The AMP folder. A process has one, so give it before anything else uses Vektor</td><td>As <code>withInterpreterAmp()</code> says</td></tr>
            <tr><td><code>--name NAME</code></td><td>What <code>vektor session list</code> calls the run</td><td>The program's main class</td></tr>
          </tbody>
        </Table>
        <p>Write them in the code, or pass on what the user of your program typed:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.withInterpreter

fun main(args: Array<String>) = withInterpreter(*args) {
    println(initMod("sst2").predict("I love this library"))
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.Vektor.withInterpreter;

public class Main {
    public static void main(String[] args) throws Exception {
        withInterpreter(amie -> {            // in Java the options come after the block
            System.out.println(amie.initMod("sst2").predict("I love this library"));
            return null;
        }, args);
    }
}`}</Code>
          </When>
        </CodeBox>
        <CodeBox label="Shell">
          <Code lang="shell">{`gradle run                               # on the CPU
gradle run --args="--gpu"                # on the GPU
gradle run --args="--threads 4 --env ml"`}</Code>
        </CodeBox>
        <p>An option it doesn't know, or a word that is no option, is an <code>IllegalArgumentException</code> before the block runs. Take your program's own arguments out first.</p>
        <h3 id="gpu">On the GPU</h3>
        <p>It uses ONNX Runtime's WebGPU, which comes with Vektor: nothing else to install. It is tested on a Mac with Apple silicon, not yet on Linux or Windows. Where there is no usable GPU, opening a model fails and says so; it doesn't go to the CPU unnoticed.</p>
        <p>It isn't faster for every model. Measured on an M5, the best of 12 runs:</p>
        <Table>
          <thead><tr><th>Model</th><th>CPU</th><th>GPU</th></tr></thead>
          <tbody>
            <tr><td>bge-base-en-v1.5, full precision, 128 tokens</td><td>17.2 ms</td><td>14.1 ms</td></tr>
            <tr><td>distilbert sst-2, full precision, 128 tokens</td><td>9.3 ms</td><td>7.5 ms</td></tr>
            <tr><td>resnet-50, full precision, one photo</td><td>10.8 ms</td><td>7.9 ms</td></tr>
            <tr><td>distilbert sst-2, 8-bit, 128 tokens</td><td>7.6 ms</td><td>28.1 ms</td></tr>
          </tbody>
        </Table>
        <ul>
          <li><strong>Leave 8-bit models on the CPU.</strong> An import often takes the 8-bit file. For the GPU, take the full one: <code>vektor hf import {'<'}repo{'>'} --take onnx/model.onnx</code>.</li>
          <li>The first answers are slow, while the GPU prepares. It pays off for a program that asks many times.</li>
          <li><code>initModOptim</code> runs on the CPU either way, and so do the models Vektor trains.</li>
        </ul>
        <p>The command takes the same two: <code>vektor --gpu main.kts</code>, <code>vektor --threads 4 main.kts</code>.</p>
      </Section>

      <Section id="amp-redirect">
        <h2 id="amiemodels">withInterpreterOpen and the rest</h2>
        <p>For a program that keeps a model, such as a server or a desktop app: open it once, ask it as often as you like, close it at the end.</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.withInterpreterImportFromHub
import vektor.withInterpreterOpen

fun main() {
    val name = withInterpreterImportFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    withInterpreterOpen(name).use { println(it.predict("I love this library")) }    // POSITIVE
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.Vektor.withInterpreterImportFromHub;
import static vektor.Vektor.withInterpreterOpen;

public class Main {
    public static void main(String[] args) {
        String name = withInterpreterImportFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
        try (var model = withInterpreterOpen(name)) {
            System.out.println(model.predict("I love this library"));    // POSITIVE
        }
    }
}`}</Code>
          </When>
        </CodeBox>
        <p>Import each one you use, or all with <code>import vektor.*</code> (in Java, <code>import static vektor.Vektor.*</code>).</p>
        <Entry name="withInterpreterOpen(name, options...)">
          <p>Opens a model as a script's <code>initMod</code> does: by its name in <code>AMP/models</code>, or an ONNX, <code>.pt2</code> or <code>.pte</code> file by its path. It is checked on its first open. It takes the options that say how a model runs, <code>--gpu</code>, <code>--threads N</code> and <code>--amp DIR</code>: <code>withInterpreterOpen("sst2", "--gpu")</code>.</p>
        </Entry>
        <Entry name="withInterpreterOpenOptim(name, options...)">
          <p>Opens it as <code>initModOptim</code> does: on ExecuTorch when it converts, converted once and kept in <code>AMP/models/ptdPte</code>, and otherwise on ONNX Runtime.</p>
        </Entry>
        <Entry name="withInterpreterImportFromHub(repo, name)">
          <p>Imports a Hugging Face repo (<code>owner/name</code> or its address) into <code>AMP/models</code> as <code>name</code>; leave the name out for the repo's own. It takes the repo's default files, as <code>vektor hf import</code> does, and downloads nothing when the model is there already. Returns the name to open it by.</p>
        </Entry>
        <Entry name="withInterpreterUseAmp(folder)">
          <p>Chooses the AMP folder. Call it before anything else: once a folder is in use, another one is refused with an <code>IllegalStateException</code>. There is one per process.</p>
        </Entry>
        <Entry name="withInterpreterAmp()">
          <p>The AMP folder in use: the one <code>withInterpreterUseAmp</code> or <code>--amp</code> gave, else the <code>AMIE_AMP_DIR</code> environment variable, else the app's own, the folder the <code>vektor</code> command uses.</p>
        </Entry>
        <Entry name="withInterpreterScript()">
          <p>The API of the block with nothing managed: what it opens stays open until it is closed or terminated, as at the prompt.</p>
        </Entry>
        <Entry name="withInterpreterOnLog(lines)">
          <p>Where the lines the API logs go, besides <code>AMP/logs.txt</code>; <code>null</code> stops it.</p>
        </Entry>
        <Entry name="withInterpreterSessions()">
          <p>The sessions open in this process, one line each, as <code>vektor session list</code> prints them.</p>
        </Entry>
        <Entry name="withInterpreterTerminate(what)">
          <p>Closes a session by its name or <code>#id</code>, or every one with <code>"all"</code>; returns how many closed.</p>
        </Entry>
        <Entry name="withInterpreterHome()">
          <p>The install the classes came from, the folder with <code>bin/vektor</code> and <code>lib/</code>.</p>
        </Entry>
        <p>The AMP folder holds the models, their checks, the native libraries' cache and <code>logs.txt</code>. A folder of your own keeps a program's models apart; without it, the program shares those of the <code>vektor</code> command.</p>
      </Section>

      <Section id="amieblock-redirect">
        <h2 id="amieblock-and-the-kotlin-run">Signatures</h2>
        <Entry title="withInterpreter (Kotlin)">
          <Signature>fun {'<'}T{'>'} withInterpreter(vararg arguments: String, block: ScriptLogger.() -{'>'} T): T</Signature>
          <p>In the package <code>vektor</code>. The API is the block's receiver, so its calls need no prefix.</p>
        </Entry>
        <Entry title="withInterpreter (Java)">
          <Signature>static {'<'}T{'>'} T withInterpreter(AmieBlock{'<'}T{'>'} block, String... arguments) throws Exception</Signature>
          <p>A static method of <code>vektor.Vektor</code>.</p>
        </Entry>
        <h3 id="type-amieblock">AmieBlock <span className="type-kind">interface</span></h3>
        <p>The block of a Java program: a lambda that gets the whole API as its argument, <code>amie -{'>'} amie.initMod("sst2").predict(text)</code>. It must return a value; <code>null</code> is fine.</p>
        <Entry name="run">
          <Signature>fun run(amie: ScriptLogger): T</Signature>
          <p>Vektor calls it with the API, and <code>withInterpreter</code> returns what it returns.</p>
        </Entry>
      </Section>

      <Section id="before-redirect">
        <h2 id="name-before">The names before</h2>
        <p id="run-before">If your build says <code>Unresolved reference 'vektor'</code>, your Vektor is from before 28 December 2026: <a href="install.html#update">update</a>.</p>
        <p>Programs written before that still run. They call the same things on an object, <code>org.amie.api.VInterp</code>, or <code>AmieModels</code> in the oldest:</p>
        <Table>
          <thead><tr><th>Before</th><th>Now</th></tr></thead>
          <tbody>
            <tr><td><code>VInterp.run("job") {'{'} ... {'}'}</code></td><td><code>withInterpreter {'{'} ... {'}'}</code></td></tr>
            <tr><td><code>VInterp.open(name)</code></td><td><code>withInterpreterOpen(name)</code></td></tr>
            <tr><td><code>VInterp.importFromHub(repo, name)</code></td><td><code>withInterpreterImportFromHub(repo, name)</code></td></tr>
            <tr><td>Any other call of <code>VInterp</code></td><td><code>withInterpreter</code> and its name: <code>sessions()</code> is <code>withInterpreterSessions()</code></td></tr>
          </tbody>
        </Table>
      </Section>
    </>
  );
}
