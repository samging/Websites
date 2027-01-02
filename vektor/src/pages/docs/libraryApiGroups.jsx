import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: groups and envs";
export const description = "Calls of the interpreter's API, as the block of withInterpreter has them; the signatures are Kotlin's.";

/** The sections the side menu lists under the page */
export const sections = [
  ["types-api-groups-and-envs", "The types these calls hand you"],
];

export default function LibraryApiGroups() {
  return (
    <>
      <Section id="libraryApiGroups-top">
        <h1 id="page-api-groups-and-envs">API: groups and envs</h1>
        <p>Calls of the interpreter's API, as the block of <code>withInterpreter</code> has them, and as a program imports them by name (<code>import vektor.modelBuilder</code>); the signatures are Kotlin's. The types they hand you follow the calls.</p>
        <p id="groups-packages-and-envs" className="group-intro">Asking several models as one, and adding code to a run. <code>group</code> asks the models of a group together (the best label, or a vote). <code>packages</code> are jars with a <code>run(text)</code>. <code>implementation</code>, <code>import</code> and <code>dependency</code> add a library or pick an environment before a script compiles; in a program, name the env with <code>withInterpreter("--env", "ml")</code> instead.</p>
        <Entry id="call-group" name="group">
          <Signature>group(name: String): ModelSwarm</Signature>
          <p>The swarm of a model group of the env, the models asked together: .predict(text) the best label across them, .scores(text) each label's best score, .each(text) every model's label, .vote(text) the label most models give, .ask(text) every raw answer, .combined(text) each model's labels with the merge and the vote from one asking, .close()</p>
        </Entry>
        <Entry id="call-debug" name="debug">
          <Signature>debug(params: String, groupedGraph: String): GraphDebug</Signature>
          <p>The models of a merged graph run one after another on a set of its record's debugParams, as <code>vektor group debug</code> does. See <a href="libraryMergedGraphs.html#debug-library">Debug it from a program</a></p>
          <Signature>debug(params: String, groupedGraph: File): GraphDebug</Signature>
          <p>The same for a merged <code>.onnx</code> file with its record beside it</p>
        </Entry>
        <Entry id="call-groups" name="groups">
          <Signature>groups: ModelGroups</Signature>
          <p>The model groups of the envs: groups.print(), groups.names(), groups.create("name", listOf("a", "b")), groups.add("name", "model"), groups.remove("name", "model"), groups.delete("name"), groups.closeAll()</p>
        </Entry>
        <Entry id="call-packages" name="packages">
          <Signature>packages: JarPackages</Signature>
          <p>Package jar sessions: packages.available(), packages.fetch("x.jar"), packages.print(), packages.closeAll(); packages.github() the jars of the GitHub repositories in AMP/github.json (packages.github("owner/repo") one repository), packages.check("x.jar") whether a jar has a package class (no code of it runs); packages.meta("x.jar") what the jar says it needs (config files, env, Java, tests); packages.config("x.jar") the keys and values of its config files, packages.setConfig("x.jar", "key" to "value") sets keys in the file that has them; packages.test("x.jar") runs the tests it declares on a fresh session and prints the report</p>
        </Entry>
        <Entry id="call-implementation" name="implementation">
          <Signature>implementation(it: BuildSettings)</Signature>
          <p>Evaluates Gradle build settings</p>
          <Signature>implementation(notation: String)</Signature>
          <p>Gradle-style dependency "group:module:version" or a jar file name, sourced before the script compiles</p>
        </Entry>
        <Entry id="call-import" name="import">
          <Signature>import(it: SettingsEnv)</Signature>
          <p>Selects the package environment the script is sourced with (read before the run)</p>
          <Signature>import(notation: String)</Signature>
          <p>Gradle-style dependency "group:module:version" or a jar file name, sourced before the script compiles</p>
        </Entry>
        <Entry id="call-importplugin" name="importPlugin">
          <Signature>importPlugin(plugin: String)</Signature>
          <p>Runs a plugin jar's static run() or main; a missing jar or a failure is one Error line, never an exception</p>
        </Entry>
        <Entry id="call-internalenv" name="internalEnv">
          <Signature>internalEnv(): List{'<'}String{'>'}</Signature>
          <p>Prints the env being sourced, what this run sourced and everything in it; returns its packages</p>
        </Entry>
        <Entry id="call-dependency" name="dependency">
          <Signature>dependency(notation: String)</Signature>
          <p>Alias of implementation: adds "group:module:version" or a jar file name to the environment <em>(a script only: in a program, <code>withInterpreter("--env", "NAME")</code>)</em></p>
        </Entry>
        <Entry id="call-environment" name="environment">
          <Signature>environment(it: SettingsEnv)</Signature>
          <p>Alias of vektor.import(SettingsEnv(...)): selects the package environment the script is sourced with <em>(a script only: in a program, <code>withInterpreter("--env", "NAME")</code>)</em></p>
        </Entry>
      </Section>

      <Section id="types-api-groups-and-envs">
        <h2 id="the-types-these-calls-hand-you">The types these calls hand you</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-modelgroups">ModelGroups <span className="type-kind">object</span></h3>
        <p><code>groups</code> in a run: the named sets of models you ask together. Create a group, add or remove models, list them, and close the groups that are open.</p>
        <Field><code>val currentEnv: String</code> The env a script is sourced in right now, else the default one: where a new group goes and where <code>group()</code> looks first</Field>
        <Field><code>val openSwarms: List{'<'}ModelSwarm{'>'}</code> The groups open right now, one swarm each.</Field>
        <Entry name="dirOf">
          <Signature>fun dirOf(env: String): File</Signature>
          <p>The folder an env's groups are kept in, <code>AMP/env/{'<'}env{'>'}</code>.</p>
        </Entry>
        <Entry name="envs">
          <Signature>fun envs(): List{'<'}String{'>'}</Signature>
          <p>Every env that has a folder, the default one first, plus the one a script is sourcing right now</p>
        </Entry>
        <Entry name="of">
          <Signature>fun of(env: String): List{'<'}ModelGroup{'>'}</Signature>
          <p>The groups of the env named.</p>
        </Entry>
        <Entry name="all">
          <Signature>fun all(): List{'<'}ModelGroup{'>'}</Signature>
          <p>Every group of every env, the current env's first</p>
        </Entry>
        <Entry name="names">
          <Signature>fun names(): List{'<'}String{'>'}</Signature>
          <p>The names of the groups of the env in use.</p>
        </Entry>
        <Entry name="find">
          <Signature>fun find(name: String, env: String? = null): ModelGroup?</Signature>
          <p>The group of that name: in <code>env</code> when given, else the current env first, then any env</p>
        </Entry>
        <Entry name="ofModel">
          <Signature>fun ofModel(model: String, among: List{'<'}ModelGroup{'>'} = all()): List{'<'}String{'>'}</Signature>
          <p>The groups a model is in, as "name" or "name (env)"</p>
        </Entry>
        <Entry name="create">
          <Signature>fun create(name: String, models: List{'<'}String{'>'}, env: String = currentEnv, icon: String? = null): ModelGroup</Signature>
          <p>Makes a group with these models in the env, or adds them to the one of that name; models that are not exported are refused</p>
        </Entry>
        <Entry name="add">
          <Signature>fun add(group: String, model: String, env: String = currentEnv): ModelGroup</Signature>
          <p>Puts a model in a group, creating the group when there is none; returns the group as it is now.</p>
        </Entry>
        <Entry name="remove">
          <Signature>fun remove(group: String, model: String, env: String = currentEnv): Boolean</Signature>
          <p>Takes a model out of a group; true when it was in it.</p>
        </Entry>
        <Entry name="setIcon">
          <Signature>fun setIcon(group: String, icon: String?, env: String = currentEnv): Boolean</Signature>
          <p>Sets the icon the Models page shows for a group (null for none); true when the group exists.</p>
        </Entry>
        <Entry name="delete">
          <Signature>fun delete(group: String, env: String = currentEnv): Boolean</Signature>
          <p>Removes the group (its swarm is closed first); the models stay</p>
        </Entry>
        <Entry name="forget">
          <Signature>fun forget(model: String, renamedTo: String? = null)</Signature>
          <p>Takes a model out of every group, when the model is destroyed or renamed</p>
        </Entry>
        <Entry name="open">
          <Signature>fun open(name: String, env: String? = null): ModelSwarm</Signature>
          <p>The swarm of the group: the one already open on it, else one opened now with a session per model (each the model's one session, reused when it is open already). A model that cannot be opened is skipped with an error line; a group with no openable model is an error. An open swarm one of whose models was closed since (Terminate on the page, a script's close) is not handed out again: a new one takes its place, opening that model anew and taking over the sessions the old one opened, so it closes them in turn.</p>
        </Entry>
        <Entry name="acquire">
          <Signature>fun acquire(name: String, env: String? = null): Pair{'<'}ModelSwarm, Boolean{'>'}</Signature>
          <p>The swarm of the group and whether this call opened it, for a caller that closes only what it opened</p>
        </Entry>
        <Entry name="closeSwarm">
          <Signature>fun closeSwarm(id: Int): Boolean</Signature>
          <p>Closes the swarm with that session id; true when there was one.</p>
        </Entry>
        <Entry name="closeAll">
          <Signature>fun closeAll()</Signature>
          <p>Closes every open swarm.</p>
        </Entry>
        <Entry name="print">
          <Signature>fun print(): List{'<'}String{'>'}</Signature>
          <p>The groups of every env in the console, with their models and whether a swarm is open on them</p>
        </Entry>
        <h3 id="type-modelgroup">ModelGroup <span className="type-kind">data class</span></h3>
        <p>A group as it is saved: its name, its models and the env it belongs to.</p>
        <Field><code>val name: String</code> The group's name.</Field>
        <Field><code>val models: List{'<'}String{'>'}</code> Its models' names.</Field>
        <Field><code>val icon: String?</code> Its icon on the Models page.</Field>
        <Field><code>val env: String</code> The env it belongs to.</Field>
        <Field><code>val createdAt: String</code> When it was created.</Field>
        <h3 id="type-modelswarm">ModelSwarm <span className="type-kind">class</span></h3>
        <p>A group opened as one model, what <code>group("name")</code> gives you. Ask it like a model: <code>predict</code> gives the best label across its models, <code>vote</code> the label most of them give, <code>each</code> every model's own answer. Close it when you are done.</p>
        <Field><code>val id: Int</code> The swarm's session id, as vektor session list shows it.</Field>
        <Field><code>val group: ModelGroup</code> The group it was opened from: its name, models, icon and env.</Field>
        <Field><code>val name: String</code> The group's name.</Field>
        <Field><code>val models: List{'<'}ModelSession{'>'}</code> The sessions of its models, one each.</Field>
        <Field><code>val names: List{'<'}String{'>'}</code> Its models' names.</Field>
        <Field><code>val openedAt: Instant</code> When it was opened.</Field>
        <Field><code>val keepTexts: Boolean</code> False when one of its models keeps no texts (it answers other people): the swarm's own log, console lines and errors then say each text's length, as that model's do. Each model's session logs as its own manifest says.</Field>
        <Field><code>val log</code> What the swarm was asked and answered; also appended to AMP/env/{'<'}env{'>'}/{'<'}group{'>'}.sessions.log</Field>
        <Field><code>val running: Int</code> How many questions its models are answering at this moment.</Field>
        <Field><code>val runs: Int</code> How many questions it has answered.</Field>
        <Field><code>val answerMillis: Long</code> The time a question took, every model asked in turn, over every run</Field>
        <Field><code>val closed: Boolean</code> Closed, or being closed</Field>
        <Entry name="ask">
          <Signature>fun ask(text: String): Map{'<'}String, List{'<'}String{'>'}{'>'}</Signature>
          <p>Every model's raw answer (<code>label:score</code> lines, best first), by model name; a model that fails is left out with an error line</p>
        </Entry>
        <Entry name="each">
          <Signature>fun each(text: String): Map{'<'}String, String{'>'}</Signature>
          <p>Each model's own label</p>
        </Entry>
        <Entry name="vote">
          <Signature>fun vote(text: String): String</Signature>
          <p>The label most of the models answer; a tie goes to the higher best score</p>
        </Entry>
        <Entry name="combined">
          <Signature>fun combined(text: String): SwarmAnswer</Signature>
          <p>Every model asked <code>text</code> once: what each answered, and that put together as <code>inference</code> and <code>vote</code> do</p>
        </Entry>
        <h3 id="type-modelsession">ModelSession <span className="type-kind">class</span></h3>
        <p>One model inside an open group, with how many questions it has answered.</p>
        <Field><code>val id: Int</code> The session's id.</Field>
        <Field><code>val name: String</code> The model's name.</Field>
        <Field><code>val kind: String</code> "intent model", or "collection" when the name is a collection of models opened together</Field>
        <Field><code>val keepTexts: Boolean</code> False when the model's manifest says so: the log keeps each text's length, not the text</Field>
        <Field><code>val openedAt: Instant</code> When it was opened.</Field>
        <Field><code>val headSwaps: Int</code> How many times a new head took the place of the one the session answered with</Field>
        <Field><code>val log</code> What this session was asked and answered; also appended to AMP/models/intents/{'<'}name{'>'}/sessions.log</Field>
        <Field><code>val running: Int</code> Calls of inference in flight right now</Field>
        <Field><code>val runs: Int</code> How many questions it has answered.</Field>
        <Field><code>val answerMillis: Long</code> The time it took to answer, over every run</Field>
        <Field><code>val closed: Boolean</code> Closed, or being closed: such a session is never handed out again</Field>
        <Entry name="swap">
          <Signature>fun swap(next: InteractionModel, note: String): Boolean</Signature>
          <p><code>next</code> answers this session from now on, and the model before is closed once the answers in flight on it are done: what a fine-tune, a build or a rollback of the model does to its open session, so a script or a swarm holding it goes on with the new head under the same id. <code>note</code> goes to the session's log. False, and <code>next</code> closed, when the session is closed already.</p>
        </Entry>
        <h3 id="type-swarmanswer">SwarmAnswer <span className="type-kind">class</span></h3>
        <p>Everything a group answered for one text, from <code>swarm.combined(text)</code>: each model's answers, the labels merged by best score, and the vote.</p>
        <Field><code>val each: Map{'<'}String, List{'<'}Prediction{'>'}{'>'}</code> Each model's answers, by model.</Field>
        <Field><code>val merged: List{'<'}Prediction{'>'}</code> Every label with its best score across the models, best first.</Field>
        <Field><code>val vote: String?</code> The label most models gave; null on a tie.</Field>
        <h3 id="type-buildsettings">BuildSettings <span className="type-kind">data class</span></h3>
        <p>Settings handed to <code>implementation(BuildSettings(...))</code> in a script.</p>
        <Field><code>val customKeys: Map{'<'}String, String{'>'}</code> The settings, by key.</Field>
        <h3 id="type-settingsenv">SettingsEnv <span className="type-kind">data class</span></h3>
        <p>Which env to source a script with: <code>import(SettingsEnv("prod", "default"))</code>. In a program, name the env in <code>withInterpreter("--env", "NAME")</code> instead.</p>
        <Field><code>val envName: String</code> The env's name (AMP/env/{'<'}name{'>'}).</Field>
        <Field><code>val activeProfile: String</code> The profile of it to use.</Field>
      </Section>
    </>
  );
}
