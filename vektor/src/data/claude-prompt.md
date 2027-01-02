You are helping me write a Kotlin or Java program that uses Vektor as a library. Everything you need to know about it is below. Follow it exactly: the programs here were compiled and run, so trust them over what you might guess, and don't invent a call that isn't listed.

Contents:
1. What Vektor is
2. Rules to work by
3. Install and check
4. The AMP folder
5. The build: Gradle and Maven, Kotlin and Java
6. Imports
7. withInterpreter, the entry point
8. Asking a model
9. Every type of model, and how to ask it
10. Text generation
11. Tensors
12. Hugging Face
13. ExecuTorch, GGUF and conversions
14. How long a model stays open
15. Background work and threads
16. Training a model of your own
17. Fine-tuning, versions and the queue
18. Metrics
19. Groups
20. Serving over HTTP
21. Adapters: one URL, any model
22. Merged ONNX graphs
23. Templates, state, shell
24. Errors in a run
25. The console and logs
26. Sessions from outside
27. The vektor command
28. Which models run
29. Complete programs
30. Java
31. When something fails
32. Checklist before you answer

# 1. What Vektor is

Vektor runs machine-learning models on the local machine, from Kotlin and Java. Nothing is sent to a server: a model is downloaded once and answers offline after that.

- It runs ONNX (ONNX Runtime), ExecuTorch `.pte`, CoreML `.mlpackage` on a Mac, `.pt2` packages compiled by AOTInductor (on LibTorch), TorchScript and TensorFlow SavedModels, and GGUF files after a conversion.
- It imports models from Hugging Face, trains small text classifiers, fine-tunes them, measures them, serves models over HTTP and merges ONNX graphs.
- Its command is `vektor`. Its packages are `vektor`, `org.vektor` and `org.example.project`: that is not a mistake, don't rename them.
- The library is one dependency: `org.vektor:vektor-runtime:1.2.0`. It is **not on Maven Central**. It comes with the install, in a Maven repository on this machine.
- A finished program carries the library like any other: what `gradle installDist` or `gradle distZip` makes runs on a machine without Vektor, with Java 25 there.
- It brings no web framework, logging backend or dependency injection. If the program needs one, add it as in any project.
- It is open source under the Apache License 2.0. A program that uses it can have any license, closed source included; one that ships Vektor keeps its LICENSE and NOTICE.

There are two ways to use it, and this prompt is about the first:

- **The library**: a Gradle or Maven project of your own that calls the functions of the package `vektor`, such as `withInterpreter`. This is the recommended way.
- **The interpreter**: `vektor` at a prompt, or `vektor run main.kts`. The same API, with no `withInterpreter` around the calls.

# 2. Rules to work by

- Check that Vektor is installed before you write anything: `vektor --version` and `vektor lib repo`. If it isn't, say so and give the install steps of section 3. Don't work around it.
- Write complete files: `settings.gradle.kts`, `build.gradle.kts` and the sources under `src/main/kotlin/demo` or `src/main/java/demo`. No `...` in code I have to fill in.
- Run what you write with `gradle run` and show the real output. Never invent an answer, a label or a score. If you can't run it, say that you didn't.
- Use the smallest model that does the job while developing. The sentiment model of section 7 is 65 MB and answers in milliseconds.
- Ask before you download a model over about 1 GB, and say its size. `vektor hf info <repo>` shows it.
- Keep the default AMP folder unless I ask otherwise, so models imported once are found again.
- Never put a token, such as `HF_TOKEN`, in the code or in a file of the project. It is read from the environment.
- Close what you open: `use { }` in Kotlin, `try (...)` in Java, or a run, which closes everything it opened.
- Return answers from a run, never the models it opened: those are closed by the time `withInterpreter` returns.
- Use `println` for what the user should see. `log(...)` writes to Vektor's console, not to stdout.
- Only the functions of the package `vektor` are stable entry points. The other classes are in internal packages whose names may change, so import only those you need.
- Read the label a model answers with before you branch on it. One sentiment model says `POSITIVE`, another `positive`, a third `LABEL_2`.
- A model can be confidently wrong on text unlike what it learned from. When accuracy matters, measure it on some labeled rows of my own data before you promise anything.

# 3. Install and check

Vektor is installed once. It needs `git` (`xcode-select --install` on a Mac, `sudo apt install git` on Debian and Ubuntu). On macOS and Linux:

```shell
curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh | bash
```

It builds Vektor, puts the command in `~/.local/bin` and the library in `~/.local/lib/vektor/repo`, and installs a JDK 25 when none is found. If it says `~/.local/bin` isn't on the `PATH`, add it, then open a new terminal. On macOS:

```shell
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
```

On Linux:

```shell
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
```

On Windows there is no installer: Vektor is built from its source. In PowerShell 7, get a JDK 25 and git first:

```shell
winget install EclipseAdoptium.Temurin.25.JDK
winget install Git.Git
```

Then, in a new PowerShell window, `publishToMavenLocal` builds `modelrt`, the library Vektor is built with, which no public repository has, and the last command builds Vektor:

```shell
git clone https://github.com/samging/AmieCli.git
git clone https://github.com/samging/AmieConversion.git
cd AmieConversion
git checkout (Get-Content ..\AmieCli\vektor\AmieConversion.commit)
cd kotlin
.\gradlew.bat publishToMavenLocal
cd ..\..\AmieCli
.\gradlew.bat :vektor:installDist
```

Vektor is then in `vektor\build\install\vektor`: `bin\vektor.bat`, and the library in `repo`. Add its `bin` folder to the user's `Path`.

Check it in a new terminal:

```shell
vektor --version
vektor lib repo
```

The first prints a line such as `vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Mac OS X aarch64`, the second a folder such as `/Users/you/.local/lib/vektor/repo`.

- `vektor lib repo` prints the Maven repository a build takes the library from.
- `vektor lib` prints the folder of its jars, and `vektor lib classpath` every jar joined for `java -cp`.
- Running the installer again updates Vektor. Every program gets the new version the next time it starts. On Windows, run `git pull` in `AmieCli` and `git fetch` in `AmieConversion`, then the steps from `cd AmieConversion` on.
- A program is built with Gradle or Maven, which the installer doesn't bring: section 5.
- 64-bit only.

## The converters, for ExecuTorch and GGUF

`initModelOptimized` and `convertModel` need converters: Python programs with environments of their own. Nothing goes into the system's Python. They need [uv](https://docs.astral.sh/uv/) and about 1.3 GB of disk, 1.9 GB on a Mac.

Vektor and the converters for ONNX models:

```shell
curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh | bash -s -- --envs
```

The one for GGUF and text generation, which `--envs` leaves out, about 0.9 GB more:

```shell
~/.local/share/vektor/addOn/converters/setupEnvs.sh llm2pte
```

Whether those for ONNX models work, tried on a small model:

```shell
~/.local/share/vektor/addOn/converters/setupEnvs.sh --check
```

| Converter | From, to | Needed for |
| --- | --- | --- |
| `AOTI4onnx` | ONNX to `.pt2` | ONNX models on ExecuTorch |
| `pt2Topte` | `.pt2` to `.pte` and `.ptd` | ONNX models on ExecuTorch |
| `llm2pte` | GGUF or Hugging Face weights to `.pte` | GGUF, text generation on ExecuTorch |
| `pt2ToMlmodel` | `.pt2` to `.mlpackage` | CoreML, on a Mac |

Without them everything else works: `initModelOptimized` opens an ONNX model on ONNX Runtime and says why. A GGUF has no such way out: it needs `llm2pte`. On Windows the converters aren't set up.

# 4. The AMP folder

Models, their checks, logs, groups and templates live in one folder, called AMP.

| System | The default folder |
| --- | --- |
| macOS | `~/Library/Application Support/Vektor/AMP` |
| Linux | `~/.local/share/vektor/AMP` |
| Windows | `%APPDATA%\Vektor\AMP` |

- The `vektor` command and every program share it, so a model imported at the prompt opens in the program and the other way round.
- `VEKTOR_AMP_DIR=/path/to/AMP` in the environment names another, for the program and the command alike.
- `useAmp(File("..."))` does the same from code. It must be the first call of the library: once a folder is in use, another is refused with an `IllegalStateException`. There is one per process.
- Don't read the AMP folder from the program's arguments, and don't copy files into it by hand: import them.

What is in it:

```text
AMP/
  models/
    intents/<name>/      models trained here: model.onnx, module.json, metrics.json, versions/
    onnx/<name>/         ONNX models from the Hub, with config.json, tokenizer.json, source.json
    text/<name>/         ONNX Runtime GenAI builds
    ptdPte/<name>/       what was converted to ExecuTorch: .pte and .ptd
    bert/bge/            the encoder that training uses
    checks.json          each model's first check
  env/<env>/groups.json  the groups
  adapters/<name>.json   the adapters
  templates/<id>.kts     saved scripts
  states/<name>.json     what saveState kept
  <model>-to-label.csv   a model's queue of texts to label
  logs.txt               every console line
```

# 5. The build

Requirements: Vektor installed, Java 25, and Gradle 9 (9.2 or newer) or Maven 3.9. Gradle 8 can't read a Java 25 version string and stops with only `25.0.2` as its message.

- Check with `gradle --version` or `mvn -v`. If neither is there, install one: `brew install gradle` or `brew install maven` on a Mac, `sdk install gradle` with SDKMAN on Linux, or from https://gradle.org/install. The Gradle of Linux package managers is often too old.
- When Gradle or Maven doesn't find a Java 25, give it the one Vektor runs on. In the same terminal:

```shell
export JAVA_HOME="$(vektor -c 'println(System.getProperty("java.home"))')"
```

- `java` itself must be a 25 too where this prompt runs it: `"$JAVA_HOME/bin/java"`.

A project looks like this:

```text
my-program/
  settings.gradle.kts
  build.gradle.kts
  src/main/kotlin/demo/Main.kt        or src/main/java/demo/Main.java
```

`settings.gradle.kts`:

```kotlin
rootProject.name = "my-program"
```

## Gradle, Kotlin

`build.gradle.kts`:

```kotlin
plugins {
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
}
```

The first repository is Vektor's library, from its install. `--enable-native-access` is there because the runtimes load native code.

## Gradle, Java

`build.gradle.kts`:

```kotlin
plugins {
    java
    application
}

repositories {
    maven(uri(File(System.getProperty("user.home"), ".local/lib/vektor/repo")))
    mavenCentral()
}

dependencies { implementation("org.vektor:vektor-runtime:1.2.0") }

java { toolchain { languageVersion.set(JavaLanguageVersion.of(25)) } }

application {
    mainClass.set("demo.Main")
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED")
}
```

## Rules for the build

- Take the library from the repository only. Never copy its jars, and never shade them.
- Don't run `vektor` from the build. An IDE opened from the Dock doesn't have it on its `PATH`, and the build fails there with "A problem occurred starting process".
- On Windows, give the folder that `vektor lib repo` prints, with forward slashes: `maven(uri("C:/Users/you/AmieCli/vektor/build/install/vektor/repo"))`.
- `application { }` needs the `application` plugin. A project made by IntelliJ doesn't have it.
- The Kotlin version is the one Vektor is built with, the one `vektor --version` names.
- The compile classpath gets the API, the Kotlin library, coroutines and `kotlinx-serialization-json`. The program can use those with no dependency of its own.
- A program that reads standard input needs this too, or `readln()` sees the end at once:

```kotlin
tasks.named<JavaExec>("run") { standardInput = System.`in` }
```

- Run it with `gradle run`, or `gradle run -q` for the program's own lines only.
- In IntelliJ, set the project's SDK to Java 25, and the Gradle JVM to Java 25 (with Gradle 9.1 or newer) or 21.

## Maven

Maven keeps its own copy of a library by its version, and would go on using that copy after Vektor is updated. So compile against the install's own jars, and run with its class path.

`pom.xml` for Java:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>demo</groupId>
  <artifactId>my-program</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <!-- The installed jars: `vektor lib` prints the folder; override with -Dvektor.lib=$(vektor lib) -->
    <vektor.lib>${user.home}/.local/lib/vektor/lib</vektor.lib>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.vektor</groupId>
      <artifactId>runtime</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>${vektor.lib}/runtime-1.2.0.jar</systemPath>
    </dependency>
    <dependency>
      <groupId>org.jetbrains.kotlin</groupId>
      <artifactId>kotlin-stdlib</artifactId>
      <version>installed</version>
      <scope>system</scope>
      <systemPath>${vektor.lib}/kotlin-stdlib-2.3.21.jar</systemPath>
    </dependency>
  </dependencies>
</project>
```

For Kotlin, leave `maven.compiler.release` out and add the Kotlin plugin:

```xml
  <build>
    <sourceDirectory>src/main/kotlin</sourceDirectory>
    <plugins>
      <plugin>
        <groupId>org.jetbrains.kotlin</groupId>
        <artifactId>kotlin-maven-plugin</artifactId>
        <version>2.3.21</version>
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
```

Compile and run, on macOS and Linux:

```shell
mvn -q -Dvektor.lib="$(vektor lib)" compile
java --enable-native-access=ALL-UNNAMED -cp "target/classes:$(vektor lib classpath)" demo.Main
```

For Kotlin the class is `demo.MainKt`.

On Windows the separator is `;`, and the options are quoted whole:

```shell
mvn -q "-Dvektor.lib=$(vektor lib)" compile
java --enable-native-access=ALL-UNNAMED -cp "target/classes;$(vektor lib classpath)" demo.Main
```

# 6. Imports

| Class | Import |
| --- | --- |
| `withInterpreter` | `vektor.withInterpreter`; in Java `import static vektor.vektor.withInterpreter` |
| `initModel` and the others of section 7 | Each by its name: `vektor.initModel`, `vektor.importFromHuggingFace`, `vektor.sessions`. In Java `import static vektor.vektor.initModel`. Then call it bare, `initModel(...)`, never with `vektor.` before it |
| `InteractionModel` | `vektor.InteractionModel` |
| `OnnxTensor`, what `run` gives and takes | `ai.onnxruntime.OnnxTensor`, ONNX Runtime's own |
| `tensorOf`, `shape`, `floats`, `longs` | `vektor.tensorOf`, `vektor.shape`, `vektor.floats`, `vektor.longs`; in Java `import static vektor.Tensors.*`. A `main.kts` needs no import for them, nor for `java.io.File` |
| `convert.PTE` and the others | `vektor.convert`, in Java too. A `main.kts` needs no import for it |
| `ModelJob` | `org.example.project.components.terminal.window.controller.modules.ModelJob` |
| `SessionMod` | `org.example.project.components.terminal.window.controller.modules.SessionMod` |
| `TemplateDelegate` | `org.example.project.components.terminal.window.controller.script.TemplateDelegate` |

Import each function you call, and nothing for the types of the rest: they are inferred. Inside a `withInterpreter` block the whole API is there without imports.

# 7. withInterpreter, the entry point

The smallest program that is known to work:

```kotlin
package demo

import vektor.importFromHuggingFace
import vektor.initModel

fun main() {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")

    initModel(name).use { m ->
        println(m.predict("I love this"))
        println(m.scores("This is terrible"))
    }
}
```

`importFromHuggingFace` downloads the model into `AMP/models/onnx/sst2` once, and finds it there after. It prints `POSITIVE`, then `{NEGATIVE=0.9996912, POSITIVE=3.088138E-4}`.

The functions, each imported by its name from `vektor`:

| Function | What it does |
| --- | --- |
| `withInterpreter(options...) { ... }` | A block with the whole script API, cleaned up when it ends. Returns the block's value |
| `initModel(name, options...): InteractionModel` | Opens a model by its name; `initModel(File("model.onnx"))` opens a file. A path as a string is refused. It stays open until `close()`. Takes `--gpu`, `--threads N`, `--amp DIR` |
| `openModel(name, options...): InteractionModel` | The same without its tests: opens only a model `initModel` marked as checked in this AMP folder, else throws `ModelNotCheckedException` |
| `initModelForce(name, options...): InteractionModel` | The same with no check at all; marks nothing. Only for a model whose test failed or crashed though it is known to be fine |
| `initModelOptimized(name, options...): InteractionModel` | The same on ExecuTorch when it can be, else on ONNX Runtime. `openModelOptimized`, `initModelOptimizedForce` go with it as above |
| `initModelBounded(name, options...): InteractionModel` | `initModelOptimized` with the weights mapped from a file, not in memory: for a model big for the machine. Same answers; takes a model of `modelBuilder` too, its encoder mapped; refuses an imported model that runs on ONNX Runtime only. `openModelBounded`, `initModelBoundedForce` go with it as above |
| `importFromHuggingFace(repo, name): String` | Downloads a model the first time, finds it after. Without a name, the repo's own. Returns the name to open it by |
| `importFromHuggingFace(models: File): List<String>` | The models a JSON file lists: `{"models": [{"repo": "owner/name", "name": "mine"}, "owner/other"]}`. Returns their names, in the file's order. A `repo` may be the address of one file. Those that can't be had are named in the exception, once the rest are in |
| `useAmp(folder: File)` | Chooses the AMP folder. Before anything else, or it is refused |
| `amp(): File` | The AMP folder in use |
| `home(): File?` | The install the classes came from |
| `modelBuilder`, `readFile`, `relate`, `fineTune`, `serve`, `template`, `shell`, ... | Every other call of a script, each by `import vektor.<name>` and called bare; what it opens stays open. Not `log`, `input`, `output`, `import`, `implementation`, which are a script's. Never write `script()`: it is deprecated |
| `onLog(lines: Consumer<String>?)` | Vektor's console lines, `null` to stop |
| `sessions(): List<String>` | What is open in this process, a line each |
| `terminate(what: String): Int` | Closes the model of a name (`"sst2"`), a session by `"#3"`, or `"all"`. Returns how many |

## initModel, or withInterpreter?

- `initModel(name)` for a program that keeps a model: a server, a desktop app, a loop. Open it once, share it, close it at the end.
- `withInterpreter { ... }` for a piece of work with a beginning and an end, and for everything else: training, groups, serving, conversions, templates.

Inside the block, the API is its receiver, so the calls need no prefix:

```kotlin
import vektor.sessions
import vektor.withInterpreter

val label = withInterpreter {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    initModel(name).predict("I love this library")
}
println(label)
println(sessions())
```

It prints `POSITIVE`, then `[]`, since the model was closed when the block ended.

- What the block opened is closed when it ends, however it ends, also when it throws. So are the templates and jobs it started.
- The value of the block's last line is what `withInterpreter` returns.
- The calls are written the same in both places: `initModel(name)` inside the block, where it needs no import, and outside; so `openModel`, `importFromHuggingFace` and the rest.
- `error("...")` inside the block is Vektor's: it logs an error line and goes on. To stop, use `throw IllegalStateException("...")` or `check(...) { }`.

## The interpreter's options

All optional; without them the block runs on the CPU in the default env. `withInterpreter("--gpu") { ... }`, or pass on the program's own: `fun main(args: Array<String>) = withInterpreter(*args) { ... }`.

| Option | What it does |
| --- | --- |
| `--gpu` | The ONNX models the block opens run on the GPU, or opening them fails. Faster for full-precision files (`--take onnx/model.onnx` at import), slower for 8-bit ones. `initModelOptimized` stays on the CPU |
| `--threads N` | CPU threads for each model, on ONNX Runtime and on ExecuTorch (`initModelOptimized`, `initModelBounded`) |
| `--env NAME` | The env, with its groups and packages |
| `--amp DIR` | The AMP folder; only before anything else uses Vektor |
| `--name NAME` | What `vektor session list` calls the run |

An option it doesn't know, or a word that is no option, is an `IllegalArgumentException`: take your program's own arguments out first. The command takes `vektor --gpu main.kts` and `vektor --threads 4 main.kts` too.

# 8. Asking a model

These are on every `InteractionModel`:

| Call | Returns |
| --- | --- |
| `predict(text)` | The best label, a `String` |
| `scores(text)` | `Map<String, Float>`: each label with its score, best first |
| `predictions(text)` | `List<Prediction>`: `.label`, `.score` (`Float?`), best first |
| `answer(text)` | The first raw answer, `String?`: `POSITIVE:0.99988216` |
| `run(text)` | Every raw answer, a `List<String>` |
| `inference(text)` | The same as `run(text)`; also takes the path of a photo |
| `inBackground(text)` | A `ModelJob` at once; `await()` gives the answers |
| `abilities`, `can("chat")` | What it can do: `run`, `chat`, `generate`, `fill`, ... |
| `inputs`, `outputs` | Its tensors: `.name`, `.shape` (-1 is open), `.type` |
| `getStatus()` | What it says about itself, for printing |
| `close()` | Frees its native session |

```kotlin
val m = initModel("sst2")

val label: String = m.predict("I love this")
val all: Map<String, Float> = m.scores("I love this")
val (best, score) = all.entries.first()
val sure = score >= 0.8f

m.predictions("I love this").forEach { println("${it.label} ${it.score}") }
println(m.inputs)
println(if (sure) best else "not sure")
```

`m.inputs` prints `[input_ids int64 [-1, -1], attention_mask int64 [-1, -1]]`.

- An empty text has no answer: `predict` throws "the model answered nothing", `scores` gives an empty map. Check for a blank text first.
- A text longer than the model takes is cut, and the console says so. Split a long document and ask each part.
- The first open of a model checks it, once. A model that fails its check is refused with the reason. `vektor model check <name>` checks it again.
- A model asked after it was closed by `close()` opens again by itself, which costs the opening again. Don't rely on it.

# 9. Every type of model, and how to ask it

| The model | How to ask it |
| --- | --- |
| Text classification | `predict(text)`, `scores(text)` |
| Named entities | `run(text)`: a `token:TAG` line each |
| Masked words | `answer("Paris is the <mask> of France.")` |
| Question answering | `answer(question, about = text)` |
| Reranking | `answer(query, about = passage)` |
| Embeddings | `answer(text) { v -> ... }`: `v` is a `FloatArray` |
| Chat and writing | `run(json)`, see section 10 |
| Image classification | `predict("photo.jpg")`, `inference("photo.jpg")` |
| Detection, masks, depth, image embeddings | `see(File("photo.jpg"))`, then `.outputs` |
| Translation, summaries, captions | `encode`, then a loop over `decoder` |
| Speech to text | the same, with a wav file |
| Anything on numbers | `run(mapOf("input" to values))`, see section 11 |

## Embeddings

An embedding model hands its vector to the block. Two texts that mean the same have vectors that point the same way.

```kotlin
val mini = initModel(importFromHuggingFace("Xenova/all-MiniLM-L6-v2", "minilm"))

val vectors = mutableListOf<FloatArray>()
listOf("a cat", "a kitten").forEach { text -> mini.answer(text) { v -> vectors += v } }
println(vectors.first().size)
```

It prints `384`.

A function that returns the vector is handy, and so is the cosine:

```kotlin
fun vector(model: InteractionModel, text: String): FloatArray {
    lateinit var out: FloatArray
    model.answer(text) { v -> out = v }
    return out
}

fun alike(a: FloatArray, b: FloatArray): Double {
    var dot = 0.0; var x = 0.0; var y = 0.0
    for (i in a.indices) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
    return dot / kotlin.math.sqrt(x * y)
}
```

- The vector is pooled as the repo's `1_Pooling/config.json` says, the mean of its words without one.
- Compare only vectors of the same model.
- For many texts, make each vector once and keep it. Only the question's is new.
- Some models want a prefix, E5's `query: ` and `passage: ` for one. Their page on the Hub says so.

## Questions about a text

```kotlin
val qa = initModel(importFromHuggingFace("onnx-community/tinyroberta-squad2-ONNX", "qa"))
println(qa.answer("Where does Anna live?", about = "Anna lives in Berlin with her two dogs."))
```

It prints `Berlin:0.99`.

- The answer is the text's own words, with a score after the last colon.
- A long text is read in parts. A low score means the text doesn't seem to say.

## Reranking

A reranker scores a passage for a query. Ask it for each passage and sort:

```kotlin
val reranker = initModel(importFromHuggingFace("christianengel/rerank-mini-32m", "rerank-mini"))
val passages = listOf("The invoice is due on Friday", "Our cat sleeps all day")
val ranked = passages.sortedByDescending { reranker.answer("When do I have to pay?", about = it)!!.substringAfterLast(':').toFloat() }
println(ranked.first())
```

## Masked words

```kotlin
val fill = initModel(importFromHuggingFace("Xenova/distilroberta-base", "fill"))
println(fill.answer("Paris is the <mask> of France."))
```

It prints `capital:0.87`.

`[MASK]`, `<mask>` and `___` are all read as the model's own mask.

## Named entities

```kotlin
val ner = initModel(importFromHuggingFace("Xenova/bert-base-NER", "ner"))
ner.run("Ada Lovelace worked in London.").forEach(::println)
```

Each line is a piece and its tag: `Ada:B-PER`, `Love:I-PER`, `##lace:I-PER`, `worked:O`, `London:B-LOC`.

- `B-` begins a name, `I-` goes on with it, `O` is no name. `PER` a person, `LOC` a place, `ORG` an organization, `MISC` another.
- `##` joins a piece to the one before it. Section 29 has a program that puts the names back together.
- Skip `[CLS]` and `[SEP]`.

## Photos

A model with one image input takes the path of a jpg, png, gif or bmp:

```kotlin
val vit = initModel(importFromHuggingFace("Xenova/vit-base-patch16-224", "vit"))
println(vit.predict("bear.jpg"))
println(vit.inference("bear.jpg").take(3))
```

It prints `brown bear, bruin, Ursus arctos`, then the three likeliest, each `label:probability`.

The photo is resized, cropped and normalized as the model's `preprocessor_config.json` says. Don't do it yourself.

A model that is no classifier (a detector, a mask, a depth map, an embedding) gives tensors:

```kotlin
val eyes = initModel(importFromHuggingFace("Qdrant/clip-ViT-B-32-vision", "clip-vision"))
val seen = eyes.see(File("bear.jpg")) ?: throw IllegalStateException("this model takes no photo")
seen.outputs.forEach { (name, tensor) -> println("$name ${tensor.shape}") }
val vector: FloatArray = seen.outputs.getValue("image_embeds").floats()
println(vector.size)
```

The vector has 512 numbers.

## Encoder and decoder pairs: translation, summaries, speech, captions

T5, Marian, BART, NLLB, Whisper and TrOCR come as two files. `predict`, `answer` and `run(text)` refuse on them, saying how to go on: the encoder reads the input once, and the decoder writes one token at a time.

| Call | What it is |
| --- | --- |
| `encode(text)` or `encode(file)` | The encoder run on a text, or on a wav, aiff or image file |
| `startTokens(encoded, vararg names)` | The ids the decoder starts from. Names: a language `"de"`, a task `"translate"` or `"transcribe"` |
| `decoderFeeds(encoded, ids)` | The decoder's inputs for the next step |
| `decoder.run(feeds)` | The step: `logits` of shape `[1, ids so far, vocabulary]` |
| `endToken` | The id that ends the text |
| `text(ids)`, `tokens(text)` | Ids to words, words to ids |

This one function writes the text of every such model (a program imports `vektor.InteractionModel`, `vektor.floats` and `vektor.shape`):

```kotlin
fun write(m: InteractionModel, input: Any, vararg names: String, most: Int = 60): String {
    val encoded = if (input is File) m.encode(input) else m.encode(input.toString())
    val start = m.startTokens(encoded, *names)
    val ids = start.toMutableList()
    repeat(most) {
        val logits = m.decoder.run(m.decoderFeeds(encoded, ids.toLongArray())).getValue("logits")
        val vocabulary = logits.shape.last().toInt()
        val all = logits.floats()
        val from = all.size - vocabulary
        val best = (0 until vocabulary).maxBy { all[from + it] }.toLong()
        if (best == m.endToken) return m.text(ids.drop(start.size).toLongArray())
        ids += best
    }
    return m.text(ids.drop(start.size).toLongArray())
}
```

From `from` on are the scores at the last place, the ones that say the next token.

- T5 wants its task in the text: `write(t5, "translate English to German: The house is wonderful.")` gives `Das Haus ist wunderbar.`
- Whisper takes a file: `write(whisper, File("speech.wav"))`. It finds the language itself; `write(whisper, File("speech.wav"), "de", "transcribe")` names it.
- Whisper hears 30 seconds at a time. Cut a longer recording into parts.
- Running all ids at each step is simple, not fast. `decoderWithPast` takes each step's `present.*` outputs back as its `past_key_values.*` inputs, when the export has one.

# 10. Text generation

A model with `can("chat")` takes a plain text, or a chat as JSON. Use the JSON:

```kotlin
val smol = initModel(importFromHuggingFace("onnx-community/SmolLM2-135M-Instruct-ONNX-MHA", "smol"))
val answer = smol.run("""{"messages":[{"role":"user","content":"Name three colors."}],"temperature":0,"max_tokens":20}""").first()
println(answer)
```

| Key | What it is | Default |
| --- | --- | --- |
| `messages` | The turns: a `role` (`system`, `user`, `assistant`) and its `content` | needed |
| `temperature` | 0 picks the likeliest token, so the same question gets the same answer. Higher varies more | 0.7 |
| `max_tokens` | The most tokens it writes. It also stops at the model's end of turn | 256 |

- Build the JSON with `kotlinx-serialization-json`, which is on the class path. Never paste a user's text into a JSON string: a quote or a new line breaks it.

```kotlin
import kotlinx.serialization.json.*

fun chat(turns: List<Pair<String, String>>, most: Int = 200, temperature: Double = 0.0): String = buildJsonObject {
    putJsonArray("messages") {
        turns.forEach { (role, content) -> addJsonObject { put("role", role); put("content", content) } }
    }
    put("temperature", temperature)
    put("max_tokens", most)
}.toString()

println(chat(listOf("system" to "Answer in one word.", "user" to "The capital of \"France\"?")))
```

- A model remembers nothing between calls. For a conversation, send all the turns each time, the assistant's own among them.
- An answer that stops in the middle of a sentence reached `max_tokens`.
- A base model, one without a chat template (GPT-2, Pythia), goes on with the text it is given.
- Small models (135M to 500M) are for trying things out. For answers worth reading take Qwen2.5 0.5B Instruct, Gemma 3 1B or Llama 3.2 1B.
- For speed, open it with `initModelOptimized`: Qwen3 0.6B answers 60 tokens in 1.1 s on ExecuTorch and 2.6 s on ONNX Runtime.
- On ExecuTorch the program keeps a fixed number of tokens, the question and the answer together. A GGUF's keeps 4,096, or fewer when the model was made for less or the computer has little memory; `initModelOptimized(name, sequenceLength = 8192)` asks for more and converts it again. A text model exported from its Hugging Face weights keeps 1,024. Drop the oldest turns of a long chat.
- There is no streaming: `run` returns when the answer is whole. Use `inBackground` to keep the program going meanwhile.

# 11. Tensors

`run(feeds)` runs a model on numbers: one value for each input it declares, by name. It returns every output by name.

Vektor is not a tensor library and has no tensor type of its own: a tensor is ONNX Runtime's `OnnxTensor` on every runtime, LibTorch for models compiled by AOTInductor included. `tensorOf`, `shape`, `floats()` and `longs()` only make and read one. There is no tensor math in Vektor; don't write code that expects any.

```kotlin
val out = m.run(mapOf(
    "input_ids" to longArrayOf(101, 1045, 2293, 2023, 3075, 102),
    "attention_mask" to longArrayOf(1, 1, 1, 1, 1, 1),
))
val logits = out.getValue("logits")
println(logits.shape)
println(logits.floats().toList())
```

It prints `[1, 2]`, then `[-4.3560143, 4.690282]`. In a program import `vektor.shape` and `vektor.floats`.

- A value is a `FloatArray`, `LongArray`, `IntArray`, `DoubleArray` or an `OnnxTensor`. A plain array takes the shape the input declares: the last open size fills up, the others are 1.
- A model with one input takes the array alone: `m.run(floatArrayOf(1f, 2f))`.
- For a shape of your own, use `tensorOf`:

```kotlin
val ids = tensorOf(longArrayOf(101, 102))
val image = tensorOf(FloatArray(3 * 224 * 224), 1, 3, 224, 224)
println("${ids.shape} ${image.shape}")
```

The first has the shape `[1, 2]`.

| Of an `OnnxTensor` | What it is |
| --- | --- |
| `shape` | `[1, 2]`, a `List<Long>` |
| `floats()`, `longs()` | The values, flat, in row-major order |
| `close()` | Frees it at once; without it Java's collector does. A tensor is good after its model is closed |

- The value at `[i, j]` of a shape `[a, b]` is `floats()[i * b + j]`.
- `floats()` reads `float16` and `bfloat16` too. An 8-bit input takes whole numbers from 0 to 255.
- A missing input, or one the model doesn't have, is refused, and the message lists the inputs it takes. Print `m.inputs` first.
- Turn logits into probabilities with a softmax of your own; `scores(text)` has already done it.

## One model into another

An output goes into the next model as it is, or as a plain array:

```kotlin
val feeds = mapOf("x" to floatArrayOf(1f, 2f, 3f, 4f))
val features = initModel(File("left.onnx")).use { it.run(feeds).getValue("features") }
val scores = initModel(File("right.onnx")).use { it.run(mapOf("features" to features)).getValue("scores") }
println(scores.floats().toList())
```

`use { }` closes the first model before the second opens, so only one is in memory. The numbers must fit: as many as the next model's `inputs` say, and made for it.

# 12. Hugging Face

```kotlin
val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
val ids: List<String> = huggingFace.search("sentiment", format = "onnx", limit = 5, task = "text-classification")
println("$name $ids")
```

- `importFromHuggingFace(repo, name)` downloads the file an import would pick, with its config and tokenizer, into `AMP/models/<type>/<name>`. Later calls find the folder and use no network.
- `search(text, format, limit, task, size)`: `format` is `supported`, `onnx`, `gguf`, `torchscript`, `tensorflow` or `all`; `task` is the Hub's tag or a word such as `ner`, `tts`, `asr`, `embeddings`; `size` is `"1B"`, `"100M-1B"` or `"1B-"`.
- From a terminal: `vektor hf search <words> --format onnx`, `vektor hf info <repo>` (its files, sizes, labels and which one an import takes), `vektor hf import <repo> --model-name <name>`. `--take <number or file>` takes another file.
- Pick repos that hold an ONNX export: those of `Xenova` and `onnx-community` do, and many others have an `onnx/` folder. A repo with safetensors alone doesn't open, except the text generation families of section 13.
- The import prefers a small quantized file when that is what the repo offers. For ExecuTorch take the full one: `--take onnx/model.onnx`.

## HF_TOKEN

Only a gated repo (Llama, Google's own Gemma) or a private one needs a token. Vektor then says "... is gated: accept its terms ...".

1. On huggingface.co: Settings, Access Tokens, a token of type Read.
2. Open the repo's page once and accept its terms with the same account.
3. Set `HF_TOKEN` in the shell's start file or, on Windows, the user's environment, and open a new terminal.

- An IDE needs it in the run configuration's environment.
- Vektor never logs or stores it, and sends it to huggingface.co only. Tell me to set it; don't ask me to paste it to you.

# 13. ExecuTorch, GGUF and conversions

`initModelOptimized(name)`, in a run or outside one, opens a model on ExecuTorch. It is converted once, checked against its source and kept in `AMP/models/ptdPte/<name>`. It answers as the same model of `initModel` does. It needs the converters of section 3.

```kotlin
val fast = initModelOptimized("my-model")
val chat = initModelOptimized("tinyllama", from = "TinyLlama/TinyLlama-1.1B-Chat-v1.0")
```

The first is an imported ONNX model, the second is made from its weights on the Hub.

- An ONNX model that can't be converted opens on ONNX Runtime, and the console says why.
- A model that computes in 8-bit integers (`model_quantized.onnx`, `model_int8.onnx`) stays on ONNX Runtime on purpose: ExecuTorch runs it many times slower.
- The shapes are fixed by the conversion: batch 1 and `sequenceLength = 128` tokens unless you say otherwise. `inputShape = longArrayOf(1, 3, 224, 224)` sets the first input's.
- Text generation converts from Hugging Face weights for Qwen2.5, Qwen3, TinyLlama, SmolLM2, OLMo-2 and Pythia. The first open takes two to twelve minutes.
- When does it pay? For text generation, yes. For a small classifier `initModel` is fast enough: start with it.

## GGUF

```kotlin
val gemma = initModelOptimized(importFromHuggingFace("unsloth/gemma-3-270m-it-GGUF"))
println(gemma.answer("What is the capital of France?"))
```

It prints `The capital of France is Paris.` The conversions, to `.pt2` and from there to `.pte`, are done for you, once.

- Use `initModelOptimized`: `initModel` doesn't open a GGUF.
- A `.gguf` already on disk opens as a file: `initModelOptimized(File("gemma.gguf"))`. The import takes the 8-bit file.
- Families that run: Gemma 2 and 3, Llama 3 and its likes (SmolLM, TinyLlama, Falcon 3, MiniCPM5), Qwen 2, 2.5 and 3, Phi 4 mini, GPT-2, StableLM, StarCoder 2. Up to 8B on a computer with 16 GB.
- It is checked against the file's own weights before you get it.
- It may fail for: too little memory (Llama 3.2 1B took 5.3 GB, an 8B 10.2 GB) or disk (free: about 5.5 bytes a parameter and 5 GB, so 48 GB for an 8B), an embedding model, a reranker or a LoRA adapter (refused), one part of a split file, a drafter (dflash, EAGLE), and a K2 Horizon with a mixture of experts. New and little tested, with files that passed: Qwen 3.5, LFM2, Granite 4 (Granite and Llama mixtures of experts too), Hunyuan, MiniCPM 4, ERNIE 4.5, EXAONE 4, OLMo, Falcon H1, Granite 4 H, Mamba, Pythia, K2 Horizon and T5; some files of Falcon H1, Granite 4 H, Hunyuan and Mamba answer but missed at least one text of nine. BLOOM opens, but neither of two files passed.
- Text from pictures: `initModelOptimized(importFromHuggingFace("ggml-org/granite-docling-258M-GGUF")).answer("page.png")` gives a page's text, tables too; `ggml-org/SmolVLM-500M-Instruct-GGUF` answers `"photo.jpg What is this?"`. Another model that also sees opens as text only.

## convertModel

`convertModel` only makes the file, to keep or to take elsewhere:

```kotlin
import vektor.convert

val made = convertModel(File("head.onnx"), convert.PTE, output = File("out"))
println(made.file)
println(made.files.map { it.name })
println(made.checks)
```

It prints the path of the model's file, then `[head.pte, head.ptd, head.meta.json]`, then how it was checked against the original.

`convertModel(what, to, output, inputShape, backend = "xnnpack", dtype = "float32", sequenceLength = 128)`

| `to` | What it is | From | Opens with |
| --- | --- | --- | --- |
| `convert.PTE` | ExecuTorch, its weights in `.ptd` files beside it | ONNX, `.pt2`, `.pt` (TorchScript), GGUF | `initModelOptimized` |
| `convert.PT2` | A PyTorch ExportedProgram, the step on the way | ONNX, `.pt`, GGUF | nothing: convert it on |
| `convert.MLPACKAGE` | CoreML, on a Mac | ONNX, `.pt2`, `.pt`, GGUF | `initModel` |
| `convert.AOTI` | A `.pt2` package compiled for this machine by AOTInductor, the ahead-of-time compiler of PyTorch's TorchInductor; runs on LibTorch | ONNX, `.pt2`, `.pt`, GGUF | `initModel` |

- Keep a `.pte` and its `.ptd` files (`name.ptd`, `name.1.ptd`, ...) together.
- A converted text generator chats: `initModel(made.file).answer("...")`, or `initModelOptimized(made.file)` for a `.pte`. Its `tokenizer.json` and `config.json` stay beside it.
- Prefer the GGUF as the source of a text generator, and `PTE` as its target: 8-bit weights, a cache inside, the smallest and fastest. From an ONNX file `MLPACKAGE` is the fastest, on a Mac. From a GGUF, `MLPACKAGE` and `AOTI` are for models up to 1.5B parameters.
- An ONNX text generator (one with `past_key_values` inputs) converts without its cache: it reads the whole text again for each token, and has 512 tokens unless `sequenceLength` says otherwise. `initModelOptimized` leaves it on ONNX Runtime, which is faster. Its 4-bit files (`model_q4.onnx`) don't convert.
- A `.pt` of a text generator has 128 tokens unless `sequenceLength` says more. What it converts to chats; the `.pt` itself only writes a text on.
- `dtype = "float16"` halves the weights.
- When it can't, it throws with the reason and leaves no file that failed its check.

# 14. How long a model stays open

An open model holds memory until it is closed.

| Block, inside a run | What it opens is closed |
| --- | --- |
| none | when the run ends |
| `val label by ortClosable("name") { }` | when the block ends |
| `val model by ortStatic("name") { }` | by `ortScopes.free("name")`, `ortScopes.freeAll()`, or the end of the program. Not by the run |
| `val model by ortLimited("name", max) { }` | the oldest one, when one more than `max` is opened |
| `val model by ortBounded("name", "4 GB") { }` | the one asked for longest ago, when all of them take more than that memory |
| `val model by ortRequired("name") { }` | when no other open model needs it any more |
| `val label by ortAsync("name") { }` | when its block, on a thread of its own, ends |

- `ortStatic` keeps the model; it doesn't look it up. Keep the model the block returns and ask that. Running the block again opens another one.
- A function that is one scope is written with `=`: `fun label(text: String) = ortClosable("once") { initModel("sst2").predict(text) }`. Everywhere else, also inside a function with a body of its own, take what a block gives by delegation, `val <name> by ort...`, never `val <name> = ort...`: `val model by ortStatic("sentiment") { initModel("sst2") }`, `val label by ortClosable("once") { initModel("sst2").predict(text) }`. The block runs at that line. It works for a model, a text, a list, a number, a Boolean and a FloatArray or LongArray; for any other type use `.lazy`. `val model by ortStatic("sentiment").lazy { initModel("sst2") }` runs the block at the first use, once; `.lazy` is on every one of them but `ortAsync` and takes a value of any type. Use it for a model held in a class or at the top of a file. It runs once for all threads, and again after a throw. In `val label by ortClosable("once").lazy { ... }` give the answer, not the model. Don't use the value after `ortScopes.free`: the block doesn't run again. In Java: `Lazy<InteractionModel> m = ortStatic("sentiment").lazy(() -> initModel("sst2"));`, then `m.getValue()`. `val label by ortAsync { ... }` starts at once and waits where `label` is read.
- Outside a `withInterpreter` block, import each from `vektor.ortScopes` and call it bare: `import vektor.ortScopes.ortStatic`, and `import vektor.ortScopes` for `ortScopes.print()`. In Java `import static vektor.ortScopes.ortStatic`. To take a text, a list or a number with `by` there, add `import vektor.ortScopes.getValue`.
- `ortBounded` takes `"4 GB"` or `"512 MB"`, as text. It counts what each model took when it was loaded, its weights at least. The new one opens before the old one closes, so leave room for both. One bigger than the amount is kept alone. Run the block each time a model is needed; one kept from an earlier block may be closed by now. On the GPU of a Mac a closed model's memory is kept for the next one and not given back to macOS, so there it holds down the number of models more than the memory.
- `ortScopes.print()` lists what is kept, a line each. `free` and `freeAll` return how many were closed.
- `quietly { ... }` leaves out the console line of each answer. Use it around thousands of questions.
- `sessions.print()` shows every ONNX Runtime session: its inputs, its runs and whether it is busy.

Keep a model for the whole program, asked by several runs:

```kotlin
val hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english"
val model = withInterpreter {
    val kept by ortStatic("sentiment") { initModel(importFromHuggingFace(hub, "sst2")) }
    kept
}

withInterpreter { println(model.predict("I love this")) }
withInterpreter { println(ortScopes.free("sentiment")) }
```

The first prints `POSITIVE` without opening the model again, the second `1`.

Outside a run, `initModel(name)` is the simpler way to do the same.

# 15. Background work and threads

One question in the background:

```kotlin
val job = m.inBackground("what a waste of time")
println(job.await())
```

Other work goes between the two lines. It prints `[NEGATIVE:0.9998086, POSITIVE:1.9138677E-4]`.

A whole block in the background:

```kotlin
val label by ortAsync("label") { initModel("sst2").predict("What a great day") }
println(label)
```

It prints `POSITIVE`: the block starts at once, and reading `label` waits for its value. The model the block opened is closed by then.

- Reading `label` rethrows what failed. The job itself is what `ortAsync` returns without `by`, needed only to stop it or to ask how it stands: `await()` waits and rethrows. `await(5_000)` waits that many milliseconds and gives `null` if it hasn't ended. `done` says whether it has, `cancel()` stops it.
- Close the model after its jobs have ended: closing it ends the jobs still on it.
- One open model answers from several threads at once. Open it once and share it; don't open a copy for each thread.
- From coroutines, ask it on `Dispatchers.IO`: a question blocks its thread.

```kotlin
import kotlinx.coroutines.*

val labels = runBlocking {
    listOf("I love this", "I hate this", "Works well").map { async(Dispatchers.IO) { m.predict(it) } }.awaitAll()
}
println(labels)
```

It prints `[POSITIVE, NEGATIVE, POSITIVE]`.

# 16. Training a model of your own

Vektor trains a text classifier from labeled rows: intents, topics, moods, anything where one text has one label. It turns each text into a vector with a BERT encoder, trains a small head on the vectors, scores it on rows it held back and writes it to `AMP/models/intents/<name>`.

It needs the encoder, BAAI/bge-base-en-v1.5 as ONNX. The first intent model that is built or opened downloads it into `AMP/models/bert/bge` (416 MB, once), so the first run takes minutes and needs a network; a download that broke off goes on at the next run. The environment variable `VEKTOR_MODELS_DIR` names another folder that holds it in `bge/`, and `VEKTOR_ENCODER_DOWNLOAD=no` downloads nothing and says where to put it. Don't put another model there.

The data is a CSV file with a header, a text column and a label column. The names of the columns are found for you:

```text
text,label
turn on the lights,lights
will it rain tomorrow,weather
play some jazz,music
```

- Quote a text that holds a comma: `"turn it on, please",lights`.
- A label needs 5 rows at least, or nothing is built. Aim for ten or more, about as many of each, worded the way people really write.
- Add a label such as `other` with texts that belong nowhere, or every text gets one of your labels.

```kotlin
val data = readFile(File("intents.csv"))
check(checkData(data)) { "intents.csv can't be trained on: AMP/logs.txt says why" }
modelBuilder("home", data)
val report = validateMetrics("home")
println("accuracy ${report.accuracy}, macro F1 ${report.macroF1}")
```

| Call | What it does |
| --- | --- |
| `readFile(File("intents.csv")): DataSource?` | Reads the file: `.rows`, `.headers`, `.labels`, `.info()` |
| `dataset("house-commands"): DataSource` | Labeled texts shared in github.com/samging/VektorData, its test rows related. Downloaded once into `AMP/datasets`; `dataset(name, update = true)` downloads it again. An unknown name is an `IllegalArgumentException` that says which sets there are, and no network an `IOException` |
| `relate(train, File("test.csv"))` | Validates on a file of its own instead of a held-out share |
| `checkData(data): Boolean` | Says what would be cleaned, dropped or refused. Trains nothing |
| `modelBuilder(name, data)` | Trains, picks the best head and writes the model |
| `modelBuilder(name, data, options)` | The same with your `buildOptions` |
| `hasModel(name): Boolean` | Whether there is a model of that name |

After that it opens by its name as any other: `initModel("home").use { it.predict("turn the lamp off") }`. Building again under the same name makes the next version and keeps the one before.

## Options

```kotlin
val options = buildOptions(
    candidates = listOf(
        architecture(hidden = emptyList(), epochs = 150),
        architecture(hidden = listOf(32), dropout = 0.2, patience = 20),
        architecture(hidden = listOf(64, 16), learningRate = 0.005, schedule = "cosine"),
    ),
    pickBy = "macroF1",
    folds = 5,
    balanceClasses = true,
    calibrate = true,
    seed = 42,
)
modelBuilder("home", readFile(File("intents.csv")), options)
```

An empty `hidden` is a linear head. `folds` cross-validates, which is steadier on little data. With `calibrate`, a score of 0.8 is right about 80% of the time.

| `buildOptions` | Default | What it is |
| --- | --- | --- |
| `candidates` | several | The heads to compare |
| `pickBy` | `"macroF1"` | Every label counts the same; `"accuracy"`: every row does |
| `preprocess` | `true` | Clean and check the rows first |
| `validationFraction` | `0.2` | The share held back |
| `seed` | `42` | The same data and seed give the same model |
| `balanceClasses` | `false` | Weighs the loss for rare labels |
| `folds` | `0` | 2 to 10: cross-validates, and finds rows that look mislabeled |
| `calibrate` | `false` | Makes the scores honest |
| `keepTexts` | `true` | `false` for other people's data: no text reaches a log |
| `keepMistakes` | `25` | Wrong rows kept with the run |

| `architecture` | Default | What it is |
| --- | --- | --- |
| `hidden` | `listOf(16)` | Widths of the hidden layers; empty is linear |
| `epochs`, `batchSize`, `learningRate` | `150`, `16`, `0.01` | The training |
| `activation` | `"Relu"` | or `"Tanh"` |
| `weightDecay`, `dropout`, `labelSmoothing` | `0.0` | Against memorising |
| `schedule`, `warmupEpochs` | `"constant"`, `0` | `"cosine"` and `"linear"` ease down |
| `patience` | `0` | Stops early after that many epochs without progress |

`searchSpace(hidden = listOf(listOf(16), listOf(32)), learningRates = listOf(0.01, 0.003), trials = 0)` makes candidates of every combination. Start with the defaults: they are enough for most data.

# 17. Fine-tuning, versions and the queue

`fineTune` teaches a trained model more without starting over. It replays the earlier rows, so the model keeps what it knew. A label it doesn't know is added when it has three rows or more.

```kotlin
val plan = planFineTune("home", readFile(File("more.csv")))
println("${plan.ok} ${plan.newLabels} ${plan.problems}")
if (plan.ok) fineTune("home", readFile(File("more.csv")))
versions("home").forEach { println("v${it.number} ${it.kind} ${it.accuracy}${if (it.current) " (now)" else ""}") }
rollback("home", 1)
```

`planFineTune` trains nothing. `rollback` makes version 1 current again, as a new version.

- `fineTuneOptions(epochs = 40, learningRate = 0.002, stayNear = 0.01, replay = true, ...)` is the third argument.
- `calibrate("home", rows)` fits the scores on labeled rows the model hasn't seen. The answers stay the same.
- The ten newest versions are kept.

Each model has a queue of texts to label, `AMP/<name>-to-label.csv`:

```kotlin
teach("home", "lamp please", "lights")
textsToLabel("home", File("log.txt"), limit = 50)
queue("home").forEach { println("${it.text} -> ${it.label.ifEmpty { "?" }} (it says ${it.guess} ${it.score})") }
```

`teach` takes a text with the label it should have had. `textsToLabel` picks the texts of a file the model is least sure about.

`planFineTune("home")` without data plans on the labeled rows of the queue; `fineTune("home", readFile(queueFile))` learns them, where `queueFile` is the `File` that `teach` returned.

`sessionMod("home")` is a read-only snapshot: it answers from the version it was taken on, also while the model is trained again.

```kotlin
val steady by sessionMod("home")
println("v${steady.version} ${steady.labels} ${steady.predict("turn the lamp off")}")
```

# 18. Metrics

They read the validation a build stored. Each prints a table or a chart to the console and returns a `MetricsReport`.

| Call | What it shows |
| --- | --- |
| `validateMetrics(name)` | Accuracy, macro F1, and precision, recall and F1 of each label |
| `confusionMatrix(name)` | Which label is taken for which |
| `mistakes(name)` | The rows it got wrong, the surest first |
| `suspects(name)` | Training rows that look mislabeled; needs `folds` |
| `metricsHistory(name)` | The scores over the builds |
| `metricsChart(name)`, `trainingCurves(name)`, `calibrationChart(name)` | Bars, the loss by epoch, how honest the scores are |

```kotlin
val report = validateMetrics("home")
println("${report.accuracy} ${report.macroF1} ${report.f1("lights")}")
report.run?.analysis?.mistakes?.forEach { println("${it.text}: ${it.label}, answered ${it.answered} ${it.score}") }
report.run?.warnings?.forEach(::println)
```

The three scores are `Double?`, null when the model was never validated.

- The scores of 6 held-out rows say little. `report.accuracyRange` is the range the accuracy would likely fall in: `.low`, `.high`.
- `report.run?.leakage?.warning` says when validation rows repeat training rows.
- Before I rely on a model, look at its mistakes, not at its accuracy alone.

# 19. Groups

A group asks several models of your own as one.

```kotlin
groups.create("house", listOf("home", "garden"))
group("house").use { house ->
    println(house.predict("water the roses"))
    println(house.vote("water the roses"))
    println(house.each("water the roses"))
}
```

`predict` gives the best label across the models, `vote` the one most of them give, and `each` every model's own: `{home=..., garden=...}`.

- `ask(text)` gives every raw answer by model, `scores(text)` each label's best score, `combined(text)` all of it from one asking: `.each`, `.merged`, `.vote`.
- `groups.add`, `groups.remove`, `groups.delete`, `groups.names()`, `groups.print()`. Deleting a group leaves its models.
- They are kept in `AMP/env/<env>/groups.json`. Change them with these calls, not by hand.
- The members are models trained here, `AMP/models/intents`.

# 20. Serving over HTTP

`serve` answers HTTP requests with a trained model. It listens on this machine only, `127.0.0.1`, unless told otherwise.

```kotlin
val url = serve("home", port = 8765) ?: throw IllegalStateException("not started: the console says why")
println(url)
accessLog("home", last = 5)
stopServing("home")
```

It prints `http://127.0.0.1:8765/models/home/predict`.

`serve(name, port, host, path, methods, minScore, fallbackLabel)` saves what it is given in the model's `serving.json`, and `serve(name)` reuses it. It keeps answering after the run ended, while the program runs, until `stopServing`.

```shell
curl -X POST http://127.0.0.1:8765/models/home/predict -d '{"text":"turn the lights on"}'
curl 'http://127.0.0.1:8765/models/home/predict?text=turn+the+lights+on'
```

Both answer `{"model":"home","predictions":[{"label":"lights","score":0.97}, ...]}`.

| Status | When |
| --- | --- |
| `200` | Answered: `model`, `version`, `predictions`, best first |
| `400` | No text in the request |
| `401`, `403` | No key; a page whose origin isn't allowed |
| `405` | A method that isn't allowed |
| `413`, `429` | Too large; too many a minute |
| `500` | The model threw |

- `minScore = 0.75, fallbackLabel = "unknown"`: under that score it abstains, answers the fallback, and puts its own scores under `ranking`, with `"abstained": true`.
- `POST <path>/teach` with `{"text": "...", "label": "..."}` corrects it, `POST <path>/retrain` fine-tunes it on the corrections while it goes on answering, `GET <path>/retrain` says how that went.
- To answer other machines, set a key first: `"apiKey": "$ENV:NAME"` in `serving.json`, which requests send as `Authorization: Bearer <key>`. Never serve on `0.0.0.0` without one, and ask me before you do it at all.
- From a terminal: `vektor model serve home --port 8765`.
- If the program is a web server already, don't use `serve`: open the model once at the start and ask it in your own handler.

# 21. Adapters: one URL, any model

An adapter is one address in front of any model, of any type. The program that asks knows the address only, so the model behind it can change while both run.

```kotlin
val a = adapter("mood", "sst2", port = 8791)
println(a.url)
println(a.takes)
a.use("roberta-mood", keep = true)
println("${a.model} ${a.loaded}")
a.close()
```

`a.url` is `http://127.0.0.1:8791/adapters/mood/predict` and `a.takes` is `[text, inputs]`. With `keep = true`, the model before stays in memory while another answers.

- It takes `{"text"}`, `{"image": base64}`, `{"audio": base64}`, `{"inputs": {"name": [[...]]}}`, plain text, or a file's bytes, and gives the model what it takes.
- It always answers in one form: `{"adapter", "model", "answer", "predictions": [{"label", "score"}], "outputs", "ms"}`.
- `use` opens the new model beside the old one. No request waits and none fails. A model that doesn't open changes nothing.
- `fields = mapOf("review" to "text")`: the application may call the text `review`.
- The port, host, path and key are its address: close it to change those.
- From terminals: `vektor adapter serve mood sst2 --port 8791`, then `vektor adapter use mood roberta-mood`, `vektor adapter list`.
- To keep the asking program safe, give its requests a timeout and try again after a refused connection.

# 22. Merged ONNX graphs

Two ONNX models that always run together can be one file. Merging is a command, not a call:

```shell
vektor onnx merge left.onnx right.onnx -o out/chain.onnx
vektor onnx merge left.onnx right.onnx -o out/chain.onnx --map features=features
vektor onnx merge left.onnx right.onnx -o out/both.onnx --parallel
vektor onnx view out/chain.onnx
vektor group check chain
vektor group debug --on chain --paramsFrom one
```

The first joins what `left` gives to what `right` takes, the second names the wire, and `--parallel` puts them side by side. `onnx view` shows the graph in the browser, and `group check` says whether the merged file is still right.

- The merged graph is a model as any other: `initModel("chain")`.
- Names of the second model get the prefix `m2_`, of the third `m3_`: its output `scores` is `m2_scores`.
- `chain.json` beside it records each model, its file's SHA-256, its inputs, outputs and wires. A `null` name there means it was wired inside.
- Each model in `chain.json` has `debugParams`, sets of input: `"debugParams": { "one": [[1, 2, 3, 4]] }`, a list in the order of its inputs or an object by their names. `vektor group debug --on chain --paramsFrom one` runs the models one by one and prints what goes in and out of each. An input not given comes over its wire, else it is made up. A matrix is a list of rows, `"one": [[[1, 2, 3, 4], [5, 6, 7, 8]]]`; a model that takes one row is run on each. In a program, `debug(params = "one", groupedGraph = "chain")` (`import vektor.debug`) gives the same: print it, or ask `passed`, `problems`, `["left"].gave`.
- Each has `checkRules` too, your own rules for `vektor group check`: `"checkRules": { "a probability": { "output": "scores", "min": 0, "max": 1, "sum": 1 } }`. Conditions: `min`, `max`, `sum`, `argmax`, `shape`, `equals`; `params` names the set of debugParams to run on, `tolerance` is 0.001.
- "Not merged: ... their shapes differ" means the output can't feed the input. Print `outputs` of one and `inputs` of the other.

# 23. Templates, state, shell

A template is a saved script that runs beside the program and answers a line at a time:

```shell
vektor template save --name shout --path shout.kts
```

```text
while (true) {
    val line = input() ?: break
    output(line.uppercase() + "!")
}
```

This is `shout.kts`, saved with the command above.

```kotlin
val shout by template("shout")
println(shout("hello"))
```

The template starts on the first call and ends with the run. It prints `HELLO!`.

- `coroutineTemplate("shout")` starts one in the background: `send(text)`, `receive()`, `closeInput()`, `await()`, `cancel()`.
- `saveState("name", json)`, `loadState("name")`, `listStates()` keep a small JSON text in `AMP/states`.
- `shell("ls -la", dir = File("~"), timeoutSeconds = 60)` runs a command and gives `.ok`, `.exit`, `.out`, `.err`, `.lines`. A failing command doesn't throw: check `.ok`. Never build a command from text a user typed.
- In a program, prefer your own code to templates and `shell`: they are there for scripts.

# 24. Errors in a run

What fails throws, and the message says what to do. Catch it where you can do something about it:

```kotlin
val label = try {
    m.predict("I love this")
} catch (e: Exception) {
    System.err.println("not answered: ${e.message}")
    "unknown"
}
println(label)
```

`handleBy` is the same in one call. A stop, a cancel or an `OutOfMemoryError` goes through it:

```kotlin
val safe = handleBy({ e -> println("not answered: ${e.message}"); "unknown" }) { m.predict("I love this") }
println(safe)
```

- `errorLog(20)` gives the last error lines.
- `importModel(File(path))` gives `null` and an error line when it can't open a file; `initModel(path)` throws.
- `source`, `serve` and `loadState` give `null` when they fail. Handle it; don't write `!!` without a message.

# 25. The console and logs

- `log`, `info`, `error` and `data` write a line to Vektor's console, which is `AMP/logs.txt`. Lists print a line for each element.
- `onLog { line -> ... }` hands you those lines as they come. It is the first thing to switch on when something is unclear.
- The library prints nothing of its own on stdout. ONNX Runtime and the tokenizer may write some lines on stderr.

```kotlin
import vektor.onLog

onLog { line -> System.err.println("[vektor] $line") }
```

# 26. Sessions from outside

While a program runs, `vektor session list` in another terminal shows what it holds open:

```shell
vektor session list
vektor session terminate 59380#1
```

The first prints the programs and what they hold, the second closes one session and says `1 session closed in process 59380`:

```text
pid 59380 · library MainKt · since 00:12:40
  #1  onnx:sst2 · ONNX session · static held
```

- `<pid>#<id>` closes one session, `<pid>:<name>` by name, `<pid>:all` all of a process. The program goes on.
- From inside: `sessions()` and `terminate("sst2")`, or `"#1"`.
- Both must use the same AMP folder.

# 27. The vektor command

| Command | What it does |
| --- | --- |
| `vektor` | The prompt; `:help`, `:api`, `:session` there |
| `vektor -c 'log(initModel("sst2").predict("I love this"))'` | One line, no project |
| `vektor run main.kts` | A script file |
| `vektor model list` | The models of the AMP folder |
| `vektor model info <name>`, `vektor model check <name>` | What it is; its check again |
| `vektor model build <csv> --name <name>` | Trains |
| `vektor model metric <name>`, `vektor model serve <name>` | Its scores; answers HTTP |
| `vektor hf search`, `hf info`, `hf import`, `hf verify` | Hugging Face |
| `vektor group list`, `group add <group> <models>`, `group open <group>` | Groups |
| `vektor adapter serve`, `adapter use`, `adapter list` | Adapters |
| `vektor onnx view`, `onnx merge` | Graphs |
| `vektor served list`, `served stop <name>` | What answers now |
| `vektor session list`, `session terminate` | What is open now |
| `vektor lib repo`, `lib`, `lib classpath` | The library for a build |

`vektor <command> --help` lists the options. `--amp <folder>` picks another AMP folder, `-v` shows the internal lines. Exit codes: 0 done, 1 failed, 2 a command line it can't read.

# 28. Which models run

Tested one by one: 836 of 949 ONNX models and 503 of 586 GGUF files passed.

| Type | Passed | A small one that is known to work |
| --- | --- | --- |
| Text classification, reranking | 198 of 223 | `Xenova/distilbert-base-uncased-finetuned-sst-2-english`, `christianengel/rerank-mini-32m` |
| Embeddings | 249 of 279 | `Xenova/all-MiniLM-L6-v2`, `Xenova/multilingual-e5-small` |
| Named entities | 65 of 79 | `Xenova/bert-base-NER` |
| Masked words | 55 of 66 | `Xenova/distilroberta-base` |
| Question answering | 38 of 53 | `onnx-community/tinyroberta-squad2-ONNX` |
| Translation, summaries | 19 of 20 | `google-t5/t5-small`, `Xenova/opus-mt-en-es`, `Xenova/distilbart-cnn-6-6` |
| Chat, ONNX | 18 of 20 | `onnx-community/SmolLM2-135M-Instruct-ONNX-MHA`, `onnx-community/Qwen2.5-0.5B-Instruct` |
| Chat, GGUF | 503 of 586 | `unsloth/gemma-3-270m-it-GGUF`, `Qwen/Qwen2.5-0.5B-Instruct-GGUF`, `bartowski/Llama-3.2-1B-Instruct-GGUF` |
| Image classification | 88 of 92 | `Xenova/vit-base-patch16-224`, `Xenova/resnet-18` |
| Object detection | 30 of 34 | `Xenova/yolos-tiny`, `Xenova/detr-resnet-50` |
| Segmentation | 23 of 25 | `Xenova/segformer-b0-finetuned-ade-512-512`, `briaai/RMBG-1.4` |
| Image embeddings | 14 of 14 | `Xenova/dinov2-small` |
| Depth | 6 of 7 | `Xenova/depth-anything-small-hf` |
| Captions, reading text | 9 of 10 | `Xenova/vit-gpt2-image-captioning`, `Xenova/trocr-small-printed` |
| Speech to text | 9 of 12 | `Xenova/whisper-tiny`, `onnx-community/whisper-base` |
| Text to speech | 8 of 8 | `Xenova/mms-tts-eng`, on tensors: the sound is an output |
| Sound classification | 7 of 7 | `Xenova/ast-finetuned-audioset-10-10-0.4593`, on tensors |

- Not run: weights alone (safetensors, `pytorch_model.bin`, h5), TFLite, frozen TensorFlow graphs. Look for an ONNX export of the same model.
- A repo that isn't in the list may well run: import it, and its first open checks it.
- Memory is about the size of the file on ONNX Runtime. Check a model's license on its page before I ship it.

# 29. Complete programs

Each is one `src/main/kotlin/demo/Main.kt` for the build of section 5. They were compiled and run against Vektor 1.2.0. The output shown is what they printed.

## A batch job: label a CSV file

```kotlin
package demo

import java.io.File
import vektor.withInterpreter

fun main() {
    val input = File("reviews.csv")
    val output = File("labeled.csv")
    val rows = input.readLines().drop(1).filter { it.isNotBlank() }
        .map { it.substringBefore(',') to it.substringAfter(',') }

    val counts = withInterpreter {
        val model = initModel(importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2"))
        val counts = mutableMapOf<String, Int>()
        output.printWriter().use { out ->
            out.println("id,label,score")
            for ((id, text) in rows) {
                val best = model.scores(text).entries.first()
                out.println("$id,${best.key},${"%.4f".format(best.value)}")
                counts.merge(best.key, 1, Int::plus)
            }
        }
        counts
    }
    println("${rows.size} reviews labeled into ${output.name}: $counts")
}
```

With eight reviews it prints `8 reviews labeled into labeled.csv: {POSITIVE=3, NEGATIVE=5}`.

## A command-line tool that reads lines

It needs the `standardInput` line of section 5 in the build.

```kotlin
package demo

import vektor.importFromHuggingFace
import vektor.initModel

fun main() {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    initModel(name).use { model ->
        println("Type a sentence, an empty line ends")
        while (true) {
            val text = readlnOrNull()?.trim().orEmpty()
            if (text.isEmpty()) break
            val (label, score) = model.scores(text).entries.first()
            println(if (score < 0.8f) "not sure" else "$label ${"%.0f".format(score * 100)}%")
        }
    }
}
```

## Search by meaning

```kotlin
package demo

import kotlin.math.sqrt
import vektor.InteractionModel
import vektor.importFromHuggingFace
import vektor.initModel

val notes = listOf("The invoice is due on Friday", "Our cat sleeps all day", "The server ran out of memory", "Paris is lovely in spring")

fun vector(model: InteractionModel, text: String): FloatArray {
    lateinit var out: FloatArray
    model.answer(text) { v -> out = v }
    return out
}

fun alike(a: FloatArray, b: FloatArray): Double {
    var dot = 0.0; var x = 0.0; var y = 0.0
    for (i in a.indices) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
    return dot / sqrt(x * y)
}

fun main() {
    val name = importFromHuggingFace("Xenova/all-MiniLM-L6-v2", "minilm")
    initModel(name).use { model ->
        val vectors = notes.associateWith { vector(model, it) }
        val asked = vector(model, "When do I have to pay?")
        vectors.entries.map { (note, v) -> alike(asked, v) to note }.sortedByDescending { it.first }.take(2)
            .forEach { (score, note) -> println("${"%.2f".format(score)}  $note") }
    }
}
```

```text
0.36  The invoice is due on Friday
0.03  Our cat sleeps all day
```

## Names in a text, put back together

```kotlin
package demo

import vektor.withInterpreter

/** "Ada:B-PER", "Love:I-PER", "##lace:I-PER" -> PER to "Ada Lovelace" */
fun names(lines: List<String>): List<Pair<String, String>> {
    val found = mutableListOf<Pair<String, String>>()
    var open = false
    for (line in lines) {
        val piece = line.substringBeforeLast(':')
        val tag = line.substringAfterLast(':')
        if (tag == "O" || piece == "[CLS]" || piece == "[SEP]") { open = false; continue }
        val kind = tag.substringAfter('-')
        val last = found.lastOrNull()
        when {
            open && last != null && piece.startsWith("##") -> found[found.lastIndex] = last.first to last.second + piece.drop(2)
            open && last != null && tag.startsWith("I-") && last.first == kind -> found[found.lastIndex] = kind to "${last.second} $piece"
            else -> found += kind to piece
        }
        open = true
    }
    return found
}

fun main() {
    val lines = withInterpreter {
        initModel(importFromHuggingFace("Xenova/bert-base-NER", "ner")).run("Ada Lovelace worked with Charles Babbage in London.")
    }
    names(lines).forEach { (kind, name) -> println("$kind $name") }
}
```

```text
PER Ada Lovelace
PER Charles Babbage
LOC London
```

## One model into another: a photo to a shelf

The first model names what is in a photo, the second turns that name into numbers and finds the nearest shelf. Only one is in memory at a time.

```kotlin
package demo

import kotlin.math.sqrt
import vektor.InteractionModel
import vektor.withInterpreter

val shelves = listOf("wild animals", "kitchen and food", "cars and roads", "music")

fun vector(model: InteractionModel, text: String): FloatArray {
    lateinit var out: FloatArray
    model.answer(text) { v -> out = v }
    return out
}

fun alike(a: FloatArray, b: FloatArray): Double {
    var dot = 0.0; var x = 0.0; var y = 0.0
    for (i in a.indices) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
    return dot / sqrt(x * y)
}

fun main() = withInterpreter {
    val seen = initModel(importFromHuggingFace("Xenova/vit-base-patch16-224", "vit")).use { it.predict("bear.jpg") }
    initModel(importFromHuggingFace("Xenova/all-MiniLM-L6-v2", "minilm")).use { model ->
        val name = vector(model, seen)
        println("$seen -> ${shelves.maxBy { alike(name, vector(model, it)) }}")
    }
}
```

```text
brown bear, bruin, Ursus arctos -> wild animals
```

## A conversation in the terminal

It sends all the turns each time, since the model remembers nothing. It needs `standardInput` in the build.

```kotlin
package demo

import kotlinx.serialization.json.*
import vektor.importFromHuggingFace
import vektor.initModel

fun chat(turns: List<Pair<String, String>>): String = buildJsonObject {
    putJsonArray("messages") {
        turns.forEach { (role, content) -> addJsonObject { put("role", role); put("content", content) } }
    }
    put("temperature", 0)
    put("max_tokens", 200)
}.toString()

fun main() {
    val name = importFromHuggingFace("onnx-community/Qwen2.5-0.5B-Instruct", "qwen")
    initModel(name).use { model ->
        val system = "system" to "You answer in one short sentence."
        val turns = mutableListOf<Pair<String, String>>()
        while (true) {
            print("> ")
            val said = readlnOrNull()?.trim().orEmpty()
            if (said.isEmpty()) break
            turns += "user" to said
            val answer = model.run(chat(listOf(system) + turns)).firstOrNull()?.trim() ?: "(no answer)"
            turns += "assistant" to answer
            println(answer)
            while (turns.size > 12) repeat(2) { turns.removeFirst() }
        }
    }
}
```

## Translation, with an encoder and a decoder

```kotlin
package demo

import java.io.File
import vektor.InteractionModel
import vektor.floats
import vektor.importFromHuggingFace
import vektor.initModel
import vektor.shape

fun write(m: InteractionModel, input: Any, vararg names: String, most: Int = 60): String {
    val encoded = if (input is File) m.encode(input) else m.encode(input.toString())
    val start = m.startTokens(encoded, *names)
    val ids = start.toMutableList()
    repeat(most) {
        val logits = m.decoder.run(m.decoderFeeds(encoded, ids.toLongArray())).getValue("logits")
        val vocabulary = logits.shape.last().toInt()
        val all = logits.floats()
        val from = all.size - vocabulary
        val best = (0 until vocabulary).maxBy { all[from + it] }.toLong()
        if (best == m.endToken) return m.text(ids.drop(start.size).toLongArray())
        ids += best
    }
    return m.text(ids.drop(start.size).toLongArray())
}

fun main() {
    val name = importFromHuggingFace("google-t5/t5-small", "t5-small")
    initModel(name).use { t5 ->
        println(write(t5, "translate English to German: The house is wonderful."))
    }
}
```

From `from` on are the scores at the last place, the ones that say the next token.

```text
Das Haus ist wunderbar.
```

The same `write` hears a recording: `write(whisper, File("speech.wav"))` with `Xenova/whisper-tiny`.

## Train, use, correct

```kotlin
package demo

import java.io.File
import vektor.initModel
import vektor.withInterpreter

fun main() {
    withInterpreter {
        val data = readFile(File("intents.csv"))
        check(checkData(data)) { "intents.csv can't be trained on: AMP/logs.txt says why" }
        modelBuilder("home", data)
        val report = validateMetrics("home")
        println("accuracy %.2f, macro F1 %.2f on the rows held out".format(report.accuracy, report.macroF1))
    }

    initModel("home").use { model ->
        for (text in listOf("turn the lamp off", "is it going to be cold tonight", "play some rock")) {
            println("$text -> ${model.predict(text)}")
        }
    }

    withInterpreter {
        val queue = teach("home", "lamp please", "lights") ?: throw IllegalStateException("the queue wasn't written")
        val plan = planFineTune("home")
        println("rows to learn: ${plan.rows}, may start: ${plan.ok}")
        if (plan.ok) fineTune("home", readFile(queue))
        versions("home").forEach { println("v${it.number} ${it.kind}${if (it.current) " (now)" else ""}") }
    }
}
```

`planFineTune` trains nothing. `rollback` makes version 1 current again, as a new version.

`teach` takes a text with the label it should have had. `textsToLabel` picks the texts of a file the model is least sure about.

With 12 rows for each of `lights`, `weather` and `music`:

```text
accuracy 1.00, macro F1 1.00 on the rows held out
turn the lamp off -> lights
is it going to be cold tonight -> weather
play some rock -> music
rows to learn: 1, may start: true
v2 fine-tune (now)
v1 build
```

Those scores come from 6 rows, too few to trust much.

## One open model, many threads

```kotlin
package demo

import kotlinx.coroutines.*
import vektor.importFromHuggingFace
import vektor.initModel

fun main() = runBlocking {
    val name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    initModel(name).use { model ->
        val texts = List(40) { if (it % 2 == 0) "I love it, number $it" else "I hate it, number $it" }
        val labels = texts.map { text -> async(Dispatchers.IO) { model.predict(text) } }.awaitAll()
        println(labels.groupingBy { it }.eachCount())
    }
}
```

## An adapter, and a program that asks it

```kotlin
package demo

import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
import vektor.withInterpreter

fun main() {
    withInterpreter {
        val sst2 = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
        adapter("mood", sst2, port = 8791).use { mood ->
            val http = HttpClient.newHttpClient()
            val request = HttpRequest.newBuilder(URI(mood.url))
                .timeout(Duration.ofSeconds(5)).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("""{"text": "I loved every minute of it"}""")).build()
            val response = http.send(request, HttpResponse.BodyHandlers.ofString())
            println("${response.statusCode()} ${response.body()}")
        }
    }
}
```

# 30. Java

The API is the same. What differs:

- `withInterpreter(api -> { ... })`, with options after the block: `withInterpreter(api -> { ... }, "--gpu")`. Call the imported functions bare in it, as outside: what they open belongs to the block. The `ort` blocks too, by `import static vektor.ortScopes.ortStatic`. The rest of the API is on the argument: `api.template(...)`, `api.log(...)`. The lambda must return a value, `null` is fine. It throws `Exception`.
- Java has no default values: pass every argument: `importFromHuggingFace(repo, name)`. The name of an `ort` block can be left out, `ortClosable(() -> ...)`.
- Properties are getters: `model.getInputs()`, `api.getSessions()`. What the `ort` blocks keep is `ortScopes.print()`, with `import vektor.ortScopes`.
- What a model is converted to: `import vektor.convert;`, then `api.convertModel(...)` with `convert.PTE`.
- `import static vektor.Tensors.*`, then `tensorOf(values, 1, 512)`, `floats(tensor)`, `longs(tensor)` and `getShape(tensor)`.
- `initModel(name)` and the others of section 7 are written as in Kotlin, each with its `import static vektor.vektor.initModel;`.
- `try (InteractionModel m = initModel(name)) { }` in place of `use { }`.
- The full `answer` takes four arguments, `null` for those not used: `m.answer(question, about, null, null)`.
- A Kotlin lambda that returns nothing must return `kotlin.Unit.INSTANCE`.
- For training, options with many defaults are awkward from Java: write that file in Kotlin, or train with `vektor model build` and open the model from Java.

```java
package demo;

import static vektor.Tensors.getShape;
import static vektor.ortScopes.ortAsync;
import static vektor.ortScopes.ortStatic;
import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;
import static vektor.vektor.withInterpreter;

import ai.onnxruntime.OnnxTensor;
import java.util.List;
import java.util.Map;
import kotlin.Unit;
import vektor.InteractionModel;
import vektor.ortScopes;

public class Main {
    public static void main(String[] args) throws Exception {
        String name = importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");

        try (InteractionModel m = initModel(name)) {
            System.out.println(m.predict("I love this"));
            System.out.println(m.scores("This is terrible"));

            Map<String, OnnxTensor> out = m.run(Map.of(
                    "input_ids", new long[]{101, 1045, 2293, 2023, 3075, 102},
                    "attention_mask", new long[]{1, 1, 1, 1, 1, 1}));
            System.out.println(getShape(out.get("logits")));

            var job = m.inBackground("what a waste of time");
            List<String> answers = job.await();
            System.out.println(answers.getFirst());
        }

        String label = withInterpreter(api -> initModel(name).predict("What a great day"));
        System.out.println(label);

        withInterpreter(api -> {
            InteractionModel mini = initModel(importFromHuggingFace("Xenova/all-MiniLM-L6-v2", "minilm"));
            mini.answer("a cat", null, null, v -> {
                System.out.println(v.length + " numbers");
                return Unit.INSTANCE;
            });
            return null;
        });

        withInterpreter(api -> {
            InteractionModel kept = ortStatic("sentiment", () -> initModel(name));
            System.out.println(kept.predict("Works well"));
            var work = ortAsync("background", () -> initModel(name).predict("I hate this"));
            System.out.println(work.await());
            System.out.println("closed: " + ortScopes.freeAll());
            return null;
        });
    }
}
```

It prints `POSITIVE`. The model the block opened is closed by then.

# 31. When something fails

| The message | What it means, and the fix |
| --- | --- |
| `Could not find org.vektor:vektor-runtime:1.2.0` | Vektor isn't installed, or the build names another folder than `vektor lib repo` prints |
| `Vektor's library runs from the installed interpreter` | The installed Vektor is an older one, which refused copied jars. Run the installer again, which updates it |
| Gradle stops with only `25.0.2` | Gradle 8 on Java 25. Use Gradle 9.2 or newer |
| `Unsupported class file major version` | Gradle itself runs on a Java newer than it knows. Set `JAVA_HOME`, or the Gradle JVM in IntelliJ |
| `Unresolved reference 'mainClass'` | The `application` plugin is missing in `plugins { }` |
| `A problem occurred starting process 'command 'vektor''` | The build runs `vektor`. Take the library from its repository instead |
| `Unresolved reference 'initModel'` or `'withInterpreter'`; in Java `cannot find symbol` at `initModel` | The import is missing: `import vektor.initModel`, in Java `import static vektor.vektor.initModel`. If the import itself is unresolved, the installed Vektor is an older one: run the installer again, which updates it |
| `... can't be opened on the GPU here` | No usable GPU: leave `--gpu` out |
| `vektor: command not found` | `~/.local/bin` isn't on the `PATH` of this terminal |
| Maven: `Could not find artifact ... runtime-1.2.0.jar` | The jar has another version now: `ls "$(vektor lib)"` |
| `no model 'x' in .../models` | It isn't in this AMP folder: import it, or give both the same `VEKTOR_AMP_DIR` |
| `IllegalStateException` from `useAmp` | An AMP folder was in use already. Call it first in `main` |
| `... is gated: accept its terms ...` | Section 12, HF_TOKEN |
| A model refused with a reason | It failed its check. Try another export of it, then `vektor model check <name>` |
| `the model answered nothing` | The text was blank, or the model gives no label. The console says which |
| `this model takes text, not tensors` | A text generation or trained model: use `run(text)` |
| `this model gives no vector of a text` | It is no embedding model |
| `this model is one session, not an encoder and decoder pair` | `encode` and `decoder` are for pairs only |
| `this model has no tokenizer beside it` | Give the ids yourself: `answer(text, tokens = { t -> ids })`, or import a repo with a `tokenizer.json` |
| An input is missing, or not the model's | Print `m.inputs`. The message lists them too |
| A model used after its block fails as closed | Return the answer, not the model, or keep it with `ortStatic` or `initModel` |
| `error("...")` in a block doesn't stop it | It is Vektor's, and logs. Use `throw` |
| `port ... taken`, or `serve` gives `null` | Another program listens there: pick another port, or `vektor served list` |
| A conversion says a converter is missing | Section 3, the converters |
| `OutOfMemoryError`, or the system swaps | A smaller or quantized model; one model open at a time; `-Xmx` is for Java's heap only, a model is outside of it |
| `readln()` ends at once | `standardInput` is missing in the build, section 5 |
| Answers differ from run to run | `"temperature": 0` in the chat's JSON |

When the message isn't enough:

1. Switch on `onLog { System.err.println(it) }`, or read the end of `AMP/logs.txt`.
2. Try the model without the program: `vektor -c 'log(initModel("name").run("some text"))'`.
3. Check it again: `vektor model check name`, and its files: `vektor hf verify name`.
4. Show me the message as it is. Don't hide an exception to make a program look as if it worked.

# 32. Checklist before you answer

- [ ] `vektor --version` ran, and the build takes the library from the folder `vektor lib repo` prints.
- [ ] All files are complete, with their imports, and nothing is left for me to fill in.
- [ ] Every call you use is in this prompt.
- [ ] Every model is closed: `use`, `try (...)` or a run.
- [ ] No model leaves the run that opened it, unless `ortStatic` keeps it.
- [ ] User text goes into JSON through a JSON library.
- [ ] No token or key is in the code.
- [ ] You ran it, and the output you show is the real one.
- [ ] You told me how to run it, which model it downloads and how large that is.

Now ask me what I want to build, if I haven't said it yet.
