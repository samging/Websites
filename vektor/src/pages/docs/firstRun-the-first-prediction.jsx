import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "First run";
export const description = "The program imports the model, predicts with it, and does it once more through the whole script API in a run block";

/** The sections the side menu lists under the page */
export const sections = [
  ["predict-redirect", "The first prediction"],
  ["problems-redirect", "If it fails"],
  ["next-redirect", "Next"],
];

export default function FirstRunTheFirstPrediction() {
  return (
    <>
      <Section>
        <h1 id="first-run-2">First run</h1>
      </Section>

      <Section id="predict-redirect">
        <h2 id="the-first-prediction">The first prediction</h2>
        <p>The program imports the model, predicts with it, and does it once more through the whole script API in a <code>run</code> block:</p>
        <CodeBox by={["lang"]} names={{"kotlin": "src/main/kotlin/demo/Main.kt", "java": "src/main/java/demo/Main.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import org.amie.api.AmieModels

fun main() {
    // From Hugging Face into AMP/models/onnx/sst2: downloaded once, found there after
    val name = AmieModels.importFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")

    // The first prediction
    AmieModels.open(name).use { m ->
        println(m.predict("I love this"))
        println(m.scores("This is terrible"))
    }

    // The whole script API as the block's receiver, closed when it ends
    val label = AmieModels.run("first-run") { initMod("sst2").predict("What a great day") }
    println(label)
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import org.amie.api.AmieModels;
import org.example.project.components.terminal.integrations.amiePilot.InteractionModel;

public class Main {
    public static void main(String[] args) throws Exception {
        // From Hugging Face into AMP/models/onnx/sst2: downloaded once, found there after
        String name = AmieModels.importFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");

        // The first prediction
        try (InteractionModel m = AmieModels.open(name)) {
            System.out.println(m.predict("I love this"));
            System.out.println(m.scores("This is terrible"));
        }

        // The whole script API in a block, closed when it ends
        String label = AmieModels.run("first-run", amie -> amie.initMod("sst2").predict("What a great day"));
        System.out.println(label);
    }
}`}</Code>
          </When>
        </CodeBox>
        <p>Run it:</p>
        <CodeBox by={["build", "os"]}>
          <When build="gradle" os="mac">
            <Code lang="shell">{`gradle run`}</Code>
          </When>
          <When build="gradle" os="linux">
            <Code lang="shell">{`gradle run`}</Code>
          </When>
          <When build="gradle" os="windows">
            <Code lang="shell">{`gradle run`}</Code>
          </When>
          <When build="maven" lang="kotlin" os="mac">
            <Code lang="shell">{`mvn -q -Damie.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When build="maven" lang="kotlin" os="linux">
            <Code lang="shell">{`mvn -q -Damie.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When build="maven" lang="kotlin" os="windows">
            <Code lang="shell">{`mvn -q "-Damie.lib=$(vektor lib)" compile
java -cp "target/classes;$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When build="maven" lang="java" os="mac">
            <Code lang="shell">{`mvn -q -Damie.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.Main`}</Code>
          </When>
          <When build="maven" lang="java" os="linux">
            <Code lang="shell">{`mvn -q -Damie.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.Main`}</Code>
          </When>
          <When build="maven" lang="java" os="windows">
            <Code lang="shell">{`mvn -q "-Damie.lib=$(vektor lib)" compile
java -cp "target/classes;$(vektor lib classpath)" demo.Main`}</Code>
          </When>
        </CodeBox>
        <p>On a new AMP folder, the first run downloads the model (65 MB), checks it on its first open and records the check. Then it prints:</p>
        <CodeBox label="Output">
          <Code>{`POSITIVE
{NEGATIVE=0.9996912, POSITIVE=3.088138E-4}
POSITIVE`}</Code>
        </CodeBox>
        <p>The library prints a few log lines of its own around these (ONNX Runtime, the tokenizer). <code>AmieModels.onLog</code> gives you Vektor's own console lines.</p>
        <p>The same in a script, with no project at all:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2]}>{`vektor -c 'log(initMod("sst2").predict("I love this"))'
POSITIVE`}</Code>
        </CodeBox>
        <p>While a program runs, <code>vektor session list</code> in another terminal shows the sessions it holds (<a href="libraryRuns.html#sessions-redirect">Sessions, live</a>).</p>
      </Section>

      <Section id="problems-redirect">
        <h2 id="if-it-fails">If it fails</h2>
        <Entry title={<>"Could not find org.amie:amie-runtime:1.2.0"</>}>
          <p>Vektor isn't installed, it was installed before the library had a repository of its own, or the build names another folder. Run <code>amie/install.sh</code> again and compare the folder in <code>build.gradle.kts</code> with what <code>vektor lib repo</code> prints.</p>
        </Entry>
        <Entry title={<>"A problem occurred starting process 'command 'vektor''"</>}>
          <p>The build still runs <code>vektor lib</code>, as these pages once said to. An IDE opened from the Dock or the Start menu doesn't have your terminal's <code>PATH</code>, so it can't find the command. Take the library from its repository, as in <a href="firstRun.html#project-redirect">the build file</a>: it runs nothing.</p>
        </Entry>
        <Entry title={<>"Unresolved reference 'mainClass'", or 'application'</>}>
          <p>The <code>application {'{ }'}</code> block needs the <code>application</code> plugin: put it in <code>plugins {'{ }'}</code>, as a project made by IntelliJ doesn't have it.</p>
        </Entry>
        <Entry title={<>"Unsupported class file major version 70" (or 69, 71)</>}>
          <p>Gradle itself runs on a Java newer than it knows. In IntelliJ: Settings, Build Tools, Gradle, Gradle JVM: pick Java 25 with Gradle 9.1 or newer, or Java 21. In a terminal, set <code>JAVA_HOME</code> to it. The toolchain in the build still compiles for Java 25.</p>
        </Entry>
        <Entry name="vektor: command not found">
          <p><code>~/.local/bin</code> isn't on the <code>PATH</code> of that terminal: see <a href="firstRun.html#install-redirect">Install Vektor</a>. A Gradle build doesn't need it.</p>
        </Entry>
        <Entry title={<>Gradle stops at once with only "25.0.2" (or another Java version) as the message</>}>
          <p>Gradle 8 on Java 25: use Gradle 9.</p>
        </Entry>
        <Entry title={<>Maven: "Could not find artifact … at specified path …/runtime-1.2.0.jar"</>}>
          <p>The jar has another version now: <code>ls "$(vektor lib)"</code> and change the names in <code>pom.xml</code>.</p>
        </Entry>
        <Entry name="IllegalStateException: Vektor's library runs from the installed interpreter">
          <p>The program's Vektor classes came from somewhere other than the install, such as a copied jar or a build folder. Take it from the repository <code>vektor lib repo</code> prints; with Maven, run with <code>vektor lib classpath</code>.</p>
        </Entry>
        <Entry title={<>"… is gated: accept its terms …" or "HF_TOKEN can't read …"</>}>
          <p>The repo needs a token: <a href="hfToken.html">set HF_TOKEN</a>, with the account that accepted the terms.</p>
        </Entry>
        <Entry title={<>"no model 'sst2' in …/models"</>}>
          <p>The model is in another AMP folder. Import it there, or give the program and <code>vektor</code> the same <code>AMIE_AMP_DIR</code>.</p>
        </Entry>
      </Section>

      <Section id="next-redirect">
        <h2 id="next">Next</h2>
        <ul>
          <li><a href="library.html">Vektor as a library</a>: everything a program calls, from Kotlin or Java, the <code>run</code> block, delegation, background work, and the live view of sessions.</li>
          <li><a href="gettingStarted.html">Getting started</a>: the prompt, scripts and the app.</li>
          <li><a href="modelDirectory.html">The model directory</a>: what an AMP folder holds.</li>
        </ul>
      </Section>
    </>
  );
}
