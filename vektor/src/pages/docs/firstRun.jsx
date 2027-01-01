import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "First program";
export const description = "A build file, one source file, and a first answer from a model, in Kotlin or Java";

/** The sections the side menu lists under the page */
export const sections = [
  ["project-redirect", "The build file"],
  ["predict-redirect", "The program"],
  ["run-it", "Run it"],
  ["build-notes", "About the build"],
];

export default function FirstRun() {
  return (
    <>
      <Section id="first-top">
        <h1 id="first-run">First program</h1>
        <p>A program that says whether a sentence is positive or negative. You need Vektor (<a href="install.html">Install</a>) and Gradle 9 or Maven 3.9. Pick your build tool and language once; every box on the site follows.</p>
      </Section>

      <Section id="project-redirect">
        <h2 id="the-build-file">The build file</h2>
        <p>In a new folder:</p>
        <CodeBox by={["build", "lang"]}>
          <When build="gradle">
            <Code lang="kotlin" file="settings.gradle.kts">{`rootProject.name = "first-program"`}</Code>
          </When>
          <When build="gradle" lang="kotlin">
            <Code lang="kotlin" file="build.gradle.kts">{`plugins {
    kotlin("jvm") version "2.3.21"
    application
}

repositories {
    maven(uri(File(System.getProperty("user.home"), ".local/lib/vektor/repo")))
    mavenCentral()
}
dependencies { implementation("org.vektor:vektor-runtime:1.2.0") }

kotlin { jvmToolchain(25) }
application {
    mainClass.set("demo.MainKt")
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED")
}`}</Code>
          </When>
          <When build="gradle" lang="java">
            <Code lang="kotlin" file="build.gradle.kts">{`plugins { application }

repositories {
    maven(uri(File(System.getProperty("user.home"), ".local/lib/vektor/repo")))
    mavenCentral()
}
dependencies { implementation("org.vektor:vektor-runtime:1.2.0") }

java { toolchain { languageVersion.set(JavaLanguageVersion.of(25)) } }
application {
    mainClass.set("demo.Main")
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED")
}`}</Code>
          </When>
          <When build="maven" lang="kotlin">
            <Code lang="xml" file="pom.xml">{`<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>demo</groupId>
  <artifactId>first-program</artifactId>
  <version>1.0</version>

  <properties>
    <kotlin.version>2.3.21</kotlin.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <!-- The installed interpreter's jars: \`vektor lib\` prints the folder; override with -Dvektor.lib=$(vektor lib) -->
    <vektor.lib>\${user.home}/.local/lib/vektor/lib</vektor.lib>
  </properties>

  <dependencies>
    <!-- Compiled against the install's own jars: Vektor's runtime and the Kotlin library its API uses -->
    <dependency>
      <groupId>org.vektor</groupId>
      <artifactId>runtime</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${vektor.lib}/runtime-1.2.0.jar</systemPath>
    </dependency>
    <dependency>
      <groupId>org.jetbrains.kotlin</groupId>
      <artifactId>kotlin-stdlib</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${vektor.lib}/kotlin-stdlib-\${kotlin.version}.jar</systemPath>
    </dependency>
  </dependencies>

  <build>
    <sourceDirectory>src/main/kotlin</sourceDirectory>
    <plugins>
      <plugin>
        <groupId>org.jetbrains.kotlin</groupId>
        <artifactId>kotlin-maven-plugin</artifactId>
        <version>\${kotlin.version}</version>
        <configuration><jvmTarget>25</jvmTarget></configuration>
        <executions>
          <execution>
            <id>compile</id>
            <goals><goal>compile</goal></goals>
          </execution>
        </executions>
      </plugin>
    </plugins>
  </build>
</project>`}</Code>
          </When>
          <When build="maven" lang="java">
            <Code lang="xml" file="pom.xml">{`<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>demo</groupId>
  <artifactId>first-program</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <!-- The installed interpreter's jars: \`vektor lib\` prints the folder; override with -Dvektor.lib=$(vektor lib) -->
    <vektor.lib>\${user.home}/.local/lib/vektor/lib</vektor.lib>
  </properties>

  <dependencies>
    <!-- Compiled against the install's own jars: Vektor's runtime and the Kotlin library its API uses -->
    <dependency>
      <groupId>org.vektor</groupId>
      <artifactId>runtime</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${vektor.lib}/runtime-1.2.0.jar</systemPath>
    </dependency>
    <dependency>
      <groupId>org.jetbrains.kotlin</groupId>
      <artifactId>kotlin-stdlib</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${vektor.lib}/kotlin-stdlib-2.3.21.jar</systemPath>
    </dependency>
  </dependencies>
</project>`}</Code>
          </When>
        </CodeBox>
        <When build="gradle">
          <p>The first repository is Vektor's library, from its install.</p>
        </When>
        <When build="gradle" os="windows">
          <p>On Windows, put the folder <code>vektor lib repo</code> prints in place of the one under your home, with <code>/</code> in it: <code>{'maven(uri("C:/Users/you/AmieCli/vektor/build/install/vektor/repo"))'}</code>.</p>
        </When>
      </Section>

      <Section id="predict-redirect">
        <h2 id="the-first-prediction">The program</h2>
        <CodeBox by={["lang"]} names={{"kotlin": "src/main/kotlin/demo/Main.kt", "java": "src/main/java/demo/Main.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import vektor.importFromHuggingFace
import vektor.initModel
import vektor.withInterpreter

fun main() {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")

    initModel(name).use { m ->
        println(m.predict("I love this"))
        println(m.scores("This is terrible"))
    }

    val label = withInterpreter { initModel("sst2").predict("What a great day") }
    println(label)
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;
import static vektor.vektor.withInterpreter;

import vektor.InteractionModel;

public class Main {
    public static void main(String[] args) throws Exception {
        String name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");

        try (InteractionModel m = initModel(name)) {
            System.out.println(m.predict("I love this"));
            System.out.println(m.scores("This is terrible"));
        }

        String label = withInterpreter(api -> initModel("sst2").predict("What a great day"));
        System.out.println(label);
    }
}`}</Code>
          </When>
        </CodeBox>
        <ul>
          <li><code>importFromHuggingFace</code> downloads the model into <code>AMP/models/onnx/sst2</code> once, and finds it there after</li>
          <li><code>initModel</code> opens it for the first prediction, and it is closed at the end of its block</li>
          <li><code>withInterpreter</code> does the same in a run, which closes what it opened</li>
        </ul>
      </Section>

      <Section id="run-it">
        <h2>Run it</h2>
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
            <Code lang="shell">{`mvn -q -Dvektor.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When build="maven" lang="kotlin" os="linux">
            <Code lang="shell">{`mvn -q -Dvektor.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When build="maven" lang="kotlin" os="windows">
            <Code lang="shell">{`mvn -q "-Dvektor.lib=$(vektor lib)" compile
java -cp "target/classes;$(vektor lib classpath)" demo.MainKt`}</Code>
          </When>
          <When build="maven" lang="java" os="mac">
            <Code lang="shell">{`mvn -q -Dvektor.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.Main`}</Code>
          </When>
          <When build="maven" lang="java" os="linux">
            <Code lang="shell">{`mvn -q -Dvektor.lib="$(vektor lib)" compile
java -cp "target/classes:$(vektor lib classpath)" demo.Main`}</Code>
          </When>
          <When build="maven" lang="java" os="windows">
            <Code lang="shell">{`mvn -q "-Dvektor.lib=$(vektor lib)" compile
java -cp "target/classes;$(vektor lib classpath)" demo.Main`}</Code>
          </When>
        </CodeBox>
        <p>Does the build say <code>Unresolved reference 'vektor'</code>? Your Vektor is older than this page: <a href="install.html#update">update</a> it.</p>
        <p>The first time, it downloads the model (65 MB) and checks it. Then it prints:</p>
        <CodeBox label="Output">
          <Code>{`POSITIVE
{NEGATIVE=0.9996912, POSITIVE=3.088138E-4}
POSITIVE`}</Code>
        </CodeBox>
        <p>A few lines from the libraries under it, such as SLF4J's, may come first. Did something else happen? <a href="firstRun-the-first-prediction.html">If it fails</a>.</p>
        <p>Next: <a href="validModels.html">find a model that does what you need</a>, or see <a href="libraryModels.html">what you can ask one</a>.</p>
      </Section>

      <Section id="build-notes">
        <h2>About the build</h2>
        <Entry title="Where the library comes from">
          <p>From the Vektor installed on your machine, not from Maven Central.</p>
        </Entry>
        <When build="gradle">
          <Entry title="On another computer">
            <p><code>gradle installDist</code> puts the program and every jar it needs, Vektor's too, in <code>build/install</code>. That folder runs where Vektor isn't installed; Java 25 has to be there.</p>
          </Entry>
        </When>
        <Entry title="Java 25">
          <p>The library is compiled for it. In IntelliJ, set it as the project's SDK too.</p>
        </Entry>
        <Entry name="--enable-native-access=ALL-UNNAMED">
          <p>For models on ExecuTorch, which <code>initModelOptimized</code> opens.</p>
        </Entry>
        <When build="maven">
          <Entry title="Maven names the jars">
            <p>Maven would keep its own copy of the library and go on using it after an update, so the jars are <code>system</code> dependencies, with their versions in their names. When an update renames them, <code>ls "$(vektor lib)"</code> shows the new names.</p>
          </Entry>
        </When>
        <Entry title="Which models folder">
          <p>The one <code>vektor</code> uses, the AMP folder. <code>VEKTOR_AMP_DIR=/path/to/AMP</code> in the environment names another.</p>
        </Entry>
        <Entry title="Without a build tool">
          <p><code>vektor lib classpath</code> prints every jar the library needs:</p>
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
        </Entry>
      </Section>
    </>
  );
}
