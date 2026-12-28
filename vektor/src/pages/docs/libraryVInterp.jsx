import { Code, CodeBox, Entry, Section, Signature, When } from "../../components/index.js";

export const title = "VInterp";
export const description = "The entry point of a program: open a model, or run a block with everything Vektor can do";

/** The sections the side menu lists under the page */
export const sections = [
  ["amp-redirect", "Its calls"],
  ["block-redirect", "The whole API: VInterp.run"],
  ["amieblock-redirect", "AmieBlock and the Kotlin run"],
];

export default function LibraryVInterp() {
  return (
    <>
      <Section id="libraryVInterp-top">
        <h1 id="page-amiemodels">VInterp</h1>
        <p>The entry point of a program, <code>org.amie.api.VInterp</code>. It opens a model, or runs a block that has everything Vektor can do.</p>
        <p id="name-before">It was called <code>AmieModels</code> until the end of December 2026. If your build says <code>Unresolved reference 'VInterp'</code>, your Vektor is from before: write <code>AmieModels</code>, whose calls are the same, or <a href="install.html#update">update</a>. Programs that say <code>AmieModels</code> still run on a new one.</p>
      </Section>

      <Section id="amp-redirect">
        <h2 id="amiemodels">Its calls</h2>
        <p>All are <code>static</code>.</p>
        <Entry name="useAmp(File folder)">
          <p>Chooses the AMP folder. Call it before anything else: once a folder is in use, another one is refused with an <code>IllegalStateException</code>. There is one per process.</p>
        </Entry>
        <Entry name="amp()">
          <p>The AMP folder in use: the one <code>useAmp</code> gave, else the <code>AMIE_AMP_DIR</code> environment variable, else the app's own, the folder the <code>vektor</code> command uses.</p>
        </Entry>
        <Entry name="importFromHub(String repo, String name)">
          <p>Imports a Hugging Face repo (<code>owner/name</code> or its address) into <code>AMP/models</code> as <code>name</code>, a blank name meaning the repo's own. It takes the repo's default files, as <code>vektor hf import</code> does, and downloads nothing when the model is there already. Returns the name to open it by.</p>
        </Entry>
        <Entry name="open(String name)">
          <p>Opens a model as a script's <code>initMod</code> does: by its name in <code>AMP/models</code>, or an ONNX, <code>.pt2</code> or <code>.pte</code> file by its path. It is checked on its first open.</p>
        </Entry>
        <Entry name="openOptim(String name)">
          <p>Opens it as <code>initModOptim</code> does: on ExecuTorch when it converts, converted once and kept in <code>AMP/models/ptdPte</code>, and otherwise on ONNX Runtime.</p>
        </Entry>
        <Entry name={<><code>run(String name, AmieBlock{'<'}T{'>'} block)</code><br /><code>run(String name, String env, AmieBlock{'<'}T{'>'} block)</code></>}>
          <p>Runs the block with the interpreter's whole API, managed as a script run is, and returns what the block returns: <a href="#block-redirect">The whole API</a>.</p>
        </Entry>
        <Entry name="script()">
          <p>The same API with nothing managed: what it opens stays open until it is closed or terminated, as at the prompt.</p>
        </Entry>
        <Entry name={<><code>onLog(Consumer{'<'}String{'>'} lines)</code></>}>
          <p>Where the lines the API logs go, besides <code>AMP/logs.txt</code>; <code>null</code> stops it.</p>
        </Entry>
        <Entry name="sessions()">
          <p>The sessions open in this process, one line each, as <code>vektor session list</code> prints them.</p>
        </Entry>
        <Entry name="terminate(String what)">
          <p>Closes a session by its name or <code>#id</code>, or every one with <code>"all"</code>; returns how many closed.</p>
        </Entry>
        <Entry name="home()">
          <p>The install the classes came from, the folder with <code>bin/vektor</code> and <code>lib/</code>.</p>
        </Entry>
        <p>The AMP folder holds the models, their checks, the native libraries' cache and <code>logs.txt</code>. <code>useAmp</code> with a folder of your own keeps a program's models apart; without it, the program shares those of the <code>vektor</code> command.</p>
      </Section>

      <Section id="block-redirect">
        <h2 id="the-whole-api-amiemodels-run">The whole API: VInterp.run</h2>
        <p><code>VInterp.run</code> gives a block of your program the interpreter's API: the <code>ScriptLogger</code> object a <code>main.kts</code> calls when it writes <code>initMod(...)</code> or <code>log(...)</code>. Its calls are listed in the <a href="libraryApiConsole.html#reference-redirect">Reference</a>. The block runs as the interpreter runs a script:</p>
        <Entry title={<>A run of its own, <code>library:{'<'}name{'>'}</code></>}>
          <p>Like a <code>main.kts</code> run: the sessions it opens are its own, and the run's records show where they came from.</p>
        </Entry>
        <Entry title="Its env">
          <p>The default env, or the one <code>run(name, env, block)</code> names (<code>AMP/env/{'<'}env{'>'}</code>, its groups and packages). The env in force before is put back afterwards.</p>
        </Entry>
        <Entry title="Cleanup, however it ends">
          <p>It is an <code>ortClosable</code> block named <code>library:{'<'}name{'>'}</code>. The models, groups and packages it opened are closed when it ends, and so are the templates and jobs it started in the background, even when it throws.</p>
        </Entry>
        <Entry title="Its lines">
          <p><code>log</code>, <code>info</code>, <code>error</code>, <code>output</code> and the models' answers go to <code>AMP/logs.txt</code>, and to <code>onLog</code> when it is set.</p>
        </Entry>
        <p>In Kotlin the API is the block's receiver; from Java, the block takes it as its argument:</p>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`import org.amie.api.VInterp

val label = VInterp.run("sentiment") {
    val name = huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    initMod(name).predict("I love this library")
}
println(label)                      // POSITIVE
println(VInterp.sessions())      // [] : closed when the block ended`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`import org.amie.api.VInterp;

String label = VInterp.run("sentiment", amie -> {
    String name = amie.huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2");
    return amie.initMod(name).predict("I love this library");
});
System.out.println(label);                      // POSITIVE
System.out.println(VInterp.sessions());      // [] : closed when the block ended`}</Code>
          </When>
        </CodeBox>
        <p>A longer one, which also calls a <a href="libraryRuns.html#delegation-redirect">saved template</a>:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import org.amie.api.VInterp

val answer = VInterp.run("demo") {
    val sst2 = huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    val model = initMod(sst2)
    log("open now: \${VInterp.sessions()}")
    val shout by template("shout")
    "\${model.predict("I love this library")} / \${shout("hello")}"
}
println(answer)                                 // POSITIVE / HELLO!`}</Code>
        </CodeBox>
        <p>Run, it printed, through <code>onLog</code>, among the check's lines:</p>
        <CodeBox label="Output">
          <Code>{`[vektor] open now: [#1  onnx:model_quantized  ONNX session  closable library:demo]
[vektor] shout: HELLO!
[vektor] closed when ortClosable 'library:demo' ended: 1 session closed
answer: POSITIVE / HELLO!`}</Code>
        </CodeBox>
        <p>Blocks nest as they do in a script: an <code>ortClosable</code>, <code>ortStatic</code> or <code>ortLimited</code> block inside keeps its own rules, and an inner <code>ortClosable</code> closes what it opened when it ends, before the outer block does. Return answers from the block, not the models it opened: those are closed by the time <code>run</code> returns. To keep a model open across blocks, open it with <code>VInterp.open</code>, or in an <code>ortStatic</code> block, and close it yourself.</p>
        <p><code>VInterp.script()</code> is the same API with none of this: no run, no env change, no cleanup. It is the prompt's way of working, where what is opened stays open until it is closed or terminated.</p>
      </Section>

      <Section id="amieblock-redirect">
        <h2 id="amieblock-and-the-kotlin-run">AmieBlock and the Kotlin run</h2>
        <h3 id="type-amieblock">AmieBlock <span className="type-kind">interface</span></h3>
        <p>The block you hand <code>VInterp.run</code> from Java: a lambda that is given the whole API as its argument, <code>amie -{'>'} amie.initMod("sst2").predict(text)</code>. What it returns, <code>run</code> returns.</p>
        <Entry name="run">
          <Signature>fun run(amie: ScriptLogger): T</Signature>
          <p>Your block: Vektor calls it with the interpreter's whole API and returns what it returns. In Java, the lambda you pass to VInterp.run.</p>
        </Entry>
        <Entry title="run (Kotlin)">
          <Signature>fun {'<'}T{'>'} run(name: String, block: ScriptLogger.() -{'>'} T): T</Signature>
          <Signature>fun {'<'}T{'>'} run(name: String, env: String, block: ScriptLogger.() -{'>'} T): T</Signature>
          <p>The same run for Kotlin, with the API as the block's receiver: <code>VInterp.run("job") {'{'} initMod("sst2").predict(text) {'}'}</code>. In Java these are <code>runBlock</code> and <code>runBlockIn</code>; use the <code>AmieBlock</code> ones there.</p>
        </Entry>
      </Section>
    </>
  );
}
