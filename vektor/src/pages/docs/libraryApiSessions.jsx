import { Code, CodeBox, Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: sessions and errors";
export const description = "Calls of the interpreter's API, as the block of withInterpreter has them; the signatures are Kotlin's.";

/** The sections the side menu lists under the page */
export const sections = [
  ["ref-sessions-scopes-and-resources", "Sessions, scopes and resources"],
  ["ref-errors", "Errors"],
  ["types-api-sessions-and-errors", "The types these calls hand you"],
];

export default function LibraryApiSessions() {
  return (
    <>
      <Section id="libraryApiSessions-top">
        <h1 id="page-api-sessions-and-errors">API: sessions and errors</h1>
        <p>Calls of the interpreter's API, as the block of <code>withInterpreter</code> has them, and as a program imports them by name (<code>import vektor.modelBuilder</code>); the signatures are Kotlin's. The types they hand you follow the calls.</p>
      </Section>

      <Section id="ref-sessions-scopes-and-resources">
        <h2 id="sessions-scopes-and-resources">Sessions, scopes and resources</h2>
        <p className="group-intro">An open model holds memory until it is closed. These blocks decide how long what they open stays open: <code>ortClosable</code> closes it when the block ends, <code>ortStatic</code> keeps it across runs, <code>ortLimited</code> keeps at most a number, <code>ortBounded</code> at most an amount of memory, and <code>ortAsync</code> runs the block in the background. <code>sessions</code> and <code>ortScopes</code> show what is open and close it; <code>quietly</code> leaves out the console line of each answer.</p>
        <Entry id="call-terminate" name="terminate">
          <Signature>terminate(what: String): Int</Signature>
          <p>Closes every session open of a model by its name, or the one of a <code>#id</code>, or all for <code>"all"</code>; how many closed</p>
        </Entry>
        <Entry id="call-sessions" name="sessions">
          <Signature>sessions: OrtSessions</Signature>
          <p>Global ORT sessions: sessions.print(), sessions.cancel("name"), sessions.cancelAll()</p>
        </Entry>
        <Entry id="call-ortsessions" name="ortSessions">
          <Signature>ortSessions(): List{'<'}String{'>'}</Signature>
          <p>Reads every open ORT session: inputs, outputs, runs and whether it is busy</p>
        </Entry>
        <Entry id="call-ortclosable" name="ortClosable">
          <Signature>ortClosable(name: String = "closable", block: () -{'>'} T): T</Signature>
          <p>What the block opens is for that block alone: closed when it ends, however it ends, the last opened first, so a handle kept past it fails as closed. A template started in the block works inside it and ends with it, and what it opened closes too. A session open before the block is used and left open. Returns the block's value</p>
          <p>By delegation too: <code>val label by ortClosable("one") {'{'} initModel("sst2").predict(text) {'}'}</code>. It takes a model, a text, a list, a number, a Boolean, a FloatArray or a LongArray; a value of another type goes by <code>.lazy</code>, below</p>
          <Signature>ortClosable(name: String = "closable"): OrtLater</Signature>
          <p>By delegation, the block run at the first use, once: <code>val label by ortClosable("one").lazy {'{'} initModel("sst2").predict(text) {'}'}</code>. Nothing opens for a value that is never used. See <a href="libraryRuns.html#lazy">Open at the first use</a></p>
        </Entry>
        <Entry id="call-ortstatic" name="ortStatic">
          <Signature>ortStatic(name: String = "static", block: () -{'>'} T): T</Signature>
          <p>What the block opens stays open across runs until it is terminated or freed, and a session open before the block is kept too. Returns the block's value</p>
          <p>By delegation too, open at that line: <code>val model by ortStatic("sentiment") {'{'} initModel("sst2") {'}'}</code>. So do ortRequired, ortLimited and ortBounded</p>
          <Signature>ortStatic(name: String = "static"): OrtLater</Signature>
          <p>By delegation, the block run at the first use, once: <code>val model by ortStatic("sentiment").lazy {'{'} initModel("sst2") {'}'}</code>. Nothing opens for a value that is never used. See <a href="libraryRuns.html#lazy">Open at the first use</a></p>
        </Entry>
        <Entry id="call-ortrequired" name="ortRequired">
          <Signature>ortRequired(name: String = "required", block: () -{'>'} T): T</Signature>
          <p>Kept like ortStatic while an open model outside the required scopes needs what it holds (a group over a model opened in the block, say); other sessions, such as a package, neither keep nor free it. Once no model needs it, it is freed and the block opens it again when next run; a model asked after what it needs is gone fails with an error naming it. Returns the block's value</p>
          <Signature>ortRequired(name: String = "required"): OrtLater</Signature>
          <p>By delegation, the block run at the first use, once: <code>val model by ortRequired("shared").lazy {'{'} initModel("sst2") {'}'}</code>. Nothing opens for a value that is never used. See <a href="libraryRuns.html#lazy">Open at the first use</a></p>
        </Entry>
        <Entry id="call-ortlimited" name="ortLimited">
          <Signature>ortLimited(name: String, max: Int, block: () -{'>'} T): T</Signature>
          <p>Kept like ortStatic, at most max sessions under the name: when one more is opened the oldest is closed first. Returns the block's value</p>
          <Signature>ortLimited(name: String, max: Int): OrtLater</Signature>
          <p>By delegation, the block run at the first use, once: <code>val model by ortLimited("three", 3).lazy {'{'} initModel("sst2") {'}'}</code>. Nothing opens for a value that is never used. See <a href="libraryRuns.html#lazy">Open at the first use</a></p>
        </Entry>
        <Entry id="call-ortbounded" name="ortBounded">
          <Signature>ortBounded(name: String, max: String, block: () -{'>'} T): T</Signature>
          <p>Kept like ortStatic while what the name holds takes <code>max</code> of memory at most, <code>"4 GB"</code> or <code>"512 MB"</code>: over that, the one asked for longest ago is closed. Counted is what each model took when it was loaded, its weights at least, a shared encoder once; the new one is open before the old one closes. One bigger than <code>max</code> is kept alone, and the console says so. Returns the block's value</p>
          <Signature>ortBounded(name: String, max: String): OrtLater</Signature>
          <p>By delegation, the block run at the first use, once: <code>val model by ortBounded("models", "4 GB").lazy {'{'} initModel("sst2") {'}'}</code>. Nothing opens for a value that is never used. See <a href="libraryRuns.html#lazy">Open at the first use</a></p>
        </Entry>
        <Entry id="call-ortasync" name="ortAsync">
          <Signature>ortAsync(name: String = "async", block: () -{'>'} T): OrtJob{'<'}T{'>'}</Signature>
          <p>ortClosable run in the background: the block runs on a thread of its own and the call returns a job at once. What the block opens is closed when it ends, however it ends, and a template started in it ends with it. The job ends with the script, however that ends, and with an ortClosable block around the call: .await() is the block's value and rethrows its failure, .await(millis) waits that long at most (null if it hasn't ended), .done, .state, .cancel()</p>
          <p>By delegation, <code>val label by ortAsync("label") {'{'} ... {'}'}</code>: the block starts at once, and reading <code>label</code> waits for its value</p>
        </Entry>
        <Entry id="call-ortscopes" name="ortScopes">
          <Signature>ortScopes: vektor.ortScopes</Signature>
          <p>What the static, timed and limited blocks keep: ortScopes.print(), ortScopes.free("name") closes what one holds, ortScopes.freeAll() what all of them hold; both return how many were closed</p>
          <p>The blocks above are its functions too. A program without a <code>withInterpreter</code> block imports them from it: <code>import vektor.ortScopes.ortStatic</code>, in Java <code>import static vektor.ortScopes.ortStatic</code></p>
        </Entry>
        <Entry id="call-quietly" name="quietly">
          <Signature>quietly(block: () -{'>'} T): T</Signature>
          <p>Runs the block without the console line each model answer writes, for asking a model thousands of times to measure it; the script's own log lines show as always. Returns the block's value</p>
        </Entry>
      </Section>

      <Section id="ref-errors">
        <h2 id="errors">Errors</h2>
        <p className="group-intro">Keeping a run going when something fails, and finding out why. <code>handleBy({'{'} e -{'>'} … {'}'}) {'{'} … {'}'}</code> returns the handler's value instead of throwing. The other <code>handleBy</code> calls ask the local text model what went wrong and how to fix it, from a message, what was thrown or the last error lines; <code>errorLog</code> lists those lines.</p>
        <Entry id="call-handleby" name="handleBy">
          <Signature>handleBy(handler: (Throwable) -{'>'} T, block: () -{'>'} T): T</Signature>
          <p>Runs the block and returns its value; when it throws, handler's value for what it threw instead, and the run goes on: handleBy({'{'} e -{'>'} log(e.message); "" {'}'}) {'{'} m.predict(text) {'}'}. A stop, a cancel and an Error such as OutOfMemoryError are never handled: they go on as they would</p>
          <Signature>handleBy(message: String): String</Signature>
          <p>What the local text model makes of an error: what is wrong and how to fix it, from the message, main.kts and the env, printed and returned. It only answers; the script stays as it is: handleBy("Unresolved reference: dumy")</p>
          <Signature>handleBy(error: Throwable): String</Signature>
          <p>The same for what was thrown: handleBy({'{'} e -{'>'} handleBy(e) {'}'}) {'{'} m.predict(text) {'}'} asks the local text model about what the block threw</p>
          <Signature>handleBy(lines: List{'<'}String{'>'}): String</Signature>
          <p>The same for error lines, as errorLog() gives them: the last ten go to the model with main.kts and the env; with none it says so and asks nothing</p>
          <Signature>handleBy(): String</Signature>
          <p>The error terminal's last lines handed to the local text model: handleBy() after a command or a run failed, and the console says why</p>
        </Entry>
        <Entry id="call-errorlog" name="errorLog">
          <Signature>errorLog(last: Int = 20): List{'<'}String{'>'}</Signature>
          <p>The error terminal's log: the last error lines the console showed, oldest first: a run's failures, what a command printed on stderr and why it failed, the app's own error lines. Emptied with the console, which a run does when it starts</p>
        </Entry>
      </Section>

      <Section id="types-api-sessions-and-errors">
        <h2 id="the-types-these-calls-hand-you">The types these calls hand you</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-ortsessions">OrtSessions <span className="type-kind">object</span></h3>
        <p><code>sessions</code> in a run: every ONNX Runtime session open in your program. Print them to see what is open and busy, find one by name, and cancel what is running.</p>
        <Field><code>val env: OrtEnvironment</code> The ONNX Runtime environment all sessions share.</Field>
        <Field><code>val all: List{'<'}ManagedSession{'>'}</code> Every ORT session open in this process.</Field>
        <Entry name="open">
          <Signature>fun open(name: String, path: String): ManagedSession</Signature>
          <p>Opens a session for <code>path</code> off the UI thread; <code>name</code> is how it shows up and is cancelled</p>
        </Entry>
        <Entry name="open">
          <Signature>fun open(name: String, path: String, model: ByteArray): ManagedSession</Signature>
          <p>The same from the bytes of a model, whatever <code>path</code>, which only says where they came from, holds by now</p>
        </Entry>
        <Entry name="find">
          <Signature>fun find(name: String): List{'<'}ManagedSession{'>'}</Signature>
          <p>The open sessions of the model named.</p>
        </Entry>
        <Entry name="cancel">
          <Signature>fun cancel(name: String): Int</Signature>
          <p>Cancels and closes sessions by name (or #id); returns how many</p>
        </Entry>
        <Entry name="cancelAll">
          <Signature>fun cancelAll(): Int</Signature>
          <p>Cancels every session's runs in progress; returns how many it cancelled.</p>
        </Entry>
        <Entry name="print">
          <Signature>fun print(): List{'<'}String{'>'}</Signature>
          <p>Prints every open session, with its inputs, outputs, runs and whether it is busy, and returns the lines.</p>
        </Entry>
        <h3 id="type-managedsession">ManagedSession <span className="type-kind">class</span></h3>
        <p>One open ONNX Runtime session: the model file it runs, how often and how fast it has run, and its inputs and outputs. You can cancel its runs or close it.</p>
        <Field><code>val id: Int</code> The session's id.</Field>
        <Field><code>val name: String</code> The model's name.</Field>
        <Field><code>val path: String</code> The model file.</Field>
        <Field><code>val openedAt: Instant</code> When it was opened.</Field>
        <Field><code>val running: Int</code> Runs in progress.</Field>
        <Field><code>val isCancelled: Boolean</code> Whether it was cancelled.</Field>
        <Field><code>val runs: Int</code> How many runs it made.</Field>
        <Field><code>val runTimeMs: Long</code> Time spent inside the native session over every run, in milliseconds</Field>
        <Field><code>val lastRunMs: Long</code> How long its last run took, in ms.</Field>
        <Field><code>val averageRunMs: Double</code> How long its runs take on average, in ms.</Field>
        <Field><code>val inputs: Map{'<'}String, NodeInfo{'>'}</code> Its inputs as ONNX Runtime describes them.</Field>
        <Field><code>val outputs: Map{'<'}String, NodeInfo{'>'}</code> Its outputs as ONNX Runtime describes them.</Field>
        <Field><code>val inputNames: Set{'<'}String{'>'}</code> Its input names.</Field>
        <Field><code>val metadata</code> The model file's metadata.</Field>
        <Entry name="run">
          <Signature>fun run(inputs: Map{'<'}String, OnnxTensor{'>'}): OrtSession.Result</Signature>
          <p>Runs the model in the background; cancel() terminates it and makes this throw CancellationException</p>
        </Entry>
        <Entry name="cancel">
          <Signature>fun cancel()</Signature>
          <p>Cancels its runs in progress.</p>
        </Entry>
        <Entry name="close">
          <Signature>fun close()</Signature>
          <p>Closes it.</p>
        </Entry>
        <h3 id="type-ortscopes">OrtScopes <span className="type-kind">object</span></h3>
        <p><code>ortScopes</code> in a run: the models kept open by name. A run closes what it opened when it ends; a model opened inside <code>ortStatic("name")</code> is kept open instead, until <code>ortScopes.free("name")</code>, <code>ortScopes.freeAll()</code> or the end of the program. Keep the model the block gives you and ask it in later runs: it answers without being opened again. The block doesn't look anything up: running it again opens one more model under the same name. <code>ortRequired("name")</code> keeps what it opens only while another open model needs it, and <code>ortLimited("name", max)</code> keeps at most <code>max</code>, closing the oldest when one more is opened. A model asked after it was closed opens again by itself, which costs the opening again. In a program, <code>initModel</code> is the simpler way to keep one model: it stays open until you close it.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english"

val model = withInterpreter {
    val kept by ortStatic("sentiment") { initModel(importFromHuggingFace(hub, "sst2")) }
    kept
}

withInterpreter { model.predict("I love this") }

withInterpreter { ortScopes.free("sentiment") }`}</Code>
        </CodeBox>
        <ul>
          <li>The first block opens the model, which stays open when the run ends</li>
          <li>The second asks it again without opening it: <code>POSITIVE</code></li>
          <li>The third closes it, and gives 1, the number of models closed</li>
        </ul>
        <Entry name="print">
          <Signature>fun print(): List{'<'}String{'>'}</Signature>
          <p>One line per kept scope that holds something, also printed to the console</p>
        </Entry>
        <Entry name="free">
          <Signature>fun free(name: String): Int</Signature>
          <p>Closes what the kept scope holds, the last opened first; how many were closed</p>
        </Entry>
        <Entry name="freeAll">
          <Signature>fun freeAll(): Int</Signature>
          <p>Closes what every kept scope holds, the last opened first; how many were closed</p>
        </Entry>
        <h3 id="type-ortjob">OrtJob <span className="type-kind">class</span></h3>
        <p>Work running in the background, what <code>ortAsync("name")</code> starts: the block runs on a thread of its own and your code goes on. <code>val label by ortAsync</code> waits for the value where <code>label</code> is read, which is all most code needs. <code>await()</code> waits for it and gives its value (or throws what it threw), <code>cancel()</code> stops it. Whatever the block opened is closed when it ends.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val hub = "Xenova/distilbert-base-uncased-finetuned-sst-2-english"

val label = withInterpreter {
    val answer by ortAsync("label") { initModel(importFromHuggingFace(hub, "sst2")).predict("What a great day") }
    log("labeling in the background")
    answer
}`}</Code>
        </CodeBox>
        <p>The run goes on at once. Reading <code>answer</code> waits, then gives <code>POSITIVE</code>; the model the block opened is closed by then. To stop it or ask how it stands you need the job itself, which is what the call returns without <code>by</code>.</p>
        <Field><code>val id: Int</code> The job's number.</Field>
        <Field><code>val name: String</code> The name you gave <code>ortAsync</code>; its console lines go by it.</Field>
        <Field><code>val startedAt: Instant</code> When it started.</Field>
        <Field><code>val done: Boolean</code> Whether it has ended, however it did, and what its block opened is closed</Field>
        <Entry name="await">
          <Signature>fun await(): T</Signature>
          <p>Waits for the end; the block's value. Rethrows what the block threw, and throws when it was cancelled, saying so</p>
        </Entry>
        <Entry name="await">
          <Signature>fun await(timeoutMillis: Long): T?</Signature>
          <p>The same, waiting <code>timeoutMillis</code> at most; null when it hasn't ended by then</p>
        </Entry>
        <Entry name="cancel">
          <Signature>fun cancel()</Signature>
          <p>Stops the block where it is, and what it opened is closed. Never waits, and a job that ended stays as it ended</p>
        </Entry>
      </Section>
    </>
  );
}
