import { Code, CodeBox, Entry, Label, Section, When } from "../../components/index.js";

export const title = "Runs and sessions";
export const description = "Two calls return a value a Kotlin val … by can hold.";

/** The sections the side menu lists under the page */
export const sections = [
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
        <p>The template above was saved by the installed interpreter, into the same AMP folder the program uses:</p>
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
        <p>From its first call to <code>AmieModels</code>, a program answers the interpreter on a socket of its own, as <code>vektor run</code> and the prompt do. So <code>vektor session list</code>, typed in any terminal, shows what every program using the same AMP folder holds right now, and <code>vektor session terminate</code> closes a session inside a program, which keeps running. Nothing needs to stop to be looked at.</p>
        <p>A program opens a model and keeps it (<code>ortStatic</code>), then checks every second whether it is still open:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`AmieModels.script().ortStatic("held") { AmieModels.script().initMod("sst2") }
for (second in 1..40) {
    Thread.sleep(1000)
    if (AmieModels.sessions().isEmpty()) { println("closed from outside after \${second}s, and this program is still running"); break }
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
            <Code lang="kotlin">{`AmieModels.onLog { line -> println("[vektor] $line") }   // the console's lines
val open = AmieModels.sessions()                       // this process's sessions
val closed = AmieModels.terminate("#3")                // or a name, or "all"`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`AmieModels.onLog(line -> System.out.println("[vektor] " + line));   // the console's lines
List<String> open = AmieModels.sessions();                          // this process's sessions
int closed = AmieModels.terminate("#3");                             // or a name, or "all"`}</Code>
          </When>
        </CodeBox>
        <p>Inside a block, <code>amie.getSessions()</code>, <code>amie.ortSessions()</code> and <code>amie.getOrtScopes()</code> give them as objects, with their scopes.</p>
        <p>How it works: each process opens a Unix domain socket, <code>AMP/live/{'<'}pid{'>'}.sock</code>. When the AMP folder's path is too long for a socket, it goes in a short folder under <code>/tmp</code> named after the AMP folder instead. The folder is yours alone (mode 700). A socket answers two requests and nothing else: <code>list</code> and <code>terminate</code>. No code runs through it. It costs one idle thread per process, and nothing is loaded or kept in memory for it. A process that ends removes its socket, and one left by a process that died is removed the next time anyone lists.</p>
      </Section>

      <Section id="differences-redirect">
        <h2 id="in-a-program-not-a-script">In a program, not a script</h2>
        <p>The calls are the same objects as in a <code>main.kts</code>. A few things differ because there is no script around them:</p>
        <Entry name={<><code>environment(SettingsEnv("ml"))</code> picks the env</>}>
          <p><code>AmieModels.run(name, "ml", block)</code>. <code>environment</code> and <code>dependency</code> are names only a script has.</p>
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
        <Entry name="IllegalArgumentException: no model 'x' in …/models">
          <p>The name isn't in the AMP folder in use. <code>vektor model list</code> shows what is there; <code>importFromHub</code> brings it.</p>
        </Entry>
        <Entry title="A model refused with its reason">
          <p>It failed its check on its first open, and stays refused until it passes. The reason says what it lacks, for example a <code>tokenizer.json</code>, and whose to put in its folder. <code>vektor model check {'<'}name{'>'}</code> checks it again.</p>
        </Entry>
        <Entry name={<><code>IllegalStateException</code> from <code>useAmp</code></>}>
          <p>Something already used the AMP folder. Call <code>useAmp</code> first in <code>main</code>.</p>
        </Entry>
        <Entry title="Gradle fails at once with only a Java version as the message">
          <p>Gradle 8 with a <code>build.gradle.kts</code> on Java 25 or newer. Use Gradle 9: see <a href="library.html#setup-redirect">Set it up</a>.</p>
        </Entry>
        <Entry name="IllegalStateException: Vektor's library runs from the installed interpreter">
          <p>The program's Vektor classes don't come from an install: from a build folder, an IDE or a copied jar. Install Vektor and take the library from the repository <code>vektor lib repo</code> names.</p>
        </Entry>
        <Entry title={<>The build can't find <code>org.amie:amie-runtime</code></>}>
          <p>Vektor isn't installed, or the build names another folder than <code>vektor lib repo</code> prints. Install it with <code>amie/install.sh</code>.</p>
        </Entry>
        <Entry name={<><code>vektor session list</code> doesn't show a running program</>}>
          <p>The program uses another AMP folder (give both the same <code>AMIE_AMP_DIR</code>), or it hasn't called <code>AmieModels</code> yet: it answers from its first call on.</p>
        </Entry>
        <Entry title="A model used after its block fails as closed">
          <p>The block closed it when it ended. Return the answer, not the model, or open the model with <code>AmieModels.open</code> and close it yourself.</p>
        </Entry>
        <Entry name={<><code>error("…")</code> in a Kotlin block doesn't stop it</>}>
          <p>It is the interpreter's <code>error</code>, which logs. Use <code>throw</code>.</p>
        </Entry>
        <Entry title="An ExecuTorch model fails to load native code">
          <p>Add <code>--enable-native-access=ALL-UNNAMED</code> to the JVM arguments.</p>
        </Entry>
        <p>The classes a model hands back live in the runtime's internal packages (<code>org.example.project…</code>) for now. Only <code>org.amie.api.AmieModels</code> is meant as the stable entry point; the package names of the others may change.</p>
      </Section>
    </>
  );
}
