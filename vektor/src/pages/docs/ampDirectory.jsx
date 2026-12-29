import { Entry, Label, Section } from "../../components/index.js";


export default function AmpDirectory() {
  return (
    <>
      <Section>
        <h2 id="cli-commands">The AMP Directory</h2>
        <p>Everything the app writes lives in <code>AMP/</code>. Both <code>./gradlew :desktopApp:run</code> and the packaged app (DMG, MSI, DEB) keep it in the user's application-data folder: <code>~/Library/Application Support/amie pilot/AMP</code> on macOS, <code>%APPDATA%\amie pilot\AMP</code> on Windows, <code>~/.local/share/amie-pilot/AMP</code> on Linux (under <code>$XDG_DATA_HOME</code> when that is set). The Gradle run task hands the app its resources folder, just as the packaged app has one, and that is what picks this folder. On its first start the folder is seeded from the <code>AMP/</code> shipped inside the app (<code>backend.json</code>, <code>keycloak.json</code>, <code>componentSettings.json</code>, <code>pluginDir/</code>, <code>env/</code>, <code>sample-intents.csv</code>), which is made from <code>amieApplication/desktopApp/AMP/</code> in the repository; the dummy model is written next. Started some other way, such as running <code>MainKt</code> straight from the IDE, the app keeps <code>AMP/</code> in its working directory instead. <code>AMIE_AMP_DIR</code> names another folder in every case; the tests use it to work in <code>amieApplication/desktopApp/build/test-amp</code>. The <code>amie.amp.dir</code> system property does the same when <code>AMIE_AMP_DIR</code> isn't set: an <a href="tcVersions.html#exporting">exported bundle</a>'s runner uses it for the <code>AMP/</code> beside it, and <code>amie.models.dir</code> for its <code>models/bert/</code>. Every model lives under <code>models/</code>, one folder per kind (<a href="modelDirectory.html#the-models-folder">The models folder</a>). Nothing is kept anywhere else on the machine, so copying this folder moves your scripts, models, metrics, plugins and sign-in to another checkout or machine.</p>
        <Entry name="pluginDir/main.kts">
          <p>The sandbox script, saved as you type</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="pluginDir/assembly.kts">
          <p>The script as it was assembled for the last Run (the prelude, the env, main.kts)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>pluginDir/backup/main-{'<'}yyyyMMdd-HHmmss{'>'}.kts</code></>}>
          <p>The script a template replaced in the editor; the Templates pane's <strong>Previous scripts</strong>. What a restore replaces is kept here too, named the same way after the file</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="pluginDir/corePlugins.json">
          <p>The plugin jars <code>importPlugin</code> knows</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="packages.json">
          <p>The plugins chosen per device on its configuration page</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>{'<'}file{'>'}.csv</code></>}>
          <p>A training or validation csv picked from elsewhere, copied in so the model can find it again</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>.{'<'}name{'>'}-to-label.csv.next</code></>}>
          <p>A queue being written; it replaces <code>{'<'}name{'>'}-to-label.csv</code> when complete</p>
          <p><Label>Tracked in git:</Label> no</p>
        </Entry>
        <Entry name="pluginDir/runs.jsonl">
          <p>The sandbox's last 20 runs, one line each: when it began (UTC), how long it took, whether it finished, a failed one's first error and what it used; Recent runs shows them. Not shipped in the packaged app</p>
          <p><Label>Tracked in git:</Label> no (this machine's runs)</p>
        </Entry>
        <Entry name="pluginDir/*.jar">
          <p>Package jars, opened by scripts with <code>initMod("x.jar")</code>; jars fetched from the Vektor server land here</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="pluginDir/*.jar.source.json">
          <p>Where a fetched jar came from: download URL, website page, version, fetch time; <code>repo</code> and <code>sha</code> for a jar from GitHub</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="github.json">
          <p>The GitHub repositories package jars are looked for in (<code>repos</code>, default <code>samging/jar-jar</code>) and an optional <code>token</code> for private ones; written on first use</p>
          <p><Label>Tracked in git:</Label> no (it may hold a token)</p>
        </Entry>
        <Entry name="pluginDir/.incoming/">
          <p>A downloaded jar while it is checked; removed when it fails the check</p>
          <p><Label>Tracked in git:</Label> no</p>
        </Entry>
        <Entry name="pluginDir/collections.json">
          <p>The package collections: name and member jars</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="pluginDir/*.jar.package.json">
          <p>Metadata written beside a jar that ships none (or over the jar's own): config files, env, Java, entry class, tests</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="pluginDir/*.jar.tests.json">
          <p>The last test run of that package: each test's input, answer, pass/fail</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>pluginDir/config/{'<'}jar{'>'}/</code></>}>
          <p>The configuration files a package reads: its templates are written here, the package resolves them as resources</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>env/{'<'}env{'>'}/groups.json</code></>}>
          <p>The model groups of that env: name, models, icon</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>env/{'<'}env{'>'}/{'<'}group{'>'}.sessions.log</code></>}>
          <p>What the swarm of that group was asked and answered; when one of its models keeps no texts (<code>"keepTexts": false</code>), each text's length instead of the text, as in that model's own log and in the swarm's console lines. Its other models then log the texts the group asks them the same way, in their <code>sessions.log</code> and console lines; a text asked of one of them directly is logged as its own <code>module.json</code> says</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="pluginDir/*.jar.sessions.log">
          <p>When every session of that package was opened, asked and closed, with the length of each text and answer instead of the text itself. <code>VEKTOR_LOG_TEXTS=on</code> in the environment logs the texts too</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="models/intents/modules.json">
          <p>The registry of the models: each name and the folder under <code>models/intents/</code> it lives in</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/model.onnx</code></>}>
          <p>An exported model</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/dropped.csv</code></>}>
          <p>The rows a build dropped, and why (only for a model that keeps texts)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/icon.{'<'}ext{'>'}</code></>}>
          <p>An uploaded icon (<strong>Upload image</strong> on the About tab)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/module.json</code></>}>
          <p>Its manifest: encoder, dimensions, labels; its version and what made it (<code>kind</code>: build, fine-tune, calibration, rollback; <code>parentVersion</code>, <code>fineTunedOn</code>), the rows per label it learned from (<code>dataRows</code>, <code>fineTunedRows</code>, for the model card), the <code>temperature</code> folded into its last layer, and the mean of its training features (<code>featureMean</code>, base64 floats, for a fine-tune without the data; not kept when <code>keepTexts</code> is false)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/metrics.json</code></>}>
          <p>One validation entry per build, fine-tune, calibration, validation or rollback (tables and charts read this)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/guide.md</code></>}>
          <p>The model's guide, its <strong>Guide</strong> tab, published with it; between its two <code>amie:model-card</code> marker lines the <a href="modelsFurther-using-a-model.html#the-model-card">model card</a>, written again after every run</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/versions/v{'<'}N{'>'}/</code></>}>
          <p>The ten heads before the current one: <code>model.onnx</code>, <code>module.json</code> and <code>run.json</code> (the run it was scored with), for <code>rollback</code></p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/serving.json</code></>}>
          <p>Host, port, path, methods, listening, the min score and fallback label when set, and who may ask when set (<code>apiKey</code>, <code>cors</code>, <code>maxBodyBytes</code>, <code>rateLimitPerMinute</code>: <a href="servingModels.html#who-may-ask-and-how-much">Serving a model</a>); an <code>apiKey</code> written <code>$ENV:NAME</code> is read from there when a request comes</p>
          <p><Label>Tracked in git:</Label> yes (with a key set it holds the key, so keep the tracked seed's keyless)</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/incoming.jsonl</code></>}>
          <p>Requests the served model received</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/access.log</code> (<code>access.1.log</code>)</>}>
          <p>One line per request its listener answered, whatever the status (time, request id, client, method, path without query, status, ms, text length, bytes, outcome; never a text), and its start and stop lines; moved to <code>access.1.log</code> past 2 MB (<a href="servingModels.html">Serving a model</a>)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>templates/{'<'}id{'>'}.kts</code>, <code>templates/{'<'}id{'>'}.json</code></>}>
          <p>The sandbox's <a href="gettingStarted-templates-and-the.html">script templates</a>: the code, and its name, about, tags, source, env, lines, what it opens, times and loads; <code>.seeded</code> marks the first seeding done</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/plots/*.png</code></>}>
          <p>The metrics plots (per run: scores, confusion, and for runs that kept them how the heads learned and the calibration; across runs; from the sessions), drawn again when <code>metrics.json</code> changes or when an older version of the app drew them (<code>plots/.style</code> says which style did); <code>compare.png</code> is the last comparison of a kept head with the current one (<strong>Compare</strong> under Versions), drawn by each comparison</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/sessions.log</code></>}>
          <p>What every session of that model was asked and answered (open, run, error, close lines); for a model with <code>"keepTexts": false</code> in its <code>module.json</code> (built with <code>buildOptions(keepTexts = false)</code>, like the model site's) each text's length instead of the text</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>env/{'<'}name{'>'}/env.lock.json</code></>}>
          <p>What a script environment has imported</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="env/caches/">
          <p>Maven downloads</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="sample-intents.csv">
          <p>45 <code>text,label</code> rows over greeting / lights / weather, written on first start for trying New model and Validate</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name={<><code>{'<'}name{'>'}-to-label.csv</code></>}>
          <p>The model's queue: the texts it is least sure about (<code>textsToLabel</code>), the answers corrected on the Try line, and the unsure answers of a batch pasted there (<code>queueGuesses</code>), with its guess beside the label column. Renamed with the model, deleted when the model is destroyed</p>
          <p><Label>Tracked in git:</Label> <strong>no</strong></p>
        </Entry>
        <Entry name={<><code>cache/embeddings/{'<'}encoder{'>'}-{'<'}hash{'>'}/vectors.bin</code>, <code>encoder.txt</code></>}>
          <p>The sentence vector of every text embedded so far, keyed by the SHA-256 of the text (not the text), one store per encoder (<code>encoder.txt</code> names it); started again past 512 MB; nothing a model that keeps no texts embeds goes in (its builds, fine-tunes, calibrations and comparisons); <code>embeddingCache.clear()</code> empties it</p>
          <p><Label>Tracked in git:</Label> <strong>no</strong></p>
        </Entry>
        <Entry name="relations.json">
          <p>Which test file belongs to which training file (<code>relate</code>)</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="componentSettings.json">
          <p>Configured devices</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="databases.json">
          <p>The Postgres connections a script opens with <code>database("name")</code>: url, user, password (any of them written <code>$ENV:NAME</code> reads an environment variable, or that line of a bundle's <code>secrets.env</code>), written with a <code>main</code> entry on first use</p>
          <p><Label>Tracked in git:</Label> <strong>no</strong></p>
        </Entry>
        <Entry name="backend.json">
          <p>Vektor backend, website and S3 service addresses</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="keycloak.json">
          <p>Keycloak server, realm, client id and <strong>secret</strong></p>
          <p><Label>Tracked in git:</Label> <strong>no</strong></p>
        </Entry>
        <Entry name="session.json">
          <p>The signed-in session (access, refresh and id tokens)</p>
          <p><Label>Tracked in git:</Label> <strong>no</strong></p>
        </Entry>
        <Entry name="settings.json">
          <p>The UI scale, where the sandbox's tool windows stand and how big they are, whether the Models page's sidebar shows, whether the first steps over the Models tab were dismissed (<code>firstStepsHidden</code>), the editor's text size (<code>editorFontSize</code>) and re-indent on Enter (<code>reindentOnEnter</code>) and Run details (<code>runDetails</code>); written at the first change</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
        <Entry name="logs.txt">
          <p>Everything the console showed, every level; past 20 MB it moves to <code>logs.1.txt</code> (replacing the one before), so two files are kept</p>
          <p><Label>Tracked in git:</Label> yes</p>
        </Entry>
      </Section>
    </>
  );
}
