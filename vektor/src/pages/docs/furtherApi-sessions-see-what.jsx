import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Further API reading";

/** The sections the side menu lists under the page */
export const sections = [
  ["sessions-see-what-is-open-close-what-you-dont-need", "Sessions: see what is open, close what you don't need"],
  ["packages-jars-with-runtext-and-close", "Packages: jars with run(text) and close()"],
  ["a-library-from-maven-central", "A library from Maven Central"],
  ["remember-something-between-runs-savestate-and-loadstate", "Remember something between runs: saveState and loadState"],
  ["serve-a-model-and-call-it-over-http", "Serve a model and call it over HTTP"],
];

export default function FurtherApiSessionsSeeWhat() {
  return (
    <>
      <Section>
        <h1 id="further-api-reading-2">Further API reading</h1>
      </Section>

      <Section>
        <h2 id="sessions-see-what-is-open-close-what-you-dont-need">Sessions: see what is open, close what you don't need</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`sessions.print()                         // every ONNX Runtime session: name, inputs, outputs, runs, busy or not
packages.print()                         // the open package instances
ortSessions().forEach { log(it) }        // the same as sessions.print(), as a list

sessions.cancel("module:dummy")          // ends that ORT session and what runs on it; the model opens it again on its next text
packages.closeAll()                      // every package instance this or any script opened
sessions.cancelAll()                     // everything, encoders included; open models load them again on their next text`}</Code>
        </CodeBox>
        <p>A build, a fine-tune or texts to label running texts through an encoder stops at a cancel of it, also one that lands between two of its texts; one started after the cancel runs as usual.</p>
        <p>A model has one session at most, so running a script ten times does not pile up ten copies. Packages are the opposite: every <code>initMod("x.jar")</code> is a new instance, so a script that opens one should close it, or start with <code>packages.closeAll()</code>.</p>
        <p><code>sessionMod("name")</code> is a model to ask and nothing more, a snapshot of the head it has now: it can't train or change the model, writes nothing to its log, needs nothing else open and stays on that head through a fine-tune.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m by sessionMod("dummy")            // a delegate: goes when the run ends, or with m.close()
log(m.predict("turn the lights on"))
log(m.scores("turn the lights on").toString())
log("v\${m.version}: \${m.labels}")`}</Code>
        </CodeBox>
        <p>The Sessions tab lists it as a <em>Session model</em>, and over the sessions <strong>Scripts</strong>: what each script running holds and has used. More in <a href="sessionResources.html#ask-without-touching-the-model-sessionmod">Running sessions</a>.</p>
      </Section>

      <Section>
        <h2 id="packages-jars-with-runtext-and-close">Packages: jars with run(text) and close()</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`packages.available().forEach { log("\${it.name} \${it.version ?: ""}") }   // what the server offers
packages.fetch("amie-demo-1.0.0.jar")                                     // into AMP/pluginDir; null if not there

val echo = runCatching { initMod("amie-demo-1.0.0.jar") }      // a new instance in its own class loader
    .onFailure { error("package not opened: \${it.message}") }   // not found anywhere, or no class with run(String)/close()
    .getOrNull()
if (echo != null) {
    try {
        echo.run("hello there").forEach { log(it) }   // echo.answer("...") is the first answer
        log(echo.getStatus().toString())             // id, jar, class, source, url, page, runs
    } finally {
        echo.close()
    }
}`}</Code>
        </CodeBox>
        <p>A jar that only has a static entry point (<code>run()</code> or <code>main</code>) is a <em>plugin</em>, run once with <code>importPlugin</code>; nothing is opened, nothing to close:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`importPlugin("tools.jar")                    // never throws: what its run() returned, or the failure, is one console line`}</Code>
        </CodeBox>
        <p>Building a package of your own: <a href="gettingStarted-groups.html#writing-own-extension">Building a package</a>.</p>
      </Section>

      <Section>
        <h2 id="a-library-from-maven-central">A library from Maven Central</h2>
        <p>Declare it at the top (the line is read before the script compiles), then import as usual. The Models page's <strong>Add → From Maven Central…</strong> does the same with a search box.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`implementation("com.google.code.gson:gson:2.11.0")
import com.google.gson.GsonBuilder

val gson = GsonBuilder().setPrettyPrinting().create()
val m = initMod("dummy")
val answer = mapOf("text" to "turn the lights on", "scores" to m.scores("turn the lights on"))
log(gson.toJson(answer))`}</Code>
        </CodeBox>
        <p>The env keeps what was ever imported (<code>internalEnv()</code> prints it), so the second run downloads nothing. A <code>dependency("…")</code> is another name for <code>implementation</code>; <code>environment(SettingsEnv("name", "profile"))</code> selects another env.</p>
      </Section>

      <Section>
        <h2 id="remember-something-between-runs-savestate-and-loadstate">Remember something between runs: saveState and loadState</h2>
        <p>The sandbox has no variables that outlive a run. <code>saveState</code> keeps a JSON text under a name <strong>on the Vektor backend, per signed-in user</strong>, so it follows you to another machine and survives a fresh <code>AMP/</code>; think "the labels I settled on", "the last csv I used", "my serving port". A local file does the same thing without signing in.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`// On the backend (signed in): one JSON document per name
saveState("intents-config", """{"model": "intents", "threshold": 0.6}""")
listStates().forEach { log(it) }                       // devices, intents-config, …
val config = loadState("intents-config")               // the text, or null when there is none (or not signed in)
log(config ?: "nothing saved yet")

// Locally: a file of your own
val file = java.io.File(System.getProperty("user.home"), "intents-config.json")
file.writeText("""{"threshold": 0.6}""")
log(file.readText())`}</Code>
        </CodeBox>
        <p>A failure (a guest, an unreachable backend, a bad name) is one Error line and <code>loadState</code> returns null, so a script can fall back:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val threshold = loadState("intents-config")?.substringAfter("\\"threshold\\": ")?.substringBefore("}")?.toFloatOrNull() ?: 0.5f`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="serve-a-model-and-call-it-over-http">Serve a model and call it over HTTP</h2>
        <p>A served model answers <code>POST {'{'}"text": "…"{'}'}</code> (or a plain-text body) and <code>GET ?text=…</code> at its predict URL with <code>{'{'}"model": "intents", "predictions": [{'{'}"label": "lights", "score": 0.97{'}'}, …]{'}'}</code>. The Models page's <strong>Listen</strong> does it with a switch; a script does it with <code>serve</code>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val url = serve("dummy", port = 8765)               // http://127.0.0.1:8765/models/dummy/predict; null if it could not start
    ?: throw IllegalStateException("serve did not start; the console says why: port taken, path served already, model can't load")
log("serving at $url")
log(servingUrl("dummy") ?: "not serving")            // the same URL while it listens

// Call it from the script, with the errors handled
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse

val http = HttpClient.newHttpClient()
fun ask(text: String): String {
    val request = HttpRequest.newBuilder(URI.create(url))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString("""{"text": "$text"}"""))
        .build()
    return try {
        val response = http.send(request, HttpResponse.BodyHandlers.ofString())
        when (response.statusCode()) {
            200 -> response.body()
            400 -> "no text in the request: \${response.body()}"          // {"error": "send text as {\\"text\\": ...}"}
            405 -> "method not allowed: \${response.body()}"               // the methods list excludes it
            500 -> "the model failed: \${response.body()}"                 // inference threw; also counted as an error on the page
            else -> "unexpected \${response.statusCode()}: \${response.body()}"
        }
    } catch (e: java.net.ConnectException) {
        "nothing listens at $url (\${e.message})"
    } catch (e: Exception) {
        "request failed: \${e.message}"
    }
}

log(ask("turn the lights on"))
log(ask(""))                                        // 400
stopServing("dummy")                                // and it stays off on the next start`}</Code>
        </CodeBox>
        <p>Every request is appended to <code>AMP/models/intents/{'<'}name{'>'}/incoming.jsonl</code> and counted on the Models page. Host, port, path, methods and a min score passed to <code>serve</code> are saved to <code>serving.json</code>, so the page shows them; <code>serve("dummy")</code> with no arguments reuses whatever the page saved. The HTTP side is described in <a href="servingModels.html">Serving a model</a>.</p>
        <p>A client that sees a wrong answer can correct the model over the same port and have it retrained while it keeps answering, with the new head swapped in when it is ready:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val base = url.removeSuffix("/predict")
fun send(method: String, route: String, body: String? = null): String {
    val request = HttpRequest.newBuilder(URI.create("$base/$route")).header("Content-Type", "application/json")
        .method(method, body?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()).build()
    return http.send(request, HttpResponse.BodyHandlers.ofString()).body()
}
log(send("POST", "teach", """{"text": "lamp please", "label": "lights"}"""))   // {"model": …, "label": "lights", "labeled": 1}
log(send("DELETE", "teach", """{"text": "lamp please"}"""))                     // {"removed": true, …}
log(send("POST", "teach", """{"text": "lamp please", "label": "lights"}"""))
log(send("POST", "retrain?wait=true"))                                          // {"status": "done", "from": 1, "to": 2, "detail": "fine-tune v1 → v2 · …"}
log(ask("lamp please"))                                                         // answered by v2: "version": 2`}</Code>
        </CodeBox>
        <p><code>retrain</code> without <code>wait</code> answers <code>202</code> at once; <code>GET …/retrain</code> says <code>running</code>, <code>done</code> or <code>failed</code>. The rows go to the model's queue, <code>AMP/{'<'}name{'>'}-to-label.csv</code>, the same one <strong>Teach</strong> on the page fills, and the retrain is a fine-tune on it: <a href="servingModels.html#teaching-a-model-while-it-listens">Teaching a model while it listens</a>.</p>
      </Section>
    </>
  );
}
