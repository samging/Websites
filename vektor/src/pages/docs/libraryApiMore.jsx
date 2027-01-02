import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: state, serving, templates, system";
export const description = "Calls of the interpreter's API, as the block of withInterpreter has them; the signatures are Kotlin's.";

/** The sections the side menu lists under the page */
export const sections = [
  ["ref-state", "State"],
  ["ref-serving-over-http", "Serving over HTTP"],
  ["ref-templates", "Templates"],
  ["ref-the-system", "The system"],
  ["ref-older-names", "Older names"],
  ["types-api-state-serving-templates-system", "The types these calls hand you"],
];

export default function LibraryApiMore() {
  return (
    <>
      <Section id="libraryApiMore-top">
        <h1 id="page-api-state-serving-templates-system">API: state, serving, templates, system</h1>
        <p>Calls of the interpreter's API, as the block of <code>withInterpreter</code> has them, and as a program imports them by name (<code>import vektor.modelBuilder</code>); the signatures are Kotlin's. The types they hand you follow the calls.</p>
      </Section>

      <Section id="ref-state">
        <h2 id="state">State</h2>
        <p className="group-intro">A small JSON text kept on this machine between runs, under a name of your choosing.</p>
        <Entry id="call-savestate" name="saveState">
          <Signature>saveState(name: String, json: String)</Signature>
          <p>Stores a JSON text as the saved state {'<'}name{'>'} on this machine (AMP/states/{'<'}name{'>'}.json)</p>
        </Entry>
        <Entry id="call-loadstate" name="loadState">
          <Signature>loadState(name: String): String?</Signature>
          <p>The JSON text of the saved state {'<'}name{'>'}, null when there is none</p>
        </Entry>
        <Entry id="call-liststates" name="listStates">
          <Signature>listStates(): List{'<'}String{'>'}</Signature>
          <p>Names of the saved states on this machine</p>
        </Entry>
      </Section>

      <Section id="ref-serving-over-http">
        <h2 id="serving-over-http">Serving over HTTP</h2>
        <p className="group-intro">Answering HTTP requests with a model. <code>serve</code> starts listening, <code>servingUrl</code> gives the address, <code>accessLog</code> the last requests, and <code>stopServing</code> ends it. <code>adapter</code> is one URL whose model can change while it answers.</p>
        <Entry id="call-serve" name="serve">
          <Signature>serve(modelName: String, port: Int? = null, host: String? = null, path: String? = null, methods: List{'<'}String{'>'}? = null, minScore: Double? = null, fallbackLabel: String? = null): String?</Signature>
          <p>Serves the model over HTTP like the Models page's Listen; null keeps serving.json's host/port/path/methods/min score. Under minScore it abstains, answering fallbackLabel or no label. Returns the predict URL, null when it could not start</p>
        </Entry>
        <Entry id="call-stopserving" name="stopServing">
          <Signature>stopServing(modelName: String)</Signature>
          <p>Stops serving the model and remembers it</p>
        </Entry>
        <Entry id="call-servingurl" name="servingUrl">
          <Signature>servingUrl(modelName: String): String?</Signature>
          <p>The predict URL of a model being served now, null when it is not</p>
        </Entry>
        <Entry id="call-accesslog" name="accessLog">
          <Signature>accessLog(modelName: String, last: Int = 20): List{'<'}String{'>'}</Signature>
          <p>The last requests its listener answered (AMP/models/intents/{'<'}name{'>'}/access.log), printed: time, id, client, method, path, status, ms, bytes, outcome</p>
        </Entry>
        <Entry id="call-adapter" name="adapter">
          <Signature>adapter(name: String, modelName: String, port: Int? = null, optim: Boolean = false, path: String? = null, fields: Map{'<'}String, String{'>'} = emptyMap()): Adapter</Signature>
          <p>One local address for whichever model answers now: <code>.url</code> takes POST <code>{'{'}"text"{'}'}</code>, <code>{'{'}"image": base64{'}'}</code>, <code>{'{'}"audio": base64{'}'}</code>, <code>{'{'}"inputs"{'}'}</code> or a file's bytes, and gives the model what it takes. <code>.use("other")</code> changes the model while it answers, <code>.use(model)</code> takes one that is open, and <code>keep = true</code> leaves the one before in memory. Also <code>.model</code>, <code>.takes</code>, <code>.loaded</code> and <code>.close()</code>. The requests and answers are on <a href="servingModels.html#adapters">Adapters: one URL, any model</a></p>
          <Signature>adapter(name: String, model: File, port: Int? = null, optim: Boolean = false, path: String? = null, fields: Map{'<'}String, String{'>'} = emptyMap()): Adapter</Signature>
          <p>The same with a model file or folder behind it</p>
        </Entry>
      </Section>

      <Section id="ref-templates">
        <h2 id="templates">Templates</h2>
        <p className="group-intro">A template is a saved script that runs beside yours. <code>template</code> calls one like a function; <code>coroutineTemplate</code> starts one in the background and talks to it with <code>send</code> and <code>receive</code>; <code>templateRuns</code> shows and cancels what runs.</p>
        <Entry id="call-template" name="template">
          <Signature>template(name: String): TemplateDelegate</Signature>
          <p>A saved template to call like a function: val reader by template("name"), then reader("text") starts it on the first call, gives it the line and returns its next output, on the same run each time; it throws when the template failed. reader.close() closes its input and waits, reader.run is the run. It is closed for the script when that ends, and stops with it</p>
        </Entry>
        <Entry id="call-coroutinetemplate" name="coroutineTemplate">
          <Signature>coroutineTemplate(name: String, input: List{'<'}String{'>'} = emptyList()): TemplateRun</Signature>
          <p>Starts a saved template in the background, by name or id, and the script goes on; input waits for it to read. The run answers to .send(text), .receive() (its next output, null once it has ended; .receive(millis) waits that long), .closeInput(), .await(), .cancel() and .state, and outlives the script</p>
        </Entry>
        <Entry id="call-templateruns" name="templateRuns">
          <Signature>templateRuns: TemplateRuns</Signature>
          <p>What runs in the background: templateRuns.print(), templateRuns.cancelAll()</p>
        </Entry>
      </Section>

      <Section id="ref-the-system">
        <h2 id="the-system">The system</h2>
        <p className="group-intro">The machine around the run: <code>shell</code> and <code>shellScript</code> run its commands, and <code>exportJvm</code> exports a script as a bundle that runs without the app.</p>
        <Entry id="call-shell" name="shell">
          <Signature>shell(command: String, dir: File? = null, timeoutSeconds: Int = 120, env: Map{'<'}String, String{'>'} = emptyMap()): ShellResult</Signature>
          <p>Runs a command through your login shell and waits for it; the console shows it and what it prints at the internal level, stderr as error lines. A non-zero exit is no exception: .ok, .exit, .out, .err, .lines, .timedOut, .cancelled. dir is where it runs (your home folder unless given, ~/ works), timeoutSeconds 0 means no limit</p>
        </Entry>
        <Entry id="call-shellscript" name="shellScript">
          <Signature>shellScript(file: File, args: List{'<'}String{'>'} = emptyList(), dir: File? = null, timeoutSeconds: Int = 120, env: Map{'<'}String, String{'>'} = emptyMap()): ShellResult</Signature>
          <p>Runs a script file (~/ works) with its arguments passed one by one, never joined into a command line: directly when it is executable, through your shell otherwise. Returns what shell returns</p>
        </Entry>
        <Entry id="call-exportjvm" name="exportJvm">
          <Signature>exportJvm(script: String = "main.kts", to: File? = null, anyway: Boolean = false, planOnly: Boolean = false, compiled: Boolean = true): File?</Signature>
          <p>Exports a script as a bundle that runs without the app, as Export… does: main.kts, a template's name or id, or a File, into a new or empty folder (the first free one under ~/vektor-bundles when none is given). What can't be included stops it unless anyway = true; planOnly only says what would go in; compiled = false carries the text and the compiler. Returns the bundle's folder, null when nothing was written</p>
          <Signature>exportJvm(script: File, to: File? = null, anyway: Boolean = false, planOnly: Boolean = false, compiled: Boolean = true): File?</Signature>
          <p>The same for a script file</p>
        </Entry>
      </Section>

      <Section id="ref-older-names">
        <h2 id="older-names">Older names</h2>
        <p className="group-intro">Names from before, that still run in saved scripts and say their new name in the console. Use the new one in anything you write.</p>
        <Entry id="call-sharedmodel" name="sharedModel">
          <Signature>sharedModel(modelName: String): SessionMod</Signature>
          <p>The old name of sessionMod; it still runs and says its new name.</p>
          <Signature>{'<'}T{'>'} sharedModel(modelName: String, block: SessionMod.() -{'>'} T): T</Signature>
          <p>The old name of sessionMod; it still runs and says its new name.</p>
        </Entry>
        <Entry id="call-ortforever" name="ortForever">
          <Signature>{'<'}T{'>'} ortForever(name: String = "static", block: () -{'>'} T): T</Signature>
          <p>The old name of ortStatic; it still runs and says its new name.</p>
        </Entry>
        <Entry id="call-importmodeltensorflow" name="importModelTensorflow">
          <Signature>importModelTensorflow(it: Path): InteractionModel?</Signature>
          <p>The old name of importModel(File(path)); it still runs and says its new name.</p>
        </Entry>
      </Section>

      <Section id="types-api-state-serving-templates-system">
        <h2 id="the-types-these-calls-hand-you">The types these calls hand you</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-templaterun">TemplateRun <span className="type-kind">class</span></h3>
        <p>A template running in the background, what <code>coroutineTemplate("name")</code> gives you: <code>send</code> it lines and <code>receive</code> its answers; it keeps running until it ends or you cancel it.</p>
        <Field><code>val id: Int</code> The run's number.</Field>
        <Field><code>val name: String</code> The template's name.</Field>
        <Field><code>val startedAt: Instant</code> When it started.</Field>
        <Field><code>val state: TemplateState</code> Running, finished, failed with the reason, or cancelled</Field>
        <Entry name="send">
          <Signature>fun send(text: String): Boolean</Signature>
          <p>Gives the template a line of input; false when it can't get it, input being closed or the run ended</p>
        </Entry>
        <Entry name="receive">
          <Signature>fun receive(): String?</Signature>
          <p>The template's next output, waiting for it; null once it has ended and everything it said was read</p>
        </Entry>
        <Entry name="receive">
          <Signature>fun receive(timeoutMillis: Long): String?</Signature>
          <p>The same, waiting <code>timeoutMillis</code> at most; null then too, and <code>state</code> tells the two apart</p>
        </Entry>
        <Entry name="closeInput">
          <Signature>fun closeInput()</Signature>
          <p>No more input is coming: the template's input() is null once it has read what was sent</p>
        </Entry>
        <Entry name="await">
          <Signature>fun await(): TemplateState</Signature>
          <p>Waits for the end; how it ended</p>
        </Entry>
        <Entry name="cancel">
          <Signature>fun cancel()</Signature>
          <p>Ends the run and everything it started, also through a run that ended already: a blocked input() or sleep ends now, a busy script at its next log, input or output</p>
        </Entry>
        <h3 id="type-templatedelegate">TemplateDelegate <span className="type-kind">class</span></h3>
        <p>A saved template you call like a function, from <code>template("name")</code>: <code>val shout by template("shout")</code>, then <code>shout("hello")</code> is its answer. It starts on the first call and ends with the run.</p>
        <Field><code>val run: TemplateRun</code> The run behind it, started now if no call has yet</Field>
        <Entry name="invoke">
          <Signature>fun invoke(text: String): String</Signature>
          <p>Sends the template one line and returns its next output; the first call starts it.</p>
        </Entry>
        <Entry name="getValue">
          <Signature>fun getValue(thisRef: Any?, property: KProperty{'<'}*{'>'}): TemplateDelegate</Signature>
          <p>What lets val t by template("name") hold it as a Kotlin delegate.</p>
        </Entry>
        <h3 id="type-templateruns">TemplateRuns <span className="type-kind">object</span></h3>
        <p><code>templateRuns</code> in a run: the templates running in the background. Print them or cancel them all.</p>
        <Field><code>val maxRuns: Int</code> How many can run at once here: <code>MAX_RUNS</code> on a heap of 512 MB or more, fewer on a smaller one</Field>
        <Field><code>var compiledTemplates: ((templateId: String) -{'>'} Class{'<'}*{'>'}?)?</code> Vektor's own: in an exported bundle, the classes its templates were compiled to.</Field>
        <Field><code>val active: List{'<'}TemplateRun{'>'}</code> The runs going now.</Field>
        <Entry name="start">
          <Signature>fun start(name: String, input: List{'<'}String{'>'} = emptyList(), parent: ScriptLogger? = null, closesWithOwner: Boolean = false): TemplateRun</Signature>
          <p>Starts the template <code>name</code> and returns while it starts up. <code>input</code> waits for it to read. The run answers through <code>parent</code>'s script API; without one (the Background button) it gets a sandbox logger of its own. It runs in the current env and changes nothing of it, so a template that asks for another env or for a package this one doesn't have is refused here, with what to do instead. So is a run past <code>maxRuns</code>, one <code>memoryShort</code> says doesn't fit, and one that would loop or nest past <code>MAX_DEPTH</code>; those say so in the console too. <code>closesWithOwner</code> is for template(...).</p>
        </Entry>
        <Entry name="startLine">
          <Signature>fun startLine(code: String): TemplateRun</Signature>
          <p>Vektor's own: runs a line typed at the prompt in the background, so the prompt stays free.</p>
        </Entry>
        <Entry name="print">
          <Signature>fun print(): List{'<'}String{'>'}</Signature>
          <p>Lists the runs, what ended lately included, as console lines; the lines are returned too</p>
        </Entry>
        <Entry name="cancelAll">
          <Signature>fun cancelAll(): Int</Signature>
          <p>Cancels every run; how many there were</p>
        </Entry>
        <h3 id="type-templatestate">TemplateState <span className="type-kind">data class</span></h3>
        <p>How a template run stands: running, finished, cancelled or failed, and why it failed.</p>
        <Field><code>val name: String</code> running, finished, cancelled or failed.</Field>
        <Field><code>val reason: String?</code> Why it failed; null otherwise.</Field>
        <Field><code>val running: Boolean</code> Whether it still runs.</Field>
        <Field><code>val failed: Boolean</code> Whether it failed.</Field>
        <h3 id="type-shellresult">ShellResult <span className="type-kind">data class</span></h3>
        <p>What a command run with <code>shell</code> or <code>shellScript</code> did: its exit code and what it printed. A failing command is not an exception: check <code>ok</code>.</p>
        <Field><code>val command: String</code> The command that ran.</Field>
        <Field><code>val exit: Int</code> Its exit code.</Field>
        <Field><code>val out: String</code> What it printed on stdout.</Field>
        <Field><code>val err: String</code> What it printed on stderr.</Field>
        <Field><code>val timedOut: Boolean</code> Whether it ran past its timeout and was stopped.</Field>
        <Field><code>val cancelled: Boolean</code> Whether it was cancelled.</Field>
        <Field><code>val ok: Boolean</code> Exit code 0, in time, not cancelled.</Field>
        <Field><code>val lines: List{'<'}String{'>'}</code> stdout as lines.</Field>
        <Field><code>val failure: String</code> What went wrong, for a person or a model to read; empty when nothing did</Field>
        <Entry name="patchBy">
          <Signature>fun patchBy(patch: (String) -{'>'} Any?): ShellResult</Signature>
          <p>Hands <code>failure</code> to <code>patch</code> when the command failed, so a script can send it anywhere: to a voice, a model, a template. A command stopped with its script is no failure to patch. Gives this result back, to go on from it.</p>
        </Entry>
      </Section>
    </>
  );
}
