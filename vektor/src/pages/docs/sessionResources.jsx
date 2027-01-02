import { Code, CodeBox, Entry, Label, Section } from "../../components/index.js";

export const title = "Running sessions";

/** The sections the side menu lists under the page */
export const sections = [
  ["the-five-kinds", "The five kinds"],
  ["open-one-and-ask-it-something", "Open one and ask it something"],
  ["keep-a-session-warm-between-runs", "Keep a session warm between runs"],
  ["scope-functions", "Scope functions"],
  ["ask-without-touching-the-model-sessionmod", "Ask without touching the model: sessionMod"],
  ["read-what-a-session-did", "Read what a session did"],
  ["see-what-a-script-uses", "See what a script uses"],
  ["what-runs-where", "What runs where"],
  ["close-sessions", "Close sessions"],
  ["when-something-is-off", "When something is off"],
];

export default function SessionResources() {
  return (
    <>
      <Section>
        <h1 id="running-sessions">Running sessions</h1>
        <p>A <strong>session</strong> is a model or a package that the app holds open in memory so it can answer questions right away: the ONNX head of an intent model with its encoder, one instance of a package jar in its own class loader, or a bare ONNX Runtime session. A session is opened once, asked as often as you like with <code>inference(text)</code>, and stays open until it is terminated: it survives the end of the script that opened it, the next run of the script, and switching pages. The <strong>Sessions</strong> tab of the Models page lists every open one, with its log and a Terminate button, and so does the <strong>Still open</strong> tab of the sandbox's console, where the console's <code>free</code> and <code>terminate</code> commands do the same by name (<a href="#close-sessions">Close sessions</a>).</p>
        <p>This page is the practical guide: how to open a session, talk to it, keep it warm between runs, give it a scope, read what it did, and close it. The function reference is in <a href="template.html#scripting-api-2">Scripting API</a>.</p>
      </Section>

      <Section>
        <h2 id="the-five-kinds">The five kinds</h2>
        <Entry title={<><strong>Intent model</strong></>}>
          <p><code>initModel("name")</code> in a script, <strong>Open session</strong> on the Models page</p>
          <p><Label>How many:</Label> <strong>One per model.</strong> A second <code>initModel("name")</code> returns the session that is already open</p>
          <p><Label>What <code>run(text)</code> returns:</Label> <code>label:probability</code> lines, best first (<code>lights:0.91</code>, <code>weather:0.06</code>, …); <code>predict(text)</code> is the label alone, <code>scores(text)</code> a label → score map</p>
        </Entry>
        <Entry title={<><strong>Package</strong></>}>
          <p><code>initModel("name.jar")</code></p>
          <p><Label>How many:</Label> <strong>One per call.</strong> Every <code>initModel</code> makes a fresh instance of the jar's class in its own class loader</p>
          <p><Label>What <code>run(text)</code> returns:</Label> What the package's <code>run(text)</code> returned, one line per element; <code>answer(text)</code> the first. No <code>predict</code>/<code>scores</code>: a package has no labels</p>
        </Entry>
        <Entry title={<><strong>Session model</strong></>}>
          <p><code>sessionMod("name")</code> in a script</p>
          <p><Label>How many:</Label> <strong>One per head.</strong> Everything asking for the same head of a model shares one snapshot, which goes when the last lets go</p>
          <p><Label>What <code>run(text)</code> returns:</Label> <code>label:probability</code> lines, from the head it was taken on</p>
        </Entry>
        <Entry title={<><strong>ONNX session</strong></>}>
          <p><code>importModelOnnx(File("file.onnx"))</code></p>
          <p><Label>How many:</Label> One per call</p>
          <p><Label>What <code>run(text)</code> returns:</Label> The raw model's output; no log is kept</p>
        </Entry>
        <Entry title={<><strong>Model group</strong></>}>
          <p><code>group("name")</code> in a script, <strong>Open swarm</strong> on the Models page</p>
          <p><Label>How many:</Label> <strong>One per group.</strong> A swarm over one session per model of the group (each the model's own session, reused if open); closing the swarm closes the sessions it opened</p>
          <p><Label>What <code>run(text)</code> returns:</Label> The labels merged over the models, each with its best score; <code>vote(text)</code> the label most models give, <code>each(text)</code> every model's own label, <code>ask(text)</code> every raw answer. Logged to <code>AMP/env/{'<'}env{'>'}/{'<'}group{'>'}.sessions.log</code>; a group with a model that keeps no texts logs only each text's length, there and in its models' logs</p>
        </Entry>
        <p>The bundled NER model, <code>initModel()</code> with no name, is not a listed session: it is an ordinary object your script owns, so close it yourself when you are done, or open it in a <a href="#scope-functions">scope function</a>.</p>
        <p>A template running in the background is listed with them as a <em>background template</em>, though it answers nothing and has no log: it is there so that it can be seen and terminated. See <a href="gettingStarted-templates-and-the.html">Templates in the background</a>.</p>
      </Section>

      <Section>
        <h2 id="open-one-and-ask-it-something">Open one and ask it something</h2>
        <p>Every fresh <code>AMP/</code> folder has the <strong>dummy</strong> model (labels <code>greeting</code>, <code>lights</code>, <code>weather</code>), so this script works before anything was trained:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel("dummy")
log(m.predict("turn the lights on"))
log(m.inference("turn the lights on").first())
m.inference("hello there").forEach { log(it) }
val scores = m.scores("hello there")
log(m.getStatus().toString())`}</Code>
        </CodeBox>
        <p><code>initModel</code> opens the session, or returns the open one. The answers are <code>lights</code>, then <code>lights:0.61</code>, and <code>scores</code> is <code>{'{'}greeting=0.65, weather=0.48, lights=0.36{'}'}</code>. <code>getStatus()</code> is the module's manifest: encoder, dims, labels.</p>
        <p><code>predict</code> is the label alone, <code>scores</code> every label with its score, <code>inference</code> the raw lines; all three are described in <a href="libraryModels.html#asking-a-model">Reading a prediction</a>.</p>
        <p>Press <strong>Run</strong>. The console shows <code>initModel: 'dummy' session ready (…)</code>, then your lines; the strip over it says <code>Finished in 2s</code>. Open <strong>Models</strong> (second sidebar icon) and the <strong>Sessions</strong> tab: <code>dummy #1</code>, <em>intent model</em>, <code>2 runs</code>, open for a few seconds. The session is still there: the script ended, the session did not.</p>
        <p>Run the script again. This time the console says <code>initModel: 'dummy' is already open as session #1, that one is used</code>, the run count goes up and no new session appears. A model has one session at most, on purpose: a script run ten times does not pile up ten copies of the model in memory.</p>
        <p>A package behaves differently, because packages are bottles with their own state:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val echo = initModel("echo-1.0.0.jar")
echo.run("hello").forEach { log(it) }
log(echo.getStatus().toString())
echo.close()`}</Code>
        </CodeBox>
        <p>Every <code>initModel</code> of the demo package is a new instance. <code>getStatus()</code> gives its id, jar, class, source, url, page and runs, and <code>close()</code> releases the instance and its class loader.</p>
        <p>Without the <code>close()</code>, every run of the script leaves one more <code>echo-1.0.0.jar #n</code> open under Sessions. That is fine while you experiment (terminate them on the page, or <code>packages.closeAll()</code> at the top of the script), but a script you run often should close the packages it opens.</p>
        <p>Where the jar comes from: the active environment, then <code>AMP/pluginDir</code>, then a path, then the GitHub repositories of <code>AMP/github.json</code>; a download is stored in <code>AMP/pluginDir</code> so the next open is local. <code>packages.available()</code> lists what those repositories offer.</p>
      </Section>

      <Section>
        <h2 id="keep-a-session-warm-between-runs">Keep a session warm between runs</h2>
        <p>Loading a model takes a moment (the encoder is a BERT model); asking it takes milliseconds. Because an intent model's session outlives the script, the pattern for iterating on a script is simply to open the model at the top and <strong>not</strong> close it:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m = initModel("intents")
listOf("turn the lights on", "what's the weather", "hi").forEach { text ->
    log("$text -> \${m.predict(text)}")
}`}</Code>
        </CodeBox>
        <p>The first run loads the model; every later run has it at once. <code>predict</code> gives the label, and <code>m.inference(text)</code> a <code>label:score</code> line for each.</p>
        <p>Edit the texts, press Run, read the console, repeat. The session keeps counting runs across your edits. Close it when you are done (<code>m.close()</code>, or Terminate on the page) and the next <code>initModel("intents")</code> loads it again.</p>
        <p>For a package, keep the session across runs by not closing it and reusing the <strong>same</strong> session on the next run:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val echo = packages.open.firstOrNull { it.jarName == "echo-1.0.0.jar" && !it.closed }
    ?: initModel("echo-1.0.0.jar")`}</Code>
        </CodeBox>
        <p>(<code>packages.open</code> is the list of open package sessions, oldest first.)</p>
      </Section>

      <Section>
        <h2 id="scope-functions">Scope functions</h2>
        <p>A script can say how long what it opens should live, instead of closing each session by hand. The four block functions take a name and a block, run the block and return its value, so <code>val label by ortClosable {'{'} ... {'}'}</code> has it. A bare <code>initModel</code> outside any block behaves exactly as the rest of this page says, so scripts without them don't change.</p>
        <Entry name={<><code>val label by ortClosable(name) {'{'} {'}'}</code></>}>
          <p>What the block opens is for that block alone. It is closed when the block ends, by a return or an exception, the last opened first. A handle kept past the block fails with <code>is closed</code>, which is what one-time use means</p>
          <p><Label>A session that was already open:</Label> Used and left open, with a console line saying so: the block frees only what it opened itself</p>
        </Entry>
        <Entry name={<><code>val model by ortStatic(name) {'{'} {'}'}</code></>}>
          <p>What the block opens stays open across runs until it is terminated or freed. Running the block again finds the same model session</p>
          <p><Label>A session that was already open:</Label> Adopted: the scope keeps it from now on. If a closable around the block held it, static wins and the closable no longer closes it</p>
        </Entry>
        <Entry name={<><code>val model by ortRequired(name) {'{'} {'}'}</code></>}>
          <p>Kept like <code>ortStatic</code> while anything else is in session: a model, package, group, template or background job that no required scope holds. Once nothing else is open it is freed, within a couple of seconds, and the block opens it again when next run. For what other models need beside them</p>
          <p><Label>A session that was already open:</Label> Adopted, and freed with the rest</p>
        </Entry>
        <Entry name={<><code>val model by ortLimited(name, max) {'{'} {'}'}</code></>}>
          <p>Kept like <code>ortStatic</code>, at most <code>max</code> sessions under the name: when one more is opened the oldest is closed first</p>
          <p><Label>A session that was already open:</Label> Adopted, and one of the <code>max</code></p>
        </Entry>
        <Entry name={<><code>val model by ortBounded(name, "4 GB") {'{'} {'}'}</code></>}>
          <p>Kept like <code>ortStatic</code> while all under the name take that much memory at most, <code>"4 GB"</code> or <code>"512 MB"</code>: over it, the one asked for longest ago is closed. Counted is what each took when it was loaded, its weights at least, a shared encoder once; a package counts nothing. What the running block opened is kept, even when it alone is more, and the console says so</p>
          <p><Label>A session that was already open:</Label> Adopted, and counted</p>
        </Entry>
        <Entry name="ortScopes.print()">
          <p>Lists what each static, required, limited and bounded scope holds, a limited or bounded one with how full it is, and returns those lines</p>
          <p><Label>A session that was already open:</Label> Listed once it is adopted; a session no scope holds isn't listed</p>
        </Entry>
        <Entry name={<>ortScopes.free("name")</>}>
          <p>Closes what that scope holds, the last opened first, and returns how many were closed</p>
          <p><Label>A session that was already open:</Label> Closed if the scope adopted it</p>
        </Entry>
        <Entry name="ortScopes.freeAll()">
          <p>Closes what every static, required and limited scope holds, and returns how many were closed</p>
          <p><Label>A session that was already open:</Label> Closed if a scope adopted it; a session no scope holds stays open</p>
        </Entry>
        <p>A template called in an <code>ortClosable</code> block belongs to that block, however deep the call is. It runs inside the block, so what it opens is the block's too, and when the block ends the template ends with it: first its input closes so it can finish, then, if it still goes on after its grace time, it is cancelled. Only then does the block close what was opened. A <code>template(...)</code> called inside that template belongs to the same block, and so does a <code>coroutineTemplate</code>. An <code>ortStatic</code> block inside keeps what it opens, as the innermost block decides. A delegate used again in a later block starts a new run.</p>
        <p>The names are optional for the first two: <code>ortClosable</code> and <code>ortStatic</code> go by <code>closable</code> and <code>static</code>. A function that is one scope is written <code>fun name(…) = ortClosable {'{'} … {'}'}</code>, so each call lives as its scope says. A function with a body of its own takes the model with <code>val model by ortStatic(…) {'{'} … {'}'}</code> and goes on from there, with its own <code>if</code> and <code>return</code>; a model a script only asks needs no block, <code>val m by sessionMod("name")</code> opens it. The starter <strong>Scope functions: ortClosable and ortStatic</strong> in the sandbox's Templates pane runs the same scopes:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m by sessionMod("dummy")
log(m.predict("turn the lights on"))

fun labelOnce(text: String) = ortClosable("one time") { initModel("dummy").predict(text) }
log(labelOnce("turn the lights on"))

fun search(text: String) = ortStatic("search") { initModel("dummy").predict(text) }
log(search("what's the weather"))

fun rooms(texts: List<String>): List<String> {
    val model by ortStatic("search") { initModel("dummy") }
    if (texts.isEmpty()) return emptyList()
    return texts.filter { model.predict(it) == "lights" }
}
log(rooms(listOf("turn the lights on", "good morning")))

ortScopes.print().forEach { log(it) }
log("freed \${ortScopes.free("search")} session(s)")

fun recent(text: String) = ortRequired("recent") { initModel("dummy").predict(text) }

fun echo(text: String) = ortLimited("pool", 2) { initModel("echo-1.0.jar").run(text) }

log("freed \${ortScopes.freeAll()} more")`}</Code>
        </CodeBox>
        <ul>
          <li><code>sessionMod</code>: a model to ask, a delegate with no block</li>
          <li><code>ortClosable</code>: what a call opens is closed when the call ends, however it ends</li>
          <li><code>ortStatic</code>: kept across runs under its name, until <code>ortScopes</code> frees it or it is terminated</li>
          <li><code>rooms</code>: a body of its own, so it takes the kept model with <code>val model by</code>. An <code>ortClosable</code> there would have closed the model at that line</li>
          <li><code>ortRequired</code>: kept while an open model needs it, such as a group over it, and freed by itself once none does</li>
          <li><code>ortLimited</code>: at most two under the name; the oldest is closed when a third is opened</li>
          <li><code>ortScopes.freeAll()</code> closes what every scope keeps, so this script leaves nothing open</li>
        </ul>
      </Section>

      <Section>
        <h2 id="ask-without-touching-the-model-sessionmod">Ask without touching the model: sessionMod</h2>
        <p><code>initModel("name")</code> gives you the model's session, which is the model as it is: it moves to every new head and logs what it is asked. <code>sessionMod("name")</code> gives you a <strong>snapshot</strong>: the head and the labels the model has now, read together and kept in memory. It is a model to ask and nothing more, and works on its own, with nothing else open:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val m by sessionMod("dummy")
log(m.predict("turn the lights on"))
log(m.scores("turn the lights on").toString())
log("v\${m.version}, \${m.labels}")

val same = sessionMod("dummy")`}</Code>
        </CodeBox>
        <p><code>val m by sessionMod("dummy")</code> is a delegate: it goes when the run ends, or with <code>m.close()</code>. <code>val same = sessionMod("dummy")</code> holds the same snapshot as an object.</p>
        <ul>
          <li><strong>It can't change the model.</strong> It has <code>predict</code>, <code>scores</code>, <code>predictions</code>, <code>run</code>, <code>answer</code>, <code>inference</code> and <code>getStatus</code>, then <code>name</code>, <code>version</code>, <code>labels</code> and <code>close</code>. It isn't an <code>InteractionModel</code>, so <code>m.fineTune(...)</code> doesn't compile and nothing that takes a model takes it.</li>
          <li><strong>It stays on its head.</strong> A fine-tune, a build under the same name, a rollback, a rename or a destroy of the model doesn't reach it: it answers as it did, where a session moves to the new head. Take it again for the new head.</li>
          <li><strong>It leaves no trace on the model.</strong> What it is asked goes in no <code>sessions.log</code> and no run count of the model, and the model's session isn't opened. Its own runs are on its row on the Sessions tab.</li>
          <li><strong>It is cheap to share.</strong> Everything that asks for the same head shares one snapshot, on the model's shared encoder, so a snapshot costs its head and no more.</li>
          <li><strong>It goes by itself.</strong> The block form when the block ends, the others when the run ends or with <code>.close()</code>, the last to let go closing the snapshot. <strong>Terminate</strong> ends it for all who hold it. Neither touches the model.</li>
        </ul>
        <p>A jar has no head, so <code>sessionMod("x.jar")</code> is refused. Use <code>initModel</code> for a session to keep warm between runs, with its log, and <code>sessionMod</code> for a script that must answer the same through a retrain or has no business in the model's log. The starters <strong>A model to ask, nothing more</strong> and <strong>sessionMod as a block</strong> are ready to run.</p>
        <p><code>sessionMod</code> was called <code>sharedModel</code> before. A saved script that still says <code>sharedModel</code> runs as it did, in all three forms, with one console line naming the new name; the editor no longer offers the old one.</p>
      </Section>

      <Section>
        <h2 id="read-what-a-session-did">Read what a session did</h2>
        <p>Every intent-model and package session keeps a log of what it was asked and answered:</p>
        <Entry name="open">
          <p>the session was opened (or reused: <em>a model has one session</em>)</p>
        </Entry>
        <Entry name="swap">
          <p>a new head of the model took the place of the one the session answered with, which was closed once its answers were done</p>
        </Entry>
        <Entry name="run">
          <p>each <code>inference</code> call: the text, the first three answers, how long it took</p>
        </Entry>
        <Entry name="error">
          <p>an <code>inference</code> call threw: the text and the exception</p>
        </Entry>
        <Entry name="close">
          <p>the session was closed, with the number of runs</p>
        </Entry>
        <p>Read it on the Models page, <strong>Log</strong> on the session's row, or in the file next to the owner: <code>AMP/models/intents/{'<'}name{'>'}/sessions.log</code> for a model, <code>AMP/pluginDir/{'<'}jar{'>'}.sessions.log</code> for a package. A package, a text model and an imported model can be asked anything, so their logs hold only the length of each text and answer: <code>VEKTOR_LOG_TEXTS=on</code> in the environment logs the texts too, and <code>off</code> keeps them out of every log, a trained model's as well. The file keeps the history of terminated sessions too; the page keeps the last 300 lines of an open one and <strong>Log</strong> shows the last 60 (with <em>… n earlier lines in sessions.log</em>).</p>
        <CodeBox label="Output">
          <Code>{`2026-10-14T17:40:02.118Z dummy #3 open  opened as session #3
2026-10-14T17:40:05.402Z dummy #3 run   "turn the lights on" -> lights:0.61, weather:0.22, greeting:0.17 (14 ms)
2026-10-14T17:41:10.009Z dummy #3 close closed after 1 runs`}</Code>
        </CodeBox>
        <p>From a script, <code>packages.print()</code> logs one line per open package session (<code>#1 echo-1.0.0.jar (org.example.Echo) · pluginDir · runs 4</code>), and <code>sessions.print()</code> lists every ONNX Runtime session with its inputs, outputs, runs and whether it is busy; an intent model's head shows there as <code>module:{'<'}name{'>'}</code>. The Sessions tab shows the same at a glance: owner and <code>#id</code>, kind, <em>inferring</em> while it answers (a gray mark when idle), runs, open for how long.</p>
      </Section>

      <Section>
        <h2 id="see-what-a-script-uses">See what a script uses</h2>
        <p>Over the sessions, the tab lists <strong>Scripts</strong>: every script running, and each that ended and left something open, with the sessions it opened under it. A script goes by the template it is, word for word; anything else, an edited template too, is <code>main.kts</code>. Run again, it keeps its row and takes over what it left open. The row goes once nothing of it is left.</p>
        <CodeBox label="Output">
          <Code>{`What a script uses
template · running 12s
holds 400.0 MB in 2 sessions · 8 answers · cpu 1.20 s · allocated 84.0 MB`}</Code>
        </CodeBox>
        <Entry title={<><strong>holds</strong></>}>
          <p>What the sessions it opened weigh: heads, jars and encoders, as file sizes, since ONNX Runtime doesn't say what it holds. An encoder counts once however many share it</p>
        </Entry>
        <Entry title={<><strong>answers</strong></>}>
          <p>What those sessions answered</p>
        </Entry>
        <Entry title={<><strong>cpu</strong>, <strong>allocated</strong></>}>
          <p>The CPU time and the bytes allocated on the script's own thread, kept from the end of the run on. Threads the script starts and ONNX Runtime's own aren't in them, and allocated isn't memory held: most of it is garbage soon</p>
        </Entry>
        <p>Each session has a resources line of its own under its row:</p>
        <CodeBox label="Output">
          <Code>{`dummy  #3          intent model · 14 runs · 2m 10s
head 9 KB · encoder 415.6 MB, shared by 3 · 12 ms a run · last used 3s ago`}</Code>
        </CodeBox>
        <Entry title={<><strong>Intent model</strong>, <strong>session model</strong></>}>
          <p><code>head</code>, the model's ONNX head on disk; <code>encoder</code>, the encoder folder it runs on, said once with how many open sessions share it (<code>shared by 3</code>), left out while that encoder isn't loaded; the time a run takes on average; when it was last used</p>
        </Entry>
        <Entry title={<><strong>Package</strong></>}>
          <p><code>jar</code>, the jar on disk; the time a call takes; when it was last used</p>
        </Entry>
        <Entry title={<><strong>ONNX session</strong></>}>
          <p><code>file</code>, the bare ONNX file; the time a run takes inside ONNX Runtime; when it was last used</p>
        </Entry>
        <Entry title={<><strong>Model group</strong></>}>
          <p><code>heads</code>, its members' heads together; their encoder once; the time a run of the swarm takes; when it was last used</p>
        </Entry>
        <Entry title={<><strong>Background template</strong></>}>
          <p>What its run meter reads right now, the figures the console prints when it ends: <code>memory 1.20 GB, peak 1.40 GB · heap 340.0 MB of 4.00 GB · cpu 2.10 s · ort 12 runs in 640 ms</code> (of the whole process)</p>
        </Entry>
        <p>A session that hasn't run yet has no time and no last use. Over the rows, one line sums the tab up:</p>
        <CodeBox label="Output">
          <Code>{`Process 1.85 GB, of which encoders 415.6 MB · heap 340.0 MB of 4.00 GB · 20 sessions weigh 436.0 MB`}</Code>
        </CodeBox>
        <p>What the process holds of the machine's memory (from the same reading as the status strip at the foot of the window), how much of that is the encoders loaded outside the heap, the heap against its <code>-Xmx</code> limit, and what the open sessions weigh together: each one's own file and every encoder once. File sizes are read as the page polls; they are one look at the file each, the same look that tells whether it changed.</p>
        <p>The starter <strong>What a script uses</strong> asks a model for 30 seconds, so there is time to open the tab and watch it.</p>
      </Section>

      <Section>
        <h2 id="what-runs-where">What runs where</h2>
        <ul>
          <li><code>inference</code> <strong>blocks</strong> the script until the answer is back. The model work itself runs on the app's ONNX threads, never on the UI thread, so the window stays responsive while a script waits.</li>
          <li>One text at a time goes through a model's encoder. Two scripts asking the same model take turns; the Sessions tab shows <em>inferring</em> while a call is in flight.</li>
          <li>Only one script runs at a time. Pressing <strong>Run</strong> during a run logs <code>Script is already running</code>; the sessions a running script opened stay open after it ends, whether it finished or failed.</li>
          <li>A script cannot be stopped from the window. Terminating the session it is using makes its next <code>inference</code> throw <code>Model {'<'}name{'>'} (#id) is closed</code>, which ends the script with <code>Failed after …</code>.</li>
          <li><strong>Serving</strong> (Listen on the Models page) and <strong>Validate</strong> do not use your session: Listen loads its own instance of the model and closes it on Stop; a validation opens a session for its run, logs every row to it, and closes it at the end. Terminating a session never stops a listener.</li>
          <li>A <strong>new head</strong> of the model (a fine-tune, a build under the same name, a rollback, a client's <code>/retrain</code>) doesn't close your session: the new head is opened beside the one answering, put in its place once the answers in flight are done, and the old one is closed after. The session keeps its id, its run count and its log, which gets a <code>swap</code> line (<code>head v1 → v2 (fine-tune) swapped in; the head before was closed once its answers were done</code>); a script holding it just gets the new head's answers from then on, and a swarm over it too. A listener swaps the same way, on the same port. Only a model that stops keeping texts closes its session instead. A <code>sessionMod</code> doesn't move: it stays on the head it was taken on.</li>
          <li>A model's encoder (the BERT part, hundreds of MB) is loaded once and shared by every session, listener, build and validation on the same encoder folder; it is closed when the last of them closes. Cancelling an ONNX Runtime session (<code>sessions.cancel</code>, <code>sessions.cancelAll()</code>, <strong>Terminate all</strong>) ends what was running on it and frees it, but doesn't break the models using it: a model session or a listener whose head or encoder was cancelled opens it again on its next text, so only the call that was running when the cancel came fails.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="close-sessions">Close sessions</h2>
        <Entry name="m.close()">
          <p>this session; a second call does nothing</p>
        </Entry>
        <Entry title={<>The end of an <code>ortClosable</code> block</>}>
          <p>what that block opened itself, the last opened first, after the templates it started have ended (<a href="#scope-functions">Scope functions</a>)</p>
        </Entry>
        <Entry name={<><code>ortScopes.free("name")</code>, <code>ortScopes.freeAll()</code></>}>
          <p>what that static, required, limited or bounded scope holds, what every one of them holds</p>
        </Entry>
        <Entry title={<>An <code>ortRequired</code> scope with nothing else in session</>}>
          <p>what it holds, once no other session is open</p>
        </Entry>
        <Entry title={<>One more than <code>max</code> opened in an <code>ortLimited</code> scope</>}>
          <p>the oldest it holds</p>
        </Entry>
        <Entry title={<>More memory than its amount in an <code>ortBounded</code> scope</>}>
          <p>those asked for longest ago, until the rest fits</p>
        </Entry>
        <Entry name="packages.closeAll()">
          <p>every open package session (each package's <code>close()</code> is called, its class loader dropped)</p>
        </Entry>
        <Entry name={<><code>sessions.cancel("module:intents")</code>, <code>sessions.cancel("3")</code></>}>
          <p>ONNX Runtime sessions by name or id; in-flight runs are terminated first. The model it belonged to stays open and opens it again on its next text</p>
        </Entry>
        <Entry name="sessions.cancelAll()">
          <p>every ONNX Runtime session, including the heads of open models and the shared encoder; open models and listeners open what they need again on their next text</p>
        </Entry>
        <Entry name={<><code>m.close()</code> on a <code>sessionMod</code>, the end of its block or of the run</>}>
          <p>this hold of the snapshot; the last to let go closes it</p>
        </Entry>
        <Entry title={<><strong>Terminate</strong> on the Sessions tab (also on a model's or package's own panel), or in the sandbox's <strong>Still open</strong> tab</>}>
          <p>that session; on a session model the snapshot, for all who hold it</p>
        </Entry>
        <Entry title={<><strong>Free</strong> on a session's row (Sessions tab and Still open tab), for one a kept scope holds</>}>
          <p>what that scope holds, as <code>ortScopes.free("name")</code> does</p>
        </Entry>
        <Entry title={<><strong>Terminate all</strong> on the Sessions tab, <strong>Free all</strong> in the Still open tab</>}>
          <p>everything open: swarms, model sessions, session models, package sessions, ONNX sessions, and every template running in the background</p>
        </Entry>
        <Entry name={<><code>free name</code>, <code>free all</code>, <code>terminate #3</code>, <code>terminate name</code>, <code>terminate all</code> typed into the sandbox's console</>}>
          <p>the same as the buttons, without a script; <code>sessions</code> lists what is open first (<a href="template.html">The command line</a>)</p>
        </Entry>
        <Entry name={<><code>job.cancel()</code>, <code>templateRuns.cancelAll()</code>, <strong>Stop</strong> in the Templates pane</>}>
          <p>a template running in the background, or all of them</p>
        </Entry>
        <p>After a close, the session's row disappears, its log file keeps the history, and any further <code>inference</code> on the closed object throws. Sessions do not survive a restart of the app: it starts with none open.</p>
      </Section>

      <Section>
        <h2 id="when-something-is-off">When something is off</h2>
        <Entry name="this sessionMod of dummy was closed">
          <p>It was asked after its <code>close()</code> or past the block it was for. Take it again</p>
        </Entry>
        <Entry name="the snapshot of dummy v1 was terminated">
          <p><strong>Terminate</strong> ended it for all who held it. Take it again for the head the model has now</p>
        </Entry>
        <Entry name="initModel: 'x' is already open as session #3, that one is used">
          <p>Normal: a model has one session; you got the open one</p>
        </Entry>
        <Entry name="Error: Model x (#3) is closed">
          <p>The session was terminated (<strong>Terminate</strong> or <strong>Terminate all</strong> on the page, <code>close()</code>), or the <code>ortClosable</code> block it was opened in has ended; call <code>initModel("x")</code> again</p>
        </Entry>
        <Entry name="ortClosable 'closable': model x #3 was open already, so it is used and left open">
          <p>Normal: a closable frees only what it opened itself</p>
        </Entry>
        <Entry name="initModel: 'x' head was cancelled, opened again as #12">
          <p>A cancel (<code>sessions.cancel</code>, <code>cancelAll()</code>, Terminate all) ended the model's head; it was opened again for this text</p>
        </Entry>
        <Entry name="encoder: bge was cancelled, opened again as #14">
          <p>The same for the shared encoder: it opens its ONNX Runtime session again on the next text, for every model holding it</p>
        </Entry>
        <Entry name="Module 'x' not found in …/AMP/models/intents">
          <p>No model of that name was built; see the Models tab or <code>AMP/models/intents/</code></p>
        </Entry>
        <Entry name="Module 'x' can't run: head: model.onnx missing in x/; labels: 1 for 2 outputs: a">
          <p>The model lacks something it needs, so nothing of it was opened; the message names all of it. <code>initModel</code>, <strong>Open session</strong> and Listen refuse when the encoder folder, its <code>model.onnx</code>, <code>tokenizer.json</code> or <code>config.json</code> is missing, when the encoder's hidden size isn't what the head expects, when the head file is missing, or when there isn't one label per output. A <code>config.json</code> with no <code>hidden_size</code> doesn't count, since a DistilBERT config says <code>dim</code>. The model's <strong>Requirements</strong> tab shows the same lines</p>
        </Entry>
        <Entry name="Package 'x.jar' can't run: key.properties: still its template, fill it in; $API_KEY: not set and required. Its config folder is …">
          <p>The package lacks something its metadata says it needs, so no instance of it was made; the message names all of it and the folder. <code>initModel</code> and <strong>Test run</strong> refuse when a required config file is missing, when a required one still equals its template (written there on that first open, for you to fill in) or when a required environment variable is not set. Fill it in with <code>vektor package setup x.jar</code>, or <code>vektor package config x.jar key=value</code>, and open it again. A package that declares nothing runs as before, and its panel's <strong>REQUIREMENTS</strong> shows the same verdict</p>
        </Entry>
        <Entry name="Package x.jar not found: not in the env, AMP/pluginDir, as a path, or in the GitHub repositories of AMP/github.json">
          <p>The jar is nowhere local and no repository of <code>AMP/github.json</code> has it; check <code>packages.available()</code> and the token for a private repository</p>
        </Entry>
        <Entry name="x.jar has no package class: a public class with run(String): List and close(), and a no-arg constructor">
          <p>The jar does not follow the package contract, see <a href="gettingStarted-groups.html#jar-extensions">Packages</a></p>
        </Entry>
        <Entry name="Script is already running">
          <p>Wait for <code>Finished</code> or <code>Failed</code>; sessions are unaffected</p>
        </Entry>
        <Entry title={<>Many <code>name.jar #n</code> rows under Sessions</>}>
          <p>Package sessions are one per <code>initModel</code> call; close them in the script or press Terminate all</p>
        </Entry>
      </Section>
    </>
  );
}
