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
          <Code lang="kotlin">{`sessions.print()
packages.print()
ortSessions().forEach { log(it) }

sessions.cancel("module:dummy")
packages.closeAll()
sessions.cancelAll()`}</Code>
        </CodeBox>
        <ul>
          <li><code>sessions.print()</code>: every ONNX Runtime session, with its name, inputs, outputs, runs, and whether it is busy. <code>ortSessions()</code> gives the same as a list</li>
          <li><code>packages.print()</code>: the open package instances</li>
          <li><code>sessions.cancel("module:dummy")</code>: ends that session and what runs on it. The model opens it again on its next text</li>
          <li><code>packages.closeAll()</code>: closes every package instance this or any script opened</li>
          <li><code>sessions.cancelAll()</code>: ends everything, encoders included. Open models load them again on their next text</li>
        </ul>
        <p>A build, a fine-tune or texts to label running texts through an encoder stops at a cancel of it, also one that lands between two of its texts; one started after the cancel runs as usual.</p>
        <p>A model has one session at most, so running a script ten times does not pile up ten copies. Packages are the opposite: every <code>initMod("x.jar")</code> is a new instance, so a script that opens one should close it, or start with <code>packages.closeAll()</code>.</p>
        <p><code>sessionMod("name")</code> is a model to ask and nothing more, a snapshot of the head it has now: it can't train or change the model, writes nothing to its log, needs nothing else open and stays on that head through a fine-tune.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m by sessionMod("dummy")
log(m.predict("turn the lights on"))
log(m.scores("turn the lights on").toString())
log("v\${m.version}: \${m.labels}")`}</Code>
        </CodeBox>
        <p><code>m</code> goes when the run ends, or with <code>m.close()</code>.</p>
        <p>The Sessions tab lists it as a <em>Session model</em>, and over the sessions <strong>Scripts</strong>: what each script running holds and has used. More in <a href="sessionResources.html#ask-without-touching-the-model-sessionmod">Running sessions</a>.</p>
      </Section>

      <Section>
        <h2 id="packages-jars-with-runtext-and-close">Packages: jars with run(text) and close()</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`packages.available().forEach { log("\${it.name} \${it.version ?: ""}") }
packages.fetch("amie-demo-1.0.0.jar")

val echo = runCatching { initMod("amie-demo-1.0.0.jar") }
    .onFailure { error("package not opened: \${it.message}") }
    .getOrNull()
if (echo != null) {
    try {
        echo.run("hello there").forEach { log(it) }
        log(echo.getStatus().toString())
    } finally {
        echo.close()
    }
}`}</Code>
        </CodeBox>
        <ul>
          <li><code>packages.available()</code>: what the server offers</li>
          <li><code>packages.fetch(...)</code>: downloads a jar into <code>AMP/pluginDir</code>, and gives null when it isn't there</li>
          <li><code>initMod("amie-demo-1.0.0.jar")</code>: a new instance in its own class loader. It fails when the jar isn't found anywhere, or has no class with <code>run(String)</code> and <code>close()</code></li>
          <li><code>echo.run(text)</code>: every answer. <code>echo.answer(text)</code> gives the first</li>
          <li><code>echo.getStatus()</code>: the id, jar, class, source, url, page and runs</li>
        </ul>
        <p>A jar that only has a static entry point (<code>run()</code> or <code>main</code>) is a <em>plugin</em>, run once with <code>importPlugin</code>; nothing is opened, nothing to close:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`importPlugin("tools.jar")`}</Code>
        </CodeBox>
        <p><code>importPlugin</code> never throws: what the jar's <code>run()</code> returned, or the failure, is one console line.</p>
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
          <Code lang="kotlin">{`saveState("intents-config", """{"model": "intents", "threshold": 0.6}""")
listStates().forEach { log(it) }
val config = loadState("intents-config")
log(config ?: "nothing saved yet")

val file = java.io.File(System.getProperty("user.home"), "intents-config.json")
file.writeText("""{"threshold": 0.6}""")
log(file.readText())`}</Code>
        </CodeBox>
        <p>The first four lines use the backend, signed in, with one JSON document per name; <code>loadState</code> gives null when there is none, or when you aren't signed in. The last three use a local file of your own.</p>
        <p>A failure (a guest, an unreachable backend, a bad name) is one Error line and <code>loadState</code> returns null, so a script can fall back:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val threshold = loadState("intents-config")?.substringAfter("\\"threshold\\": ")?.substringBefore("}")?.toFloatOrNull() ?: 0.5f`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h2 id="serve-a-model-and-call-it-over-http">Serve a model and call it over HTTP</h2>
        <p>A served model answers <code>POST {'{'}"text": "…"{'}'}</code> (or a plain-text body) and <code>GET ?text=…</code> at its predict URL with <code>{'{'}"model": "intents", "predictions": [{'{'}"label": "lights", "score": 0.97{'}'}, …]{'}'}</code>. The Models page's <strong>Listen</strong> does it with a switch; a script does it with <code>serve</code>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val url = serve("dummy", port = 8765)
    ?: throw IllegalStateException("serve did not start; the console says why: port taken, path served already, model can't load")
log("serving at $url")
log(servingUrl("dummy") ?: "not serving")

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
            400 -> "no text in the request: \${response.body()}"
            405 -> "method not allowed: \${response.body()}"
            500 -> "the model failed: \${response.body()}"
            else -> "unexpected \${response.statusCode()}: \${response.body()}"
        }
    } catch (e: java.net.ConnectException) {
        "nothing listens at $url (\${e.message})"
    } catch (e: Exception) {
        "request failed: \${e.message}"
    }
}

log(ask("turn the lights on"))
log(ask(""))
stopServing("dummy")`}</Code>
        </CodeBox>
        <ul>
          <li><code>serve</code> gives <code>http://127.0.0.1:8765/models/dummy/predict</code>, or null when it couldn't start. <code>servingUrl</code> gives the same URL while it listens</li>
          <li><code>400</code>: there is no text in the request, as in <code>ask("")</code>. The answer is <code>{'{'}"error": "send text as {'{'}\"text\": ...{'}'}"{'}'}</code></li>
          <li><code>405</code>: the methods list excludes this one</li>
          <li><code>500</code>: the inference threw. It also counts as an error on the page</li>
          <li><code>stopServing</code> stops it, and it stays off on the next start</li>
        </ul>
        <p>Every request is appended to <code>AMP/models/intents/{'<'}name{'>'}/incoming.jsonl</code> and counted on the Models page. Host, port, path, methods and a min score passed to <code>serve</code> are saved to <code>serving.json</code>, so the page shows them; <code>serve("dummy")</code> with no arguments reuses whatever the page saved. The HTTP side is described in <a href="servingModels.html">Serving a model</a>.</p>
        <p>A client that sees a wrong answer can correct the model over the same port and have it retrained while it keeps answering, with the new head swapped in when it is ready:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val base = url.removeSuffix("/predict")
fun send(method: String, route: String, body: String? = null): String {
    val request = HttpRequest.newBuilder(URI.create("$base/$route")).header("Content-Type", "application/json")
        .method(method, body?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()).build()
    return http.send(request, HttpResponse.BodyHandlers.ofString()).body()
}
log(send("POST", "teach", """{"text": "lamp please", "label": "lights"}"""))
log(send("DELETE", "teach", """{"text": "lamp please"}"""))
log(send("POST", "teach", """{"text": "lamp please", "label": "lights"}"""))
log(send("POST", "retrain?wait=true"))
log(ask("lamp please"))`}</Code>
        </CodeBox>
        <ul>
          <li>The first <code>teach</code> answers <code>{'{'}"model": …, "label": "lights", "labeled": 1{'}'}</code></li>
          <li><code>DELETE</code> answers <code>{'{'}"removed": true, …{'}'}</code></li>
          <li><code>retrain?wait=true</code> answers <code>{'{'}"status": "done", "from": 1, "to": 2, "detail": "fine-tune v1 → v2 · …"{'}'}</code></li>
          <li>The last question is answered by v2: <code>"version": 2</code></li>
        </ul>
        <p><code>retrain</code> without <code>wait</code> answers <code>202</code> at once; <code>GET …/retrain</code> says <code>running</code>, <code>done</code> or <code>failed</code>. The rows go to the model's queue, <code>AMP/{'<'}name{'>'}-to-label.csv</code>, the same one <strong>Teach</strong> on the page fills, and the retrain is a fine-tune on it: <a href="servingModels.html#teaching-a-model-while-it-listens">Teaching a model while it listens</a>.</p>
      </Section>
    </>
  );
}
