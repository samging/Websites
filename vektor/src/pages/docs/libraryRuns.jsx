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
        // From Hugging Face into AMP/models/onnx/sst2: downloaded once, found there after
        val name = huggingFace(hub, "sst2")

        // ortClosable: what the block opens is closed when the block ends
        val label = ortClosable("once") { initMod(name).predict("I love this library") }
        println(label)

        // ortStatic: kept open after the block, and after the run, until it is freed
        val model = ortStatic("sentiment") { initMod(name) }
        println(model.scores("This is terrible"))

        // ortLimited: at most 2 kept; opening a third closes the oldest
        repeat(3) { ortLimited("recent", 2) { initMod(name) } }

        // ortAsync: the block runs on a thread of its own while the run goes on
        val job = ortAsync("background") { initMod(name).predict("What a great day") }
        println(job.await())

        // What is kept, by name; then closed
        ortScopes.print().forEach(::println)
        println("closed: \${ortScopes.freeAll()}")
    }
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import org.example.project.components.terminal.integrations.amiePilot.InteractionModel;

import static vektor.Vektor.withInterpreter;

public class Main {
    public static void main(String[] args) throws Exception {
        String hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english";

        withInterpreter(amie -> {
            // From Hugging Face into AMP/models/onnx/sst2: downloaded once, found there after
            String name = amie.huggingFace(hub, "sst2");

            // ortClosable: what the block opens is closed when the block ends
            String label = amie.ortClosable("once", () -> amie.initMod(name).predict("I love this library"));
            System.out.println(label);

            // ortStatic: kept open after the block, and after the run, until it is freed
            InteractionModel model = amie.ortStatic("sentiment", () -> amie.initMod(name));
            System.out.println(model.scores("This is terrible"));

            // ortLimited: at most 2 kept; opening a third closes the oldest
            for (int i = 0; i < 3; i++) amie.ortLimited("recent", 2, () -> amie.initMod(name));

            // ortAsync: the block runs on a thread of its own while the run goes on
            var job = amie.ortAsync("background", () -> amie.initMod(name).predict("What a great day"));
            System.out.println(job.await());

            // What is kept, by name; then closed
            amie.getOrtScopes().print().forEach(System.out::println);
            System.out.println("closed: " + amie.getOrtScopes().freeAll());
            return null;
        });
    }
}`}</Code>
          </When>
        </CodeBox>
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
          <p>A run: inside it the whole script API is there. What the block opens outside the keeping blocks below is closed when the run ends. In Java the block is a lambda given the API as <code>amie</code>, and it returns a value, here <code>null</code>.</p>
        </Entry>
        <Entry name={<>huggingFace(hub, "sst2")</>}>
          <p>Downloads the model (65 MB) into <code>AMP/models/onnx/sst2</code> the first time and returns its name. Later runs find it there and download nothing.</p>
        </Entry>
        <Entry name={<><code>ortClosable("once") {'{'} ... {'}'}</code></>}>
          <p>What the block opens is closed when the block ends, however it ends. For a model you need for a moment.</p>
        </Entry>
        <Entry name={<><code>ortStatic("sentiment") {'{'} ... {'}'}</code></>}>
          <p>What the block opens stays open after the block, and after the run, until <code>ortScopes.free("sentiment")</code> or the end of the program. Keep the model it returns and ask it later; running the block again opens another one.</p>
        </Entry>
        <Entry name={<><code>ortLimited("recent", 2) {'{'} ... {'}'}</code></>}>
          <p>Keeps at most 2 under the name: opening a third closes the oldest. That is the output's <code>recent: … (limited, 2 of 2)</code>.</p>
        </Entry>
        <Entry name={<><code>ortRequired("name") {'{'} ... {'}'}</code></>}>
          <p>Not in the program: keeps what it opens only while another open model needs it, such as a group over a model the block opened.</p>
        </Entry>
        <Entry name={<><code>ortAsync("background") {'{'} ... {'}'}</code></>}>
          <p>Runs the block on a thread of its own and returns an <code>OrtJob</code> at once; <code>await()</code> waits and gives the block's value. What the block opened is closed when it ends.</p>
        </Entry>
        <Entry name={<><code>ortScopes.print()</code>, <code>ortScopes.freeAll()</code></>}>
          <p>What the keeping blocks hold, by name, then all of it closed: 3, the static model and the two limited ones. In Java, <code>amie.getOrtScopes()</code>.</p>
        </Entry>
        <p>Every block, with its signature: <a href="libraryApiSessions.html#sessions-scopes-and-resources">API: sessions and errors</a>.</p>
      </Section>

      <Section id="delegation-redirect">
        <h2 id="delegation">Delegation</h2>
        <p>Two calls return a value a Kotlin <code>val … by</code> can hold. Each works inside a block as in a script:</p>
        <Entry name={<><code>val shout by template("shout")</code><br /><code>shout("hello")</code></>}>
          <p>A saved template (<code>AMP/templates</code>) running in the background. Each call sends it one input and returns its next output. It starts on the first call and ends with the block.</p>
          <p><Label>From Java:</Label> <code>try (TemplateDelegate shout = amie.template("shout")) {'{'} shout.invoke("hello"); {'}'}</code></p>
        </Entry>
        <Entry name={<>val m by sessionMod("intents")</>}>
          <p>A snapshot of a model Vektor trained (<code>AMP/models/intents</code>), shared and read-only. It goes when the block's run ends.</p>
          <p><Label>From Java:</Label> <code>try (SessionMod m = amie.sessionMod("intents")) {'{'} m.predict(text); {'}'}</code></p>
        </Entry>
        <p>Save the template once, from a file, with the <code>vektor</code> command:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor template save shout shout.kts`}</Code>
        </CodeBox>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`while (true) {                   // shout.kts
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
          <Code lang="kotlin">{`withInterpreterScript().ortStatic("held") { withInterpreterScript().initMod("sst2") }
for (second in 1..40) {
    Thread.sleep(1000)
    if (withInterpreterSessions().isEmpty()) { println("closed from outside after \${second}s, and this program is still running"); break }
}`}</Code>
        </CodeBox>
        <p>While it runs, in another terminal:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 5]}>{`vektor session list
pid 59380 · library MainKt · since 00:12:40
  #1  onnx:model_quantized · ONNX session · static held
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
            <Code lang="kotlin">{`withInterpreterOnLog { line -> println("[vektor] $line") }   // the console's lines
val open = withInterpreterSessions()                         // this process's sessions
val closed = withInterpreterTerminate("#3")                  // or a name, or "all"`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`withInterpreterOnLog(line -> System.out.println("[vektor] " + line));   // the console's lines
List<String> open = withInterpreterSessions();                          // this process's sessions
int closed = withInterpreterTerminate("#3");                            // or a name, or "all"`}</Code>
          </When>
        </CodeBox>
        <p>Inside a block, <code>amie.getSessions()</code>, <code>amie.ortSessions()</code> and <code>amie.getOrtScopes()</code> give them as objects, with their scopes.</p>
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
        <Entry title="Every call needs no prefix">
          <p>Java calls them on the block's argument (<code>amie.initMod(...)</code>) and passes every argument, since Java has no default values. Kotlin calls them bare inside the block.</p>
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
          <p>The name isn't in the AMP folder in use. <code>vektor model list</code> shows what is there; <code>withInterpreterImportFromHub</code> brings it.</p>
        </Entry>
        <Entry title="A model refused with its reason">
          <p>It failed its check on its first open, and stays refused until it passes. The reason says what went wrong. <code>vektor model check {'<'}name{'>'}</code> checks it again.</p>
        </Entry>
        <Entry name={<><code>IllegalStateException</code> from <code>withInterpreterUseAmp</code></>}>
          <p>Something already used the AMP folder. Call <code>withInterpreterUseAmp</code> first in <code>main</code>.</p>
        </Entry>
        <Entry name={<><code>vektor session list</code> doesn't show a running program</>}>
          <p>The program uses another AMP folder (give both the same <code>AMIE_AMP_DIR</code>), or it hasn't used Vektor yet: it answers from its first call on.</p>
        </Entry>
        <Entry title="A model used after its block fails as closed">
          <p>The block closed it when it ended. Return the answer, not the model, or open the model with <code>withInterpreterOpen</code> and close it yourself.</p>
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
