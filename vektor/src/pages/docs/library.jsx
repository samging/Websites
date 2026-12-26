import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "Vektor as a library";
export const description = "Everything a main.kts calls, a Java or Kotlin program calls too";

/** The sections the side menu lists under the page */
export const sections = [
  ["overview-redirect", "What it is"],
  ["setup-redirect", "Set it up"],
  ["first-redirect", "A first program"],
];

export default function Library() {
  return (
    <>
      <Section id="library-top">
        <h1 id="page-amie-as-a-library">Vektor as a library</h1>
        <p>Everything a <code>main.kts</code> calls, a Java or Kotlin program calls too: <code>initMod</code>, <code>initModOptim</code>, <code>sessionMod</code>, <code>group</code>, <code>huggingFace</code>, the <code>ort…</code> blocks, the templates and the rest, with the interpreter's sessions, scopes and envs managing them.</p>
      </Section>

      <Section id="overview-redirect">
        <h2 id="what-it-is">What it is</h2>
        <p>The Vektor interpreter is two layers: the <code>vektor</code> command (the prompt, <code>vektor run</code>, the subcommands) and the engine under it, the <code>runtime</code> module, which holds the API and the managers: the model sessions, the ort scopes, the runs, the envs, the templates and the jobs. A program uses the engine of the installed interpreter, its own jars (<a href="#setup-redirect">Set it up</a>), through <code>org.amie.api.AmieModels</code>, and the interpreter sees what the program is running while it runs (<a href="libraryRuns.html#sessions-redirect">Sessions, live</a>). It uses the engine in two ways:</p>
        <ul>
          <li><strong>The whole API in a block</strong>: <code>AmieModels.run("name", amie -{'>'} …)</code> hands the block the interpreter's API, the object a <code>main.kts</code> calls, and runs it as the interpreter runs a script. See <a href="libraryAmieModels.html#block-redirect">The whole API</a>.</li>
          <li><strong>A model directly</strong>: <code>AmieModels.open(name)</code> and the calls beside it, for a program that only asks models.</li>
        </ul>
        <p>Either way, a program gets what the <code>vektor</code> command gets:</p>
        <ul>
          <li>the same AMP folder, so models imported at the prompt open in the program and the other way round;</li>
          <li>the same check on a model's first open, recorded in <code>AMP/models/checks.json</code>, and the same refusal of a model that fails it;</li>
          <li>the same answers: labels and scores from encoders, decoded text from pairs, chats from text-generation models, tensors from the rest;</li>
          <li>the same runtimes: ONNX Runtime, DJL's PyTorch and TensorFlow, and ExecuTorch through <code>openOptim</code>.</li>
        </ul>
        <p>A model comes back as an <code>InteractionModel</code>. It is <code>AutoCloseable</code>, so <code>try</code>-with-resources frees its native session when the block ends.</p>
        <p>The examples on this page ran from separate Gradle projects, against an installed interpreter and a scratch AMP folder. The outputs shown are the ones they printed.</p>
      </Section>

      <Section id="setup-redirect">
        <h2 id="set-it-up">Set it up</h2>
        <p>New to it? <a href="firstRun.html">First run</a> goes from installing Vektor to a first prediction in Kotlin, with Gradle or Maven and a Hub import.</p>
        <p>The library is one dependency, <code>org.amie:amie-runtime</code>. It comes with the install, in a Maven repository inside it, so a program always builds against the Vektor on your machine and nothing is downloaded from elsewhere for it. Install Vektor once, from the root of the AmieCli checkout:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[3]}>{`amie/install.sh   # vektor in ~/.local/bin, the library in ~/.local/lib/amie/repo
vektor lib repo     # where the library is
/Users/you/.local/lib/amie/repo`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[3]}>{`amie/install.sh   # vektor in ~/.local/bin, the library in ~/.local/lib/amie/repo
vektor lib repo     # where the library is
/home/you/.local/lib/amie/repo`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[4]}>{`winget install EclipseAdoptium.Temurin.25.JDK   # Vektor runs on a JDK 25
.\\gradlew.bat :amie:installDist                 # vektor.bat in vektor\\build\\install\\amie\\bin, the library in ..\\repo
vektor lib repo                                   # where the library is
C:\\Users\\you\\AmieCli\\amie\\build\\install\\amie\\repo`}</Code>
          </When>
        </CodeBox>
        <p>Then add it to your project's <code>build.gradle.kts</code>:</p>
        <CodeBox label="build.gradle.kts">
          <Code lang="kotlin">{`plugins { kotlin("jvm") version "2.3.21"; application }
repositories {
    // Vektor's library, from its install. On Windows: the folder \`vektor lib repo\` prints
    maven(uri(File(System.getProperty("user.home"), ".local/lib/amie/repo")))
    mavenCentral()
}
dependencies { implementation("org.amie:amie-runtime:1.2.0") }
kotlin { jvmToolchain(25) }
application { mainClass.set("demo.MainKt") }`}</Code>
        </CodeBox>
        <p>Without Gradle, <code>vektor lib classpath</code> prints every jar joined for <code>java -cp</code>:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`java -cp "build/classes:$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`java -cp "build/classes:$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`java -cp "build/classes;$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
        </CodeBox>
        <Entry title="The library, and nothing else">
          <p>The dependency brings the runtime and what it needs to run a model. Your compile classpath gets the API, the Kotlin library, coroutines and <code>kotlinx-serialization-json</code>; the rest is there only when the program runs. No web framework, logging backend or terminal library comes with it, so your own versions of those never meet Vektor's.</p>
        </Entry>
        <Entry title="Windows">
          <p>The repository is in the build: <code>{'maven(uri("C:/Users/you/AmieCli/amie/build/install/amie/repo"))'}</code>, the folder <code>vektor lib repo</code> prints.</p>
        </Entry>
        <Entry title="The installed interpreter">
          <p><code>AmieModels</code> checks, on its first call, that its classes come from an install: the <code>repo</code> or <code>lib</code> folder beside <code>bin/vektor</code>. Anything else, such as a copied jar, is refused with an <code>IllegalStateException</code> that says so. Your program and the <code>vektor</code> you type are then always the same version, so each can read what the other is running.</p>
        </Entry>
        <Entry title="Java 25">
          <p>The library is compiled for Java 25. In IntelliJ, set it as the project's SDK; the toolchain line in the build does the same for Gradle.</p>
        </Entry>
        <Entry title={<>Gradle 9 for a <code>build.gradle.kts</code></>}>
          <p>Gradle 8's built-in Kotlin can't read a Java 25 or newer version string, and fails before compiling anything with only "25.0.2" (or "27.0.1.1") as the message. Use Gradle 9.2 or newer, or run the Gradle daemon on Java 21 and keep the Java 25 toolchain, as AmieCli's own build does.</p>
        </Entry>
        <Entry name="--enable-native-access=ALL-UNNAMED">
          <p>Only for ExecuTorch (<code>openOptim</code>): add it to the <code>java</code> command or to <code>applicationDefaultJvmArgs</code>.</p>
        </Entry>
        <p>Reinstalling Vektor updates every program that uses it the next time it starts. A build without Vektor installed says that <code>org.amie:amie-runtime</code> could not be found.</p>
      </Section>

      <Section id="first-redirect">
        <h2 id="a-first-program">A first program</h2>
        <p>One program that opens a model through each scope block: the calls that decide how long what you open stays open. It imports a sentiment classifier from Hugging Face the first time, then asks it inside each block:</p>
        <CodeBox by={["lang"]} names={{"kotlin": "src/main/kotlin/demo/Main.kt", "java": "src/main/java/demo/Main.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import org.amie.api.AmieModels

fun main() {
    val hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english"

    AmieModels.run("first-program") {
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

import org.amie.api.AmieModels;
import org.example.project.components.terminal.integrations.amiePilot.InteractionModel;

public class Main {
    public static void main(String[] args) throws Exception {
        String hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english";

        AmieModels.run("first-program", amie -> {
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
        <p>Run it. It uses the app's own AMP folder, the one the <code>vektor</code> command uses; <code>AMIE_AMP_DIR=/path/to/AMP</code> in the environment names another.</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5, 6, 7]}>{`gradle run
POSITIVE
{NEGATIVE=0.9996912, POSITIVE=3.088138E-4}
POSITIVE
sentiment: ONNX model_quantized
recent: ONNX model_quantized, ONNX model_quantized (limited, 2 of 2)
closed: 3`}</Code>
        </CodeBox>
        <Entry name={<><code>AmieModels.run("first-program") {'{'} ... {'}'}</code></>}>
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
    </>
  );
}
