import { Code, CodeBox, Entry, Section, Signature, Table, When } from "../../components/index.js";

export const title = "withInterpreter";
export const description = "The entry points of a program: a block with everything Vektor can do, or a model you open yourself";

/** The sections the side menu lists under the page */
export const sections = [
  ["block-redirect", "A block with everything"],
  ["options-redirect", "The interpreter's options"],
  ["amp-redirect", "initModel and the rest"],
  ["vektorblock-redirect", "Signatures"],
];

export default function WithInterpreter() {
  return (
    <>
      <Section id="withInterpreter-top">
        <h1 id="page-with-interpreter">withInterpreter</h1>
        <p>A program uses Vektor in one of two ways:</p>
        <ul>
          <li><a href="#block-redirect"><code>withInterpreter {'{'} ... {'}'}</code></a> runs a block that has everything Vektor can do, and closes what the block opened.</li>
          <li><a href="#amp-redirect"><code>initModel("sst2")</code></a> opens one model, which you ask and close yourself. The other calls are written the same way, such as <code>sessions()</code>.</li>
        </ul>
      </Section>

      <Section id="block-redirect">
        <h2 id="the-whole-api">A block with everything</h2>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.withInterpreter

fun main() = withInterpreter {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    println(initModel(name).predict("I love this library"))
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;
import static vektor.vektor.withInterpreter;

public class Main {
    public static void main(String[] args) throws Exception {
        withInterpreter(api -> {
            String name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
            System.out.println(initModel(name).predict("I love this library"));
            return null;
        });
    }
}`}</Code>
          </When>
        </CodeBox>
        <p>The block has the interpreter's API: the calls a <code>main.kts</code> makes, such as <code>initModel(...)</code> or <code>log(...)</code>. They are listed in the <a href="libraryApiConsole.html#reference-redirect">Reference</a>. The block runs as the interpreter runs a script:</p>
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
        <p>It returns what the block returns. This prints <code>POSITIVE</code>, then <code>[]</code>, since the model was closed when the block ended:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.sessions
import vektor.withInterpreter

val label = withInterpreter { initModel("sst2").predict("I love this library") }
println(label)
println(sessions())`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.initModel;
import static vektor.vektor.sessions;
import static vektor.vektor.withInterpreter;

String label = withInterpreter(api -> initModel("sst2").predict("I love this library"));
System.out.println(label);
System.out.println(sessions());`}</Code>
          </When>
        </CodeBox>
        <p>A longer one, which also calls a <a href="libraryRuns.html#delegation-redirect">saved template</a>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.sessions
import vektor.withInterpreter

val answer = withInterpreter("--name", "demo") {
    val sst2 = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    val model = initModel(sst2)
    log("open now: \${sessions()}")
    val shout by template("shout")
    "\${model.predict("I love this library")} / \${shout("hello")}"
}
println(answer)`}</Code>
        </CodeBox>
        <p>Run, it printed, through <code>onLog</code>, among the check's lines:</p>
        <CodeBox label="Output">
          <Code>{`[vektor] open now: [#1  onnx:sst2  ONNX session  closable library:demo]
[vektor] shout: HELLO!
[vektor] closed when ortClosable 'library:demo' ended: 1 session closed
answer: POSITIVE / HELLO!`}</Code>
        </CodeBox>
        <p>Blocks nest as they do in a script: an <code>ortClosable</code>, <code>ortStatic</code>, <code>ortLimited</code> or <code>ortBounded</code> block inside keeps its own rules, and an inner <code>ortClosable</code> closes what it opened when it ends, before the outer block does. Return answers from the block, not the models it opened: those are closed by the time <code>withInterpreter</code> returns. To keep a model open across blocks, open it with <code>initModel</code>, or in an <code>ortStatic</code> block, and close it yourself.</p>
        <h3 id="by-import">Without a block</h3>
        <p>Every call is also there by import, with none of this: no run, no env change, no cleanup. What is opened stays open until it is closed or terminated. Here a model is built from a csv and kept, at its first use, which is what <a href="libraryRuns.html#lazy"><code>.lazy</code></a> is for:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.initModelBounded
import vektor.modelBuilder
import vektor.ortScopes.ortStatic
import vektor.readFile
import java.io.File

class Chats {
    private val router by ortStatic("router").lazy {
        modelBuilder("chat-router", readFile(File("data/chats.csv")))
        initModelBounded("chat-router")
    }

    fun kindOf(text: String) = router.predict(text)
}`}</Code>
        </CodeBox>
        <p>In Java they are static: <code>import static vektor.vektor.modelBuilder;</code>. A script's console (<code>log</code>, <code>input</code>, <code>output</code>) and its env (<code>import</code>, <code>implementation</code>) have no import; a program has its own. <code>script()</code>, which gave all of them as one object, still works and is deprecated.</p>
      </Section>

      <Section id="options-redirect">
        <h2 id="options">The interpreter's options</h2>
        <p>All are optional. Without any, the block runs on the CPU, in the default env. They are written as for the <code>vektor</code> command, a value after its option or after <code>=</code>:</p>
        <Table>
          <thead><tr><th>Option</th><th>What it does</th><th>Without it</th></tr></thead>
          <tbody>
            <tr><td><code>--gpu</code></td><td>The ONNX models the block opens run on the GPU</td><td>On the CPU</td></tr>
            <tr><td><code>--threads N</code></td><td>How many CPU threads each model gets</td><td>ONNX Runtime: one per core. ExecuTorch: one per fast core, and 6 on an M5</td></tr>
            <tr><td><code>--env NAME</code></td><td>The env the block runs in, with its packages and groups</td><td>The default env</td></tr>
            <tr><td><code>--amp DIR</code></td><td>The AMP folder. A process has one, so give it before anything else uses Vektor</td><td>As <code>amp()</code> says</td></tr>
            <tr><td><code>--name NAME</code></td><td>What <code>vektor session list</code> calls the run</td><td>The program's main class</td></tr>
          </tbody>
        </Table>
        <p>Write them in the code, as in <code>withInterpreter("--gpu") {'{'} ... {'}'}</code>, or pass on what the user of your program typed. In Java the options come after the block:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.withInterpreter

fun main(args: Array<String>) = withInterpreter(*args) {
    println(initModel("sst2").predict("I love this library"))
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.initModel;
import static vektor.vektor.withInterpreter;

public class Main {
    public static void main(String[] args) throws Exception {
        withInterpreter(api -> {
            System.out.println(initModel("sst2").predict("I love this library"));
            return null;
        }, args);
    }
}`}</Code>
          </When>
        </CodeBox>
        <CodeBox label="Shell">
          <Code lang="shell">{`gradle run
gradle run --args="--gpu"
gradle run --args="--threads 4 --env ml"`}</Code>
        </CodeBox>
        <p>The first runs on the CPU, the second on the GPU. An option it doesn't know, or a word that is no option, is an <code>IllegalArgumentException</code> before the block runs. Take your program's own arguments out first.</p>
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
          <li><code>initModelOptimized</code> runs on the CPU either way, and so do the models Vektor trains.</li>
        </ul>
        <p>The command takes the same two: <code>vektor --gpu main.kts</code>, <code>vektor --threads 4 main.kts</code>.</p>
      </Section>

      <Section id="amp-redirect">
        <h2 id="calls-outside-a-block">initModel and the rest</h2>
        <p>For a program that keeps a model, such as a server or a desktop app: open it once, ask it as often as you like, close it at the end. This prints <code>POSITIVE</code>:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.importFromHuggingFace
import vektor.initModel

fun main() {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    initModel(name).use { println(it.predict("I love this library")) }
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;

public class Main {
    public static void main(String[] args) {
        String name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
        try (var model = initModel(name)) {
            System.out.println(model.predict("I love this library"));
        }
    }
}`}</Code>
          </When>
        </CodeBox>
        <p>Import each one you call: <code>import vektor.initModel</code>, in Java <code>import static vektor.vektor.initModel</code>. Inside a block, Kotlin needs no import for them.</p>
        <p>A model opens in three ways, each with its own <code>init</code>, <code>open</code> and <code>Force</code> call:</p>
        <Table>
          <thead><tr><th>How it runs</th><th>Checked once, then marked</th><th>Only if marked, no tests</th><th>No check at all</th></tr></thead>
          <tbody>
            <tr><td>As it is</td><td><code>initModel</code></td><td><code>openModel</code></td><td><code>initModelForce</code></td></tr>
            <tr><td>On ExecuTorch</td><td><code>initModelOptimized</code></td><td><code>openModelOptimized</code></td><td><code>initModelOptimizedForce</code></td></tr>
            <tr><td>Memory bounded: on ExecuTorch, or a model of <code>modelBuilder</code></td><td><code>initModelBounded</code></td><td><code>openModelBounded</code></td><td><code>initModelBoundedForce</code></td></tr>
          </tbody>
        </Table>
        <Entry name="initModel(name, options...)">
          <p>Opens a model as a script's <code>initModel</code> does: by its name in <code>AMP/models</code>, or a model file as a <code>File</code>. It is checked on its first open, and that is marked, so the next open tests nothing. It takes the options that say how a model runs, <code>--gpu</code>, <code>--threads N</code> and <code>--amp DIR</code>: <code>initModel("sst2", "--gpu")</code>.</p>
        </Entry>
        <Entry name="openModel(name, options...)">
          <p>Opens it without its tests. It reads the mark <code>initModel</code> left in <code>AMP/models/checks.json</code> and opens only a model marked as checked; one that was never checked, failed, or has changed since is refused with a <code>ModelNotCheckedException</code> that says so. The marks belong to an AMP folder: another machine or folder checks once with <code>initModel</code>.</p>
        </Entry>
        <Entry name="initModelOptimized(name, options...)">
          <p>Opens the model on ExecuTorch when it converts, converted once and kept in <code>AMP/models/ptdPte</code>, and otherwise on ONNX Runtime. It is checked and marked as <code>initModel</code> does it.</p>
        </Entry>
        <Entry name="openModelOptimized(name, options...)">
          <p>Opens what <code>initModelOptimized</code> made, without converting or testing anything. It opens only what is marked as checked, as <code>openModel</code> does; anything else is refused with a <code>ModelNotCheckedException</code>.</p>
        </Entry>
        <Entry name="initModelBounded(name, options...)">
          <p>Opens it as <code>initModelOptimized</code> does, with its memory bounded: the weights are mapped from a file, not kept in memory. For a model that is big for the machine; one that can't be bounded is refused. <a href="libraryConversions.html#conversions-bounded">More</a></p>
        </Entry>
        <Entry name="openModelBounded(name, options...)">
          <p>Opens what <code>initModelBounded</code> or <code>initModelOptimized</code> made, with its memory bounded and without the tests. It too opens only what is marked as checked.</p>
        </Entry>
        <Entry name="initModelForce(name), initModelOptimizedForce(name), initModelBoundedForce(name)">
          <p>Open it with no check at all: nothing is tested, no mark is read and none is written, and nothing is asked. For a model that should never be tested, or one whose check failed or crashed although you know it is fine.</p>
        </Entry>
        <Entry name="importFromHuggingFace(repo, name)">
          <p>Imports a Hugging Face repo (<code>owner/name</code> or its address) into <code>AMP/models</code> as <code>name</code>; leave the name out for the repo's own. It takes the repo's default files, as <code>vektor hf import</code> does, and downloads nothing when the model is there already. Returns the name to open it by.</p>
        </Entry>
        <Entry name="useAmp(folder)">
          <p>Chooses the AMP folder. Call it before anything else: once a folder is in use, another one is refused with an <code>IllegalStateException</code>. There is one per process.</p>
        </Entry>
        <Entry name="amp()">
          <p>The AMP folder in use: the one <code>useAmp</code> or <code>--amp</code> gave, else the <code>VEKTOR_AMP_DIR</code> environment variable, else the app's own, the folder the <code>vektor</code> command uses.</p>
        </Entry>
        <Entry name="modelBuilder, readFile, fineTune, serve, template, shell, ...">
          <p>Every other call of the block, each imported by its name. See <a href="#by-import">Without a block</a>, and the <a href="libraryApiTraining.html">pages of the API</a> for what each takes.</p>
        </Entry>
        <Entry name="onLog(lines)">
          <p>Where the lines the API logs go, besides <code>AMP/logs.txt</code>; <code>null</code> stops it.</p>
        </Entry>
        <Entry name="sessions()">
          <p>The sessions open in this process, one line each, as <code>vektor session list</code> prints them.</p>
        </Entry>
        <Entry name="terminate(what)">
          <p>Closes the model of that name, <code>terminate("sst2")</code>, on whatever runtime it is open; or one session by its <code>#id</code>; or every one with <code>"all"</code>. Returns how many closed.</p>
        </Entry>
        <Entry name="home()">
          <p>The install the classes came from, the folder with <code>bin/vektor</code> and <code>lib/</code>.</p>
        </Entry>
        <p>The AMP folder holds the models, their checks, the native libraries' cache and <code>logs.txt</code>. A folder of your own keeps a program's models apart; without it, the program shares those of the <code>vektor</code> command.</p>
      </Section>

      <Section id="vektorblock-redirect">
        <h2 id="vektorblock-and-the-kotlin-run">Signatures</h2>
        <Entry title="withInterpreter (Kotlin)">
          <Signature>fun {'<'}T{'>'} withInterpreter(vararg arguments: String, block: ScriptLogger.() -{'>'} T): T</Signature>
          <p>In the package <code>vektor</code>. The API is the block's receiver, so its calls need no prefix.</p>
        </Entry>
        <Entry title="withInterpreter (Java)">
          <Signature>static {'<'}T{'>'} T withInterpreter(VektorBlock{'<'}T{'>'} block, String... arguments) throws Exception</Signature>
          <p>A static method of <code>vektor.vektor</code>.</p>
        </Entry>
        <h3 id="type-vektorblock">VektorBlock <span className="type-kind">interface</span></h3>
        <p>The block of a Java program: a lambda that gets the whole API as its argument, <code>api -{'>'} initModel("sst2").predict(text)</code>. It must return a value; <code>null</code> is fine.</p>
        <Entry name="run">
          <Signature>fun run(vektor: ScriptLogger): T</Signature>
          <p>Vektor calls it with the API, and <code>withInterpreter</code> returns what it returns.</p>
        </Entry>
      </Section>
    </>
  );
}
