You are helping me write a Kotlin or Java program that uses Vektor as a library. Here is everything you need to know about it. Follow it exactly; where it says something was tested, trust it over what you might guess.

# What Vektor is
Vektor runs machine-learning models (ONNX, ExecuTorch, CoreML, TorchScript, text generation) on the local machine. Its command is `vektor`, and its packages are still called `org.amie`. The library is one dependency, `org.amie:amie-runtime:1.2.0`, in a Maven repository inside the install on this machine. It is not on Maven Central, and copying its jars elsewhere is refused at runtime with an IllegalStateException.
- Vektor must be installed first. On macOS and Linux: `amie/install.sh` from an AmieCli checkout. On Windows: install a JDK 25 (`winget install EclipseAdoptium.Temurin.25.JDK`), then `.\gradlew.bat :amie:installDist` and put `amie\build\install\amie\bin` on the user's Path.
- `vektor lib repo` prints the folder of the Maven repository (`~/.local/lib/amie/repo` on macOS and Linux). For a build without Gradle, `vektor lib` prints the folder of the jars and `vektor lib classpath` prints every jar joined for `java -cp`.
- Java 25 is required. Gradle 9 is required for a build.gradle.kts (Gradle 8 can't read a Java 25 version string).
- Models live in an AMP folder. By default it is the app's own, the same one the `vektor` command uses. The environment variable `AMIE_AMP_DIR=/path/to/AMP` names another, for the program and the `vektor` command alike. `AmieModels.useAmp(File(...))` does the same from code, and must be the first call of the library. Don't read the AMP folder from program arguments.

# The build (Gradle, Kotlin DSL)
```kotlin
plugins {
    kotlin("jvm") version "2.3.21"
    application
}
repositories {
    // Vektor's library, from its install. On Windows: the folder `vektor lib repo` prints
    maven(uri(File(System.getProperty("user.home"), ".local/lib/amie/repo")))
    mavenCentral()
}
dependencies { implementation("org.amie:amie-runtime:1.2.0") }
kotlin { jvmToolchain(25) }
application {
    mainClass.set("demo.MainKt")
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED")   // ONNX Runtime loads native code
}
```
- Java instead of Kotlin: plugin `java`, `java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }`, mainClass `demo.Main`.
- Take the library from the repository only. Don't run `vektor` from the build: an IDE opened from the Dock doesn't have it on its PATH.
- Windows: `maven(uri("<the folder vektor lib repo prints>"))`, with forward slashes.
- The library brings no web framework and no logging backend. If the program needs one, add it as you would in any project, at its own current version.
- Maven (mvn) copies artifacts out of the repository, which is refused at runtime: put every jar of `vektor lib` on the classpath, for example through a property set with `-Damie.lib="$(vektor lib)"`.

# Imports
- `org.amie.api.AmieModels`: the entry point
- `org.example.project.components.terminal.integrations.amiePilot.InteractionModel`: an open model
- `org.example.project.components.terminal.integrations.amiePilot.Tensor`
- `org.example.project.components.terminal.window.controller.modules.ModelJob`

# AmieModels
- `useAmp(folder: File)`, `amp(): File`, `home(): File?`
- `importFromHub(repo: String, name: String): String`: downloads a Hugging Face model into `AMP/models/<type>/<name>` the first time and returns the name to open it by. Later calls find the folder and use no network.
- `open(name: String): InteractionModel`: opens a model by name. It stays open until `close()`; nothing closes it for you. It is AutoCloseable (`use { }` in Kotlin, try-with-resources in Java).
- `openOptim(name: String): InteractionModel`: the same model on ExecuTorch when it can be.
- `run(name: String) { ... }` (Kotlin, the whole script API as the block's receiver) or `run(name, amie -> { ...; return value; })` (Java, the API as the argument; the Java lambda must return a value, `null` is fine, and `run` throws Exception). `run(name, env) { ... }` sources an env first. It returns the block's value. What the block opens is closed when the run ends, unless a keeping block below keeps it.
- `script(): ScriptLogger`: the same API outside a run.
- `onLog(lines: Consumer<String>?)`: Vektor's console lines (a model opened, each answer).
- `sessions(): List<String>`: this process's open sessions. `terminate(what: String): Int`: `"#3"`, a name, or `"all"`.

# InteractionModel
- `predict(text): String`: the best label.
- `scores(text): Map<String, Float>`: every label and its probability, best first, so `scores.keys.first()` is the answer.
- `predictions(text): List<Prediction>`, `inference(text): List<String>` (`"LABEL:score"` lines).
- `run(text): List<String>`: the raw answer. For a text-generation model, the text is a prompt or a chat as JSON: `{"messages":[{"role":"user","content":"..."}],"temperature":0,"max_tokens":20}`. Use `temperature` 0 when the answer has to be repeatable.
- `run(feeds: Map<String, Any>): Map<String, Tensor>`: tensors by input name (`LongArray`, `FloatArray`, `IntArray` or `Tensor`); `inputs` and `outputs` describe them. `Tensor.of(values, vararg shape)` (`Tensor.Companion.of` from Java); `tensor.floats()`.
- `inBackground(text): ModelJob`; then `job.await(): List<String>`.
- `abilities`, `can("chat")`, `close()`.
- One open model answers from several threads at once: open it once and share it. Tested with 40 requests at once, all answered right. From coroutines, ask it inside `withContext(Dispatchers.IO) { }`.
- A model asked after it was closed opens itself again, which costs the opening again.

# Inside a run (the script API)
- `huggingFace(repo, name): String`: `importFromHub` inside a run. From Java, pass both arguments.
- `initMod(name): InteractionModel`: opens a model for this run.
- `log(message)` writes to `AMP/logs.txt` and to onLog, not to stdout. Use `println` for output the user should see.
- Scope blocks decide how long what they open stays open:
  - `ortClosable("name") { }`: closed when the block ends, however it ends.
  - `ortStatic("name") { }`: kept open after the block and the run, until `ortScopes.free("name")`, `ortScopes.freeAll()` or the program ends. Keep the model it returns and use that. Running the block again opens another model; it does not hand back the kept one.
  - `ortLimited("name", max) { }`: keeps at most `max`, closing the oldest when one more is opened.
  - `ortRequired("name") { }`: keeps what it opens only while another open model needs it.
  - `ortAsync("name") { }`: runs on a thread of its own and returns an `OrtJob` at once; `await()` gives the value, `cancel()` stops it. What the block opened is closed when it ends.
  - `ortScopes.print(): List<String>`, `ortScopes.free(name): Int`, `ortScopes.freeAll(): Int`. From Java: `amie.getOrtScopes()`.
- Training an intent model from a CSV with text and label columns. This needs the BERT encoder in `AMP/models/bert/bge` (BAAI/bge-base-en as ONNX, about 420 MB; the amie pilot app's AMP folder has it):
  - `val data = source(File("intents.csv").absolutePath)`
  - `check(checkData(data))`
  - `modelBuilder("home", data)` trains and writes `AMP/models/intents/home`; it holds back about 20% of the rows to score on.
  - `validateMetrics("home")` returns a MetricsReport, whose `accuracy` and `macroF1` are `Double?`.
  - Afterwards `AmieModels.open("home")` opens the model like any other. Building again makes a new version and keeps the old one: `versions(name)`, `rollback(name, version)`.
- Also there: `sessionMod(name)` (a read-only snapshot of a trained model), `fineTune(name, data)`, `group(name)` (several models asked as one), `template(name)` (a saved script called like a function).

# A minimal program that is known to work
```kotlin
package demo

import org.amie.api.AmieModels

fun main() {
    val name = AmieModels.importFromHub("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    AmieModels.open(name).use { m ->
        println(m.predict("I love this"))        // POSITIVE
        println(m.scores("This is terrible"))    // {NEGATIVE=0.9996912, POSITIVE=3.088138E-4}
    }
}
```

# How to work
- Check that Vektor is installed before writing anything (`vektor --version`, `vektor lib repo`). If it isn't, say so; don't work around it.
- Write complete files: settings.gradle.kts, build.gradle.kts and the sources under `src/main/kotlin/demo` or `src/main/java/demo`.
- Run what you write (`gradle run`) and show the real output. Don't invent answers or scores.
- While a program runs, `vektor session list` in another terminal shows what it holds, and `vektor session terminate <pid>#<id>` closes one session.
- The sentiment model above (65 MB) is the quickest to test with.
- Keep the AMP folder default unless asked otherwise.
