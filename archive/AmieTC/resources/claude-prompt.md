You are helping me write a Kotlin or Java program that uses amie as a library. Here is everything you need to know about it. Follow it exactly; where it says something was tested, trust it over what you might guess.

# What amie is
amie runs machine-learning models (ONNX, ExecuTorch, CoreML, TorchScript, text generation) on the local machine. The library IS the installed amie interpreter: a program compiles and runs against the jars of the `amie` command on this machine. There is no Maven or Gradle artifact to add, and copying the jars elsewhere is refused at runtime with an IllegalStateException.
- amie must be installed first. On macOS and Linux: `amie/install.sh` from an AmieCli checkout. On Windows: install a JDK 25 (`winget install EclipseAdoptium.Temurin.25.JDK`), then `.\gradlew.bat :amie:installDist` and put `amie\build\install\amie\bin` on the user's Path.
- `amie lib` prints the folder of the jars; `amie lib classpath` prints every jar joined for `java -cp`.
- Java 25 is required. Gradle 9 is required for a build.gradle.kts (Gradle 8 can't read a Java 25 version string).
- Models live in an AMP folder. By default it is the app's own, the same one the `amie` command uses. The environment variable `AMIE_AMP_DIR=/path/to/AMP` names another, for the program and the `amie` command alike. `AmieModels.useAmp(File(...))` does the same from code, and must be the first amie call. Don't read the AMP folder from program arguments.

# The build (Gradle, Kotlin DSL)
```kotlin
plugins {
    kotlin("jvm") version "2.3.21"
    application
}
repositories { mavenCentral() }
// The installed interpreter's jars: `amie lib` prints their folder (amie.bat on Windows, run through cmd)
val amie = if (System.getProperty("os.name").startsWith("Windows")) listOf("cmd", "/c", "amie") else listOf("amie")
val amieLib = providers.exec { commandLine(amie + "lib") }.standardOutput.asText.get().trim()
dependencies { implementation(fileTree(amieLib) { include("*.jar") }) }
kotlin { jvmToolchain(25) }
application {
    mainClass.set("demo.MainKt")
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED")   // ONNX Runtime loads native code
}
```
- Java instead of Kotlin: plugin `java`, `java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }`, mainClass `demo.Main`.
- Never call `commandLine("amie", "lib")` directly: Java can't start Windows' amie.bat by that name.
- Spring Boot (4.2.1, io.spring.dependency-management 1.1.7, `spring-boot-starter-webmvc`): exclude `slf4j-simple-*.jar` from the fileTree, because Spring Boot logs with Logback. Put `--enable-native-access=ALL-UNNAMED` in `tasks.bootRun { jvmArgs(...) }`. In Kotlin, also add `kotlin("plugin.spring")` and `tools.jackson.module:jackson-module-kotlin`.
- Ktor: use version 3.1.0, the version of the Ktor jars amie ships on the same classpath. Netty needs `--sun-misc-unsafe-memory-access=allow` on Java 25.
- Maven: there is no artifact; put every jar of `amie lib` on the classpath, for example through a property set with `-Damie.lib="$(amie lib)"`.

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
- `onLog(lines: Consumer<String>?)`: amie's console lines (a model opened, each answer). In Spring, `AmieModels.onLog(log::debug)` with an slf4j logger.
- `sessions(): List<String>`: this process's open sessions. `terminate(what: String): Int`: `"#3"`, a name, or `"all"`.

# InteractionModel
- `predict(text): String`: the best label.
- `scores(text): Map<String, Float>`: every label and its probability, best first, so `scores.keys.first()` is the answer.
- `predictions(text): List<Prediction>`, `inference(text): List<String>` (`"LABEL:score"` lines).
- `run(text): List<String>`: the raw answer. For a text-generation model, the text is a prompt or a chat as JSON: `{"messages":[{"role":"user","content":"..."}],"temperature":0,"max_tokens":20}`. Use `temperature` 0 when the answer has to be repeatable.
- `run(feeds: Map<String, Any>): Map<String, Tensor>`: tensors by input name (`LongArray`, `FloatArray`, `IntArray` or `Tensor`); `inputs` and `outputs` describe them. `Tensor.of(values, vararg shape)` (`Tensor.Companion.of` from Java); `tensor.floats()`.
- `inBackground(text): ModelJob`; then `job.await(): List<String>`.
- `abilities`, `can("chat")`, `close()`.
- One open model answers from several threads at once: open it once and share it (a Spring `@Service`, a Ktor module). Tested with 40 requests at once, all answered right. In Ktor, ask it inside `withContext(Dispatchers.IO) { }`.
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
- Check that amie is installed before writing anything (`amie --version`, `amie lib`). If it isn't, say so; don't work around it.
- Write complete files: settings.gradle.kts, build.gradle.kts and the sources under `src/main/kotlin/demo` or `src/main/java/demo`.
- Run what you write (`gradle run`, or `gradle bootRun` for Spring) and show the real output. Don't invent answers or scores.
- While a program runs, `amie session list` in another terminal shows what it holds, and `amie session terminate <pid>#<id>` closes one session.
- The sentiment model above (65 MB) is the quickest to test with.
- Keep the AMP folder default unless asked otherwise.
