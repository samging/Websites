import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "First run";
export const description = "From nothing to a first prediction in a Kotlin or Java program";

/** The sections the side menu lists under the page */
export const sections = [
  ["install-redirect", "Install Vektor"],
  ["project-redirect", "The build file"],
  ["import-redirect", "Import from Hugging Face"],
];

export default function FirstRun() {
  return (
    <>
      <Section id="first-top">
        <h1 id="first-run">First run</h1>
        <p>From nothing to a first prediction in a Kotlin or Java program: install Vektor, write the build file, import a model from Hugging Face, and predict.</p>
      </Section>

      <Section id="install-redirect">
        <h2 id="install-amie">Install Vektor</h2>
        <p>The library comes with the interpreter, so Vektor is installed first, once. From the root of an AmieCli checkout:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`amie/install.sh`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`amie/install.sh`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`winget install EclipseAdoptium.Temurin.25.JDK   # Vektor runs on a JDK 25
.\\gradlew.bat :amie:installDist                 # vektor in vektor\\build\\install\\amie`}</Code>
          </When>
        </CodeBox>
        <p>It builds Vektor, puts the command in <code>~/.local/bin</code> and the library in <code>~/.local/lib/amie/repo</code>, and installs a JDK 25 when none is found. It also clones AmieConversion, the converters <code>initModOptim</code> uses, into <code>~/.local/share/amie/addOn/amieConvertor</code>. Vektor runs without them: until they are set up, <code>initModOptim</code> runs a model on ONNX Runtime and says why. On Windows there is no installer: install a JDK 25, then build Vektor with the Gradle wrapper. Vektor is then in <code>amie\build\install\amie</code>, with <code>vektor.bat</code> in its <code>bin</code> and the library in its <code>repo</code>; AmieConversion isn't set up there, so <code>initModOptim</code> runs models on ONNX Runtime. The Windows commands on these pages are for PowerShell 7.</p>
        <p>When the installer says <code>~/.local/bin</code> isn't on your <code>PATH</code>, add it: to <code>~/.zshrc</code> on a Mac, <code>~/.bashrc</code> on Linux. On Windows, add Vektor's <code>bin</code> folder to your user <code>Path</code>, from the root of the checkout:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`$bin = "$PWD\\amie\\build\\install\\amie\\bin"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$bin", "User")`}</Code>
          </When>
        </CodeBox>
        <p>Then check it, in a new terminal:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 4]}>{`vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Mac OS X aarch64
vektor lib repo
/Users/you/.local/lib/amie/repo`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 4]}>{`vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Linux amd64
vektor lib repo
/home/you/.local/lib/amie/repo`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2, 4]}>{`vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Windows 11 amd64
vektor lib repo
C:\\Users\\you\\AmieCli\\amie\\build\\install\\amie\\repo`}</Code>
          </When>
        </CodeBox>
        <p><code>vektor lib repo</code> is the Maven repository your project takes the library from. Running <code>amie/install.sh</code> again (on Windows, the Gradle build) updates Vektor, and every program gets the new version the next time it starts.</p>
        <h3 id="converters">The converters, for initModOptim</h3>
        <p><code>initModOptim</code> converts a model before it runs it on ExecuTorch, with Python programs that each have an environment of their own. Nothing is installed into the system's Python. They need <a href="https://docs.astral.sh/uv/">uv</a>, and take about 1.3 GB, 1.9 GB on a Mac, where CoreML's is installed too. From the root of the AmieCli checkout:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`# Vektor and the converters; amie/sharedLibrariesImport.sh --envs is the converters alone
amie/install.sh --envs
# only says whether they work
~/.local/share/amie/addOn/amieConvertor/setupEnvs.sh --check`}</Code>
        </CodeBox>
        <p>Each converter's <code>installer.txt</code> names the script that installs it, and the scripts run side by side. The installer says which ones worked, shows the end of the log of any that didn't (all of it is in <code>installLogs</code>, beside the converters), and then converts a small model as a check.</p>
        <p>Running a converted model also takes the ExecuTorch library <code>libpte_runtime</code>. When the check says it is missing, <code>runtime/build.sh</code> in the converters' folder builds it; until then <code>initModOptim</code> runs models on ONNX Runtime.</p>
        <Entry name="AOTI4onnx">
          <p>ONNX to a PyTorch program, <code>.pt2</code>. Needed for ONNX models</p>
        </Entry>
        <Entry name="pt2Topte">
          <p>That program to ExecuTorch, <code>.pte</code> with its weights in a <code>.ptd</code>. Needed for ONNX models</p>
        </Entry>
        <Entry name="llm2pte">
          <p>A text generation model to ExecuTorch from its Hugging Face weights: <code>setupEnvs.sh llm2pte</code> installs it, <code>--envs</code> doesn't</p>
        </Entry>
        <Entry name="pt2ToMlmodel">
          <p>A PyTorch program to CoreML, <code>.mlpackage</code>, for <code>convertMod</code>. Installed on a Mac</p>
        </Entry>
        <p>A model that computes in 8-bit integers isn't converted: ONNX Runtime runs it many times faster (<a href="gettingStarted-serve-a-model.html#eight-bit">why</a>).</p>
      </Section>

      <Section id="project-redirect">
        <h2 id="the-build-file">The build file</h2>
        <p>Make a folder for the program, with the build files beside <code>src</code> and the program in it (<a href="firstRun-the-first-prediction.html#predict-redirect">below</a>). Pick the build tool and the language: the picks hold for the whole page.</p>
        <CodeBox by={["build", "lang"]}>
          <When build="gradle">
            <Code lang="kotlin" file="settings.gradle.kts">{`rootProject.name = "first-run"`}</Code>
          </When>
          <When build="gradle" lang="kotlin">
            <Code lang="kotlin" file="build.gradle.kts">{`plugins {
    kotlin("jvm") version "2.3.21"
    application
}

repositories {
    // Vektor's library, from its install. On Windows: the folder \`vektor lib repo\` prints
    maven(uri(File(System.getProperty("user.home"), ".local/lib/amie/repo")))
    mavenCentral()
}
dependencies { implementation("org.amie:amie-runtime:1.2.0") }

kotlin { jvmToolchain(25) }
application {
    mainClass.set("demo.MainKt")
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED")
}`}</Code>
          </When>
          <When build="gradle" lang="java">
            <Code lang="kotlin" file="build.gradle.kts">{`plugins { application }

repositories {
    // Vektor's library, from its install. On Windows: the folder \`vektor lib repo\` prints
    maven(uri(File(System.getProperty("user.home"), ".local/lib/amie/repo")))
    mavenCentral()
}
dependencies { implementation("org.amie:amie-runtime:1.2.0") }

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
  <artifactId>first-run</artifactId>
  <version>1.0</version>

  <properties>
    <kotlin.version>2.3.21</kotlin.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <!-- The installed interpreter's jars: \`vektor lib\` prints the folder; override with -Damie.lib=$(vektor lib) -->
    <amie.lib>\${user.home}/.local/lib/amie/lib</amie.lib>
  </properties>

  <dependencies>
    <!-- Compiled against the install's own jars: Vektor's runtime and the Kotlin library its API uses -->
    <dependency>
      <groupId>org.amie</groupId>
      <artifactId>runtime</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${amie.lib}/runtime-1.2.0.jar</systemPath>
    </dependency>
    <dependency>
      <groupId>org.jetbrains.kotlin</groupId>
      <artifactId>kotlin-stdlib</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${amie.lib}/kotlin-stdlib-\${kotlin.version}.jar</systemPath>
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
  <artifactId>first-run</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <!-- The installed interpreter's jars: \`vektor lib\` prints the folder; override with -Damie.lib=$(vektor lib) -->
    <amie.lib>\${user.home}/.local/lib/amie/lib</amie.lib>
  </properties>

  <dependencies>
    <!-- Compiled against the install's own jars: Vektor's runtime and the Kotlin library its API uses -->
    <dependency>
      <groupId>org.amie</groupId>
      <artifactId>runtime</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${amie.lib}/runtime-1.2.0.jar</systemPath>
    </dependency>
    <dependency>
      <groupId>org.jetbrains.kotlin</groupId>
      <artifactId>kotlin-stdlib</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>\${amie.lib}/kotlin-stdlib-2.3.21.jar</systemPath>
    </dependency>
  </dependencies>
</project>`}</Code>
          </When>
        </CodeBox>
        <When build="gradle">
          <p>The library comes from the install, so the build always uses the Vektor you run, and it runs no command: it works the same from a terminal and from an IDE. On Windows, give the folder <code>vektor lib repo</code> prints in place of the one under your home. Use Gradle 9: Gradle 8 can't read a Java 25 version string and stops with only "25.0.2" as its message. The program uses the AMP folder Vektor itself uses; <code>AMIE_AMP_DIR=/path/to/AMP</code> in the environment names another.</p>
        </When>
        <When build="maven">
          <p>Maven would copy the library out of the install, and Vektor runs only from it, so here the jars are <code>system</code> dependencies, which name a file, so the names carry their versions: <code>ls "$(vektor lib)"</code> shows them. Change them when an update renames them. <code>vektor lib classpath</code> gives the classpath to run with, every jar of the install.</p>
        </When>
        <When lang="kotlin">
          <p>The Kotlin version is the one Vektor is built with, the one <code>vektor --version</code> names.</p>
        </When>
        <Entry title="Vektor installed">
          <p>The library comes from the install, and <code>AmieModels</code> refuses to run from a copy (<a href="library.html#setup-redirect">why</a>).</p>
        </Entry>
        <Entry title="Java 25">
          <p>The library is compiled for it.</p>
        </Entry>
        <Entry title="Gradle 9, or Maven 3.9">
          <p>Gradle 8 can't read a Java 25 version string.</p>
        </Entry>
      </Section>

      <Section id="import-redirect">
        <h2 id="import-from-hugging-face">Import from Hugging Face</h2>
        <p>A model comes from the Hub into the AMP folder, <code>AMP/models/{'<'}type{'>'}/{'<'}name{'>'}</code>, once. After that it is opened from there by its name, offline. There are three ways to import, and all three give the same folder. Public models, as the one on this page, need no account.</p>
        <h3 id="from-the-command-line">From the command line</h3>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5, 7, 8, 9, 10, 12]}>{`vektor hf search sentiment --format onnx --limit 3
lxyuan/distilbert-base-multilingual-cased-sentiments-student  Text classification  1025059 downloads  317 likes  ONNX, …
oliverguhr/german-sentiment-bert                              Text classification  266146 downloads   76 likes   ONNX, …
Xenova/twitter-roberta-base-sentiment-latest                  Text classification  20391 downloads    0 likes    ONNX

vektor hf info Xenova/distilbert-base-uncased-finetuned-sst-2-english
  …
  ONNX: onnx/model_quantized.onnx (64.5 MB)  <- what import takes
  labels: NEGATIVE, POSITIVE

vektor hf import Xenova/distilbert-base-uncased-finetuned-sst-2-english --model-name sst2
huggingFace: Xenova/distilbert-base-uncased-finetuned-sst-2-english is in AMP/models/onnx/sst2; initMod("sst2") opens it`}</Code>
        </CodeBox>
        <p><code>hf info</code> shows which file <code>import</code> takes; <code>--take {'<'}number or file{'>'}</code> takes another. <code>vektor --amp {'<'}folder{'>'} hf …</code> imports into another AMP folder.</p>
        <h3 id="from-the-program">From the program</h3>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`val name = AmieModels.importFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`String name = AmieModels.importFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");`}</Code>
          </When>
        </CodeBox>
        <p>It downloads on the first run and returns at once on the later ones, when the folder is there. It returns the name to open the model by.</p>
        <h3 id="from-a-script-or-a-run-block">From a script, or a <code>run</code> block</h3>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initMod(huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2"))`}</Code>
        </CodeBox>
        <p>A gated repo, one whose terms you accept on its page as Llama's, or a private one, answers that it needs a token. Then <a href="hfToken.html">set HF_TOKEN</a>.</p>
      </Section>
    </>
  );
}
