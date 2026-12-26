import { Entry, Section } from "../../components/index.js";

export const title = "App Data";

/** The sections the side menu lists under the page */
export const sections = [
  ["what-must-stay-where-it-is", "What must stay where it is"],
  ["tests", "Tests"],
];

export default function AppData() {
  return (
    <>
      <Section>
        <h1 id="app-data">App Data</h1>
        <p>The app's Kotlin is under <code>amieApplication/desktopApp/src/main/kotlin/org/example/project/</code>, the tests in <code>src/test/kotlin/</code> under the same folders. Most of it is in <code>components/terminal/window/controller/</code>, whose folders say what a file is:</p>
        <Entry title="(the folder itself)">
          <p>The window: <code>TerminalWindow</code> (and <code>LogLevel</code>), <code>ToolWindows</code>, <code>CommandPalette</code>, <code>ConfigurationPanel</code>, <code>ConnectionPanel</code></p>
        </Entry>
        <Entry name="models/">
          <p>The Models page (<code>ModelsPage</code> the layout, <code>ModelsPageState</code> its state and actions, <code>ModelsGuide</code> the guide tab) and what it shows of one model: list, snapshot, detail, tabs, Try, Improve, decisions, new model</p>
        </Entry>
        <Entry name="tabs/">
          <p>The other tabs of that page: groups, packages and their repository, sessions</p>
        </Entry>
        <Entry name="amp/">
          <p>The layout of the models in the AMP folder, <code>ModelFolders</code> (the one owner of <code>models/bert</code>, <code>models/intents</code>, <code>models/text</code>, <code>models/speech</code>), and their move into it at start, <code>ModelsMigration</code></p>
        </Entry>
        <Entry name="pages/">
          <p>What the pages share: <code>ManageablePage</code>, <code>PageKeys</code>, notices, polling; the shared pieces of a page (Hint, Fold, SearchField, DetailPanel, …) are in <code>components/ui/viewport/</code></p>
        </Entry>
        <Entry name="console/">
          <p>The console: lines and colors, find in it, the sessions it ends, what is running now and what it uses, the memory watch</p>
        </Entry>
        <Entry name="sandbox/">
          <p>The sandbox page: <code>CodingSandbox</code> (the layout), <code>SandboxStrips</code> (the editor header and the console strip), <code>SandboxRunStatus</code> (the run's dot, figures and outcome), <code>SandboxFolds</code> (Recent runs, Still open, Kept away), the editor with its folding and formatting, the templates pane, the examples, the export panel, the run history</p>
        </Entry>
        <Entry name="script/">
          <p>What runs a script: <code>ScriptRuntime</code> (<code>assembleScript</code>, <code>ScriptRunner</code>), <code>ScriptLogger</code>, <code>SandboxLogger</code>, <code>SandboxApi</code> (the API a script calls), templates, errors, <code>MainScriptRun</code>, background templates, shell commands</p>
        </Entry>
        <Entry name="modules/">
          <p>The AMP modules a script names by import: <code>AmpModules</code> (<code>readModule</code>, <code>updateModule</code>, ...), <code>ModuleMetrics</code>, <code>ModelVersions</code>, <code>ModelGroups</code>, <code>ModelJobs</code>, <code>OrtScopes</code>, <code>SharedModels</code></p>
        </Entry>
        <Entry name="runtime/">
          <p>A model at work: the HTTP server, sessions, text and speech models, the session log and run records, run resources</p>
        </Entry>
        <Entry name="metrics/">
          <p>What is said of a model: metrics charts and images, score intervals, validation, requirements, the model card</p>
        </Entry>
        <Entry name="util/">
          <p>Small helpers: file sizes, local times, version compare, stamped reads, system stats, the desktop (file chooser, browser), number formats</p>
        </Entry>
        <Entry name={<><code>jetbrainDLBuilder/</code>, <code>modelLoaders/</code>, <code>envBuilder/</code>, <code>export/</code>, <code>pluginEngine/</code>, <code>sourceFile/</code>, <code>databases/</code></>}>
          <p>Building models, loading them, the script environment, the compiled bundles, jar packages, data sources, databases</p>
        </Entry>
        <p>A file's package is its folder, and a test is in the same folder as the file it tests.</p>
      </Section>

      <Section>
        <h2 id="what-must-stay-where-it-is">What must stay where it is</h2>
        <p>Saved scripts, the templates under <code>AMP/templates</code> and the code the sandbox generates name some classes by their full name: <code>LogLevel</code> (in <code>TerminalWindow.kt</code>), the functions and types of <code>modules/</code> and the packages <code>jetbrainDLBuilder</code>, <code>sourceFile</code>, <code>envBuilder</code> and <code>databases</code>. Moving those would break a saved <code>main.kts</code>, so they stay in their packages. <code>SandboxApi</code> and <code>CompiledRuntime</code> (in <code>export/</code>) spell the other class names out, so they follow a moved class.</p>
      </Section>

      <Section>
        <h2 id="tests">Tests</h2>
        <p><code>desktopApp/build.gradle.kts</code> sorts the tests into suites by package: <code>testModels</code> takes <code>jetbrainDLBuilder</code>, <code>modules</code>, <code>runtime</code>, <code>metrics</code>, <code>util</code>, <code>modelLoaders</code> and <code>integrations</code>; <code>testScripts</code> takes the rest of <code>controller</code>; <code>testUi</code>, <code>testPerf</code> and <code>testApp</code> take <code>ui</code>, <code>perf</code> and <code>bench</code>, and what is left of <code>org.example.project</code>. A new folder under <code>controller/</code> is in <code>testScripts</code> unless it is added to <code>testModels</code>.</p>
        <p>A test file is named after the source file it tests, <code>{'<'}Name{'>'}Test.kt</code> or <code>{'<'}Name{'>'}{'<'}Aspect{'>'}Test.kt</code>, so that <code>./test.sh file {'<'}Name{'>'}</code> finds it, and holds the tests of that one file or feature. What tests share lives in <code>org.example.project.support</code>: <code>RecordingLogger</code> and <code>runScriptLines</code> (main.kts run on the real engine, every line it logs kept), <code>NoGithubRepos</code> and <code>withNoGithubRepos</code> (<code>AMP/github.json</code> listing no repositories while a page is open, so it stays off the network), <code>fakeKeycloak</code> (a mock engine answering as Keycloak does), <code>onAnyThread</code> (Dispatchers.Main on the test's thread). The page tests drive a page by its texts with <code>ui/PageDriving.kt</code> (<code>click</code>, <code>await</code>, <code>settle</code>, <code>type</code>, <code>press</code>); the training tests build models with <code>jetbrainDLBuilder/TrainingFixtures.kt</code> (<code>FakeEmbedder</code>, <code>rows</code>, <code>writeCsv</code>); the page harness (<code>ui/PageHarness.kt</code>) is the real page off-screen with screenshots, extended by <code>PageShotsTest</code> and <code>CodingSandboxTourTest</code>. A fixture a few tests of one folder share stays in that folder, as <code>BackgroundRunFixture</code>, <code>PackageJarFixture</code> and <code>BackgroundTemplatesFixture</code> do.</p>
      </Section>
    </>
  );
}
