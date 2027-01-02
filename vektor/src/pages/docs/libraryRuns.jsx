import { Code, CodeBox, Entry, Label, Section, When } from "../../components/index.js";

export const title = "Runs and sessions";
export const description = "How long what a program opens stays open, and how to see and close it from outside";

/** The sections the side menu lists under the page */
export const sections = [
  ["first-redirect", "How long a model stays open"],
  ["delegation-redirect", "Delegation"],
  ["sessions-redirect", "Sessions, live"],
  ["differences-redirect", "In a program, not a script"],
  ["errors-redirect", "Errors and pitfalls"],
];

export default function LibraryRuns() {
  return (
    <>
      <Section id="libraryRuns-top">
        <h1 id="page-runs-and-sessions">Runs and sessions</h1>
        <p>An open model holds memory. These are the blocks that decide when it is closed, and the commands that show what a running program holds.</p>
      </Section>

      <Section id="first-redirect">
        <h2 id="how-long-a-model-stays-open">How long a model stays open</h2>
        <p>What a run opens is closed when the run ends. A block inside it can close a model sooner, or keep it longer. This program uses each of them on a small sentiment classifier:</p>
        <CodeBox by={["lang"]} names={{"kotlin": "src/main/kotlin/demo/Main.kt", "java": "src/main/java/demo/Main.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import vektor.withInterpreter

fun main() {
    val hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english"

    withInterpreter {
        val name = importFromHuggingFace(hub, "sst2")

        val label by ortClosable("once") { initModel(name).predict("I love this library") }
        println(label)

        val model by ortStatic("sentiment") { initModel(name) }
        println(model.scores("This is terrible"))

        repeat(3) { val recent by ortLimited("recent", 2) { initModel(name) } }

        val later by ortAsync("background") { initModel(name).predict("What a great day") }
        println(later)

        ortScopes.print().forEach(::println)
        println("closed: \${ortScopes.freeAll()}")
    }
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import static vektor.ortScopes.ortAsync;
import static vektor.ortScopes.ortClosable;
import static vektor.ortScopes.ortLimited;
import static vektor.ortScopes.ortStatic;
import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;
import static vektor.vektor.withInterpreter;

import vektor.InteractionModel;
import vektor.ortScopes;

public class Main {
    public static void main(String[] args) throws Exception {
        String hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english";

        withInterpreter(api -> {
            String name = importFromHuggingFace(hub, "sst2");

            String label = ortClosable("once", () -> initModel(name).predict("I love this library"));
            System.out.println(label);

            InteractionModel model = ortStatic("sentiment", () -> initModel(name));
            System.out.println(model.scores("This is terrible"));

            for (int i = 0; i < 3; i++) ortLimited("recent", 2, () -> initModel(name));

            var job = ortAsync("background", () -> initModel(name).predict("What a great day"));
            System.out.println(job.await());

            ortScopes.print().forEach(System.out::println);
            System.out.println("closed: " + ortScopes.freeAll());
            return null;
        });
    }
}`}</Code>
          </When>
        </CodeBox>
        <ul>
          <li><code>importFromHuggingFace</code> downloads the model into <code>AMP/models/onnx/sst2</code> once, and finds it there after</li>
          <li><code>ortClosable</code>: what the block opens is closed when the block ends</li>
          <li><code>ortStatic</code>: kept open after the block, and after the run, until it is freed</li>
          <li><code>ortLimited</code>: at most 2 are kept, and opening a third closes the oldest</li>
          <li><code>ortAsync</code>: the block runs on a thread of its own while the run goes on</li>
          <li><code>ortScopes.print()</code> lists what is kept, by name, and <code>freeAll()</code> closes it</li>
        </ul>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5, 6, 7]}>{`gradle run
POSITIVE
{NEGATIVE=0.9996912, POSITIVE=3.088138E-4}
POSITIVE
sentiment: ONNX model_quantized
recent: ONNX model_quantized, ONNX model_quantized (limited, 2 of 2)
closed: 3`}</Code>
        </CodeBox>
        <Entry name={<><code>withInterpreter {'{'} ... {'}'}</code></>}>
          <p>A run: inside it the whole script API is there. What the block opens outside the keeping blocks below is closed when the run ends. In Java the block is a lambda given the API as <code>vektor</code>, and it returns a value, here <code>null</code>.</p>
        </Entry>
        <Entry name={<>importFromHuggingFace(hub, "sst2")</>}>
          <p>Downloads the model (65 MB) into <code>AMP/models/onnx/sst2</code> the first time and returns its name. Later runs find it there and download nothing.</p>
        </Entry>
        <Entry name={<><code>val label by ortClosable("once") {'{'} ... {'}'}</code></>}>
          <p>What the block opens is closed when the block ends, however it ends. For a model you need for a moment.</p>
        </Entry>
        <Entry name={<><code>val model by ortStatic("sentiment") {'{'} ... {'}'}</code></>}>
          <p>What the block opens stays open after the block, and after the run, until <code>ortScopes.free("sentiment")</code> or the end of the program. Keep the model it returns and ask it later; running the block again opens another one.</p>
          <p><code>val model by</code> takes the model from the block, open at that line. With <a href="#lazy"><code>.lazy</code></a> it opens at the first use of <code>model</code> instead. <code>val label by ortAsync {'{'} … {'}'}</code> starts at once and waits for the answer where <code>label</code> is read.</p>
        </Entry>
        <Entry name={<><code>val recent by ortLimited("recent", 2) {'{'} ... {'}'}</code></>}>
          <p>Keeps at most 2 under the name: opening a third closes the oldest. That is the output's <code>recent: … (limited, 2 of 2)</code>.</p>
        </Entry>
        <Entry name={<><code>val model by ortBounded("models", "4 GB") {'{'} ... {'}'}</code></>}>
          <p>Not in the program: keeps as many as that much memory holds, and closes the one asked for longest ago when they take more. It counts what each took when it was loaded. The new one opens before the old one closes, so leave room for both. A model kept from an earlier block may be closed by now: run the block again each time you need it. On the GPU of a Mac a closed model’s memory is kept for the next one and not given back to macOS, so there it holds down the number of models more than the memory.</p>
        </Entry>
        <Entry name={<><code>val model by ortRequired("name") {'{'} ... {'}'}</code></>}>
          <p>Not in the program: keeps what it opens only while another open model needs it, such as a group over a model the block opened.</p>
        </Entry>
        <Entry name={<><code>val later by ortAsync("background") {'{'} ... {'}'}</code></>}>
          <p>Runs the block on a thread of its own and returns an <code>OrtJob</code> at once; <code>await()</code> waits and gives the block's value. What the block opened is closed when it ends.</p>
        </Entry>
        <Entry name={<><code>ortScopes.print()</code>, <code>ortScopes.freeAll()</code></>}>
          <p>What the keeping blocks hold, by name, then all of it closed: 3, the static model and the two limited ones. In Java, <code>import vektor.ortScopes</code>.</p>
        </Entry>
        <h3 id="lazy">Open at the first use: .lazy</h3>
        <p>An ort block runs at its line. With <code>.lazy</code> it runs when its value is first used, and never if nothing uses it. That suits a model kept in a class: the program starts at once, and a model nobody asks takes no memory.</p>
        <CodeBox by={["lang"]} names={{"kotlin": "Main.kt", "java": "Main.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.initModel
import vektor.ortScopes
import vektor.ortScopes.ortStatic

class Reviews {
    private val sentiment by ortStatic("sentiment").lazy {
        println("opening sst2")
        initModel("sst2")
    }

    fun check(text: String) = if (text.isBlank()) "nothing to check" else sentiment.predict(text)
}

fun main() {
    val reviews = Reviews()
    println(reviews.check(""))
    println("kept: \${ortScopes.print()}")
    println(reviews.check("I love this library"))
    println(reviews.check("This is terrible"))
    println("kept: \${ortScopes.print()}")
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.ortScopes.ortStatic;
import static vektor.vektor.initModel;

import kotlin.Lazy;
import vektor.InteractionModel;
import vektor.ortScopes;

class Reviews {
    private final Lazy<InteractionModel> sentiment = ortStatic("sentiment").lazy(() -> {
        System.out.println("opening sst2");
        return initModel("sst2");
    });

    String check(String text) {
        return text.isBlank() ? "nothing to check" : sentiment.getValue().predict(text);
    }
}

public class Main {
    public static void main(String[] args) {
        Reviews reviews = new Reviews();
        System.out.println(reviews.check(""));
        System.out.println("kept: " + ortScopes.print());
        System.out.println(reviews.check("I love this library"));
        System.out.println(reviews.check("This is terrible"));
        System.out.println("kept: " + ortScopes.print());
    }
}`}</Code>
          </When>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`nothing to check
kept: []
opening sst2
POSITIVE
NEGATIVE
kept: [sentiment: ONNX model_quantized]`}</Code>
        </CodeBox>
        <ul>
          <li>The name goes before <code>.lazy</code>, the block after it: <code>val model by ortStatic("sentiment").lazy {'{'} ... {'}'}</code>. <code>ortRequired("name")</code>, <code>ortLimited("name", 3)</code>, <code>ortBounded("name", "4 GB")</code> and <code>ortClosable("name")</code> have it too</li>
          <li>The block runs once, also when several threads ask at the same time: the others wait for it. If it throws, the next use runs it again</li>
          <li>The first use is the slow one, for it opens the model. To have that at the start, leave <code>.lazy</code> out</li>
          <li>It takes a value of any type. Without it, <code>by</code> takes a model, a text, a list, a number, a Boolean, a <code>FloatArray</code> or a <code>LongArray</code></li>
          <li><code>val label by ortClosable("once").lazy {'{'} ... {'}'}</code> closes what it opened when the block ends, so have it give the answer, not the model</li>
          <li>Don't use the value once its scope is freed: the block doesn't run again. An imported model then opens itself again outside the scope, and one of <code>modelBuilder</code> throws an <code>IllegalStateException</code></li>
          <li><code>ortAsync</code> has no <code>.lazy</code>: it starts at once and waits where its value is read</li>
        </ul>
        <p>Without a <code>withInterpreter</code> block, import each one you call from <code>vektor.ortScopes</code>, and <code>vektor.ortScopes</code> itself for what they keep:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.initModel
import vektor.ortScopes
import vektor.ortScopes.ortStatic

fun main() {
    val model by ortStatic("sentiment") { initModel("sst2") }
    println(model.predict("I love this library"))
    ortScopes.print().forEach(::println)
    ortScopes.freeAll()
}`}</Code>
        </CodeBox>
        <p>To take a text, a list or a number with <code>by</code> there, as in <code>val label by ortClosable {'{'} ... {'}'}</code>, also write <code>import vektor.ortScopes.getValue</code>. A model needs no such import, and inside a block or a script nothing does.</p>
        <p>Every block, with its signature: <a href="libraryApiSessions.html#sessions-scopes-and-resources">API: sessions and errors</a>.</p>
      </Section>

      <Section id="delegation-redirect">
        <h2 id="delegation">Delegation</h2>
        <p>Two calls return a value a Kotlin <code>val … by</code> can hold. Each works inside a block as in a script:</p>
        <Entry name={<><code>val shout by template("shout")</code><br /><code>shout("hello")</code></>}>
          <p>A saved template (<code>AMP/templates</code>) running in the background. Each call sends it one input and returns its next output. It starts on the first call and ends with the block.</p>
          <p><Label>From Java:</Label> <code>try (TemplateDelegate shout = api.template("shout")) {'{'} shout.invoke("hello"); {'}'}</code></p>
        </Entry>
        <Entry name={<>val m by sessionMod("intents")</>}>
          <p>A snapshot of a model Vektor trained (<code>AMP/models/intents</code>), shared and read-only. It goes when the block's run ends.</p>
          <p><Label>From Java:</Label> <code>try (SessionMod m = api.sessionMod("intents")) {'{'} m.predict(text); {'}'}</code></p>
        </Entry>
        <p>Save the template once, from a file, with the <code>vektor</code> command:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor template save --name shout --path shout.kts`}</Code>
        </CodeBox>
        <CodeBox label="Kotlin">
          <Code lang="kotlin" file="shout.kts">{`while (true) {
    val line = input() ?: break
    output(line.uppercase() + "!")
}`}</Code>
        </CodeBox>
        <p>Java has no <code>by</code>; it holds the same objects and closes them with <code>try</code>-with-resources. <code>TemplateDelegate</code> is in <code>org.example.project.components.terminal.window.controller.script</code>, <code>SessionMod</code> in <code>….controller.modules</code>.</p>
      </Section>

      <Section id="sessions-redirect">
        <h2 id="sessions-live">Sessions, live</h2>
        <p>From its first use of Vektor, a program answers the interpreter on a socket of its own, as <code>vektor run</code> and the prompt do. So <code>vektor session list</code>, typed in any terminal, shows what every program using the same AMP folder holds right now, and <code>vektor session terminate</code> closes a session inside a program, which keeps running. Nothing needs to stop to be looked at.</p>
        <p>A program opens a model and keeps it (<code>ortStatic</code>), then checks every second whether it is still open:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.initModel
import vektor.ortScopes.ortStatic
import vektor.sessions

val held by ortStatic("held") { initModel("sst2") }
for (second in 1..40) {
    Thread.sleep(1000)
    if (sessions().isEmpty()) { println("closed from outside after \${second}s, and this program is still running"); break }
}`}</Code>
        </CodeBox>
        <p>While it runs, in another terminal:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 5]}>{`vektor session list
pid 59380 · library MainKt · since 00:12:40
  #1  onnx:sst2 · ONNX session · static held
vektor session terminate 59380#1
1 session closed in process 59380`}</Code>
        </CodeBox>
        <p>And the program printed:</p>
        <CodeBox label="Output">
          <Code>{`closed from outside after 2s, and this program is still running`}</Code>
        </CodeBox>
        <Entry name="vektor session list">
          <p>Every process using this AMP folder, with its pid, what it is (<code>library {'<'}main class{'>'}</code>, <code>vektor run main.kts</code>, <code>vektor prompt</code>) and when it started, and the sessions each has open, with their scopes.</p>
        </Entry>
        <Entry name={<><code>vektor session terminate {'<'}pid{'>'}#{'<'}id{'>'}</code></>}>
          <p>Closes that session in that process. <code>{'<'}pid{'>'}:{'<'}name{'>'}</code> closes by name, <code>{'<'}pid{'>'}:all</code> every session of the process.</p>
        </Entry>
        <Entry name={<><code>:session</code>, <code>:terminate {'<'}pid{'>'}#{'<'}id{'>'}</code></>}>
          <p>The same at the prompt, which lists its own sessions first.</p>
        </Entry>
        <p>From inside the program, the same views:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import vektor.onLog
import vektor.sessions
import vektor.terminate

onLog { line -> println("[vektor] $line") }
val open = sessions()
val closed = terminate("sst2")`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import static vektor.vektor.onLog;
import static vektor.vektor.sessions;
import static vektor.vektor.terminate;

onLog(line -> System.out.println("[vektor] " + line));
List<String> open = sessions();
int closed = terminate("sst2");`}</Code>
          </When>
        </CodeBox>
        <p><code>onLog</code> hands you the console's lines, <code>sessions</code> lists this process's sessions, and <code>terminate</code> closes a model by its name, one session by its number as <code>"#3"</code>, or <code>"all"</code>.</p>
        <p>Inside a Java block, <code>api.getSessions()</code> and <code>api.ortSessions()</code> give them as objects, with their scopes.</p>
        <p>How it works: each process opens a Unix domain socket, <code>AMP/live/{'<'}pid{'>'}.sock</code>. When the AMP folder's path is too long for a socket, it goes in a short folder under <code>/tmp</code> named after the AMP folder instead. The folder is yours alone (mode 700). A socket answers two requests and nothing else: <code>list</code> and <code>terminate</code>. No code runs through it. It costs one idle thread per process, and nothing is loaded or kept in memory for it. A process that ends removes its socket, and one left by a process that died is removed the next time anyone lists.</p>
      </Section>

      <Section id="differences-redirect">
        <h2 id="in-a-program-not-a-script">In a program, not a script</h2>
        <p>The calls are the same objects as in a <code>main.kts</code>. A few things differ because there is no script around them:</p>
        <Entry name={<><code>environment(SettingsEnv("ml"))</code> picks the env</>}>
          <p><code>withInterpreter("--env", "ml") {'{'} ... {'}'}</code>. <code>environment</code> and <code>dependency</code> are names only a script has.</p>
        </Entry>
        <Entry name={<><code>implementation("g:m:v")</code> puts a package on the script's classpath</>}>
          <p>It adds the package to the env, for the scripts and templates that run in it. Your program's own classpath comes from your build: add the dependency there.</p>
        </Entry>
        <Entry title="No call needs a prefix in Kotlin">
          <p>Kotlin calls them bare inside the block. Java calls the ones it imported bare too, and the rest on the block's argument (<code>api.template(...)</code>); it passes every argument, since Java has no default values.</p>
        </Entry>
        <Entry name={<><code>error("…")</code> logs an error line</>}>
          <p>The same inside a Kotlin block: <code>error</code> there is the interpreter's, not Kotlin's <code>error()</code>, so it doesn't throw. Use <code>throw</code> to stop the block.</p>
        </Entry>
        <Entry title="The run ends with the file">
          <p>It ends with the block. <code>serve(...)</code> keeps answering while your program runs; stop it with <code>stopServing</code>.</p>
        </Entry>
      </Section>

      <Section id="errors-redirect">
        <h2 id="errors-and-pitfalls">Errors and pitfalls</h2>
        <p>Errors of the build, before a program runs, are on <a href="firstRun-the-first-prediction.html">If it fails</a>.</p>
        <Entry name="IllegalArgumentException: no model 'x' in …/models">
          <p>The name isn't in the AMP folder in use. <code>vektor model list</code> shows what is there; <code>importFromHuggingFace</code> brings it.</p>
        </Entry>
        <Entry title="A model refused with its reason">
          <p>It failed its check on its first open, and stays refused until it passes. The reason says what went wrong. <code>vektor model check {'<'}name{'>'}</code> checks it again.</p>
        </Entry>
        <Entry name={<><code>IllegalStateException</code> from <code>useAmp</code></>}>
          <p>Something already used the AMP folder. Call <code>useAmp</code> first in <code>main</code>.</p>
        </Entry>
        <Entry name={<><code>vektor session list</code> doesn't show a running program</>}>
          <p>The program uses another AMP folder (give both the same <code>VEKTOR_AMP_DIR</code>), or it hasn't used Vektor yet: it answers from its first call on.</p>
        </Entry>
        <Entry title="A model used after its block fails as closed">
          <p>The block closed it when it ended. Return the answer, not the model, or open the model with <code>initModel</code> and close it yourself.</p>
        </Entry>
        <Entry name={<><code>error("…")</code> in a Kotlin block doesn't stop it</>}>
          <p>It is the interpreter's <code>error</code>, which logs. Use <code>throw</code>.</p>
        </Entry>
        <Entry title="An ExecuTorch model fails to load native code">
          <p>Add <code>--enable-native-access=ALL-UNNAMED</code> to the JVM arguments.</p>
        </Entry>
        <p>The classes a model hands back live in the runtime's internal packages (<code>org.example.project…</code>) for now. Only the functions of the package <code>vektor</code> are meant as stable entry points; the package names of the others may change.</p>
      </Section>
    </>
  );
}
