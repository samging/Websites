import { Code, CodeBox, Entry, Section, Table, When } from "../../components/index.js";

export const title = "Getting Started";

/** The sections the side menu lists under the page */
export const sections = [
  ["getting-started", "CLI commands"],
  ["what-is-vektor", "What is Vektor"],
  ["install-dry-run", "Install and Run"],
  ["amp-data-folder", "App Data folder"],
  ["first-run", "First run"],
  ["prompt", "Prompt"],
  ["prompt-arguments", "Prompt arguments"],
  ["first-script", "First Script"],
  ["ask-model", "Ask model"],
  ["confidence-gate", "Confidence gate"],
  ["model-for-block", "A model for one block"],
];

export default function GettingStarted() {
  return (
    <>
      <Section>
        <h1 id="getting-started">Getting Started</h1>
        <p>An interpreter for scripts that train, ask and serve intent models, from the first line at the prompt to a model served over HTTP, one chapter at a time. Every example runs as it is written.</p>
      </Section>

      <Section>
        <h3 id="what-is-vektor">What Vektor is</h3>
        <p>Vektor trains small intent models on your own labeled text, runs them, groups them, serves them over HTTP and scripts all of it in Kotlin. A script is <code>main.kts</code>, and the functions it calls (<code>initModel</code>, <code>modelBuilder</code>, <code>group</code>, <code>database</code>, <code>log</code> and the rest) are in scope with nothing to import.</p>
        <p>It works the way the Python interpreter does: a prompt where each line runs as you type it, script files, <code>-c</code> for a line of code, and a command for every feature. Everything a script makes lives in one folder, the AMP, so a model built by one script is there for the next, and a package added at the command line opens in a script.</p>
        <p>It is a library too. The runtime under the interpreter is published as <code>org.vektor:vektor-runtime</code>, and a Java or any JVM program opens the same models through <code>withInterpreter</code>, with no script and no prompt: see <a href="gettingStarted-use-it-as.html#use-as-library">Use it as a library</a>.</p>
        <p>Vektor is open source under the Apache License 2.0, so a program that uses it can be closed source. The full text is the LICENSE file at the root of the repository; <code>vektor --version</code> says so too.</p>
      </Section>

      <Section>
        <h3 id="install-dry-run">Install and the first run</h3>
        <p>The install script builds the interpreter and puts it on the PATH: the distribution under <code>~/.local/lib/vektor</code>, and <code>~/.local/bin/vektor</code> linked to it. An install of an earlier version is replaced. It runs on a Mac and on Linux; on Windows, install a JDK 25 and the Gradle wrapper builds Vektor, as the Windows tab shows.</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 3]}>{`curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh | bash
Building vektor...
Installed vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Mac OS X aarch64 at /Users/me/.local/bin/vektor`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 3]}>{`curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh | bash
Building vektor...
Installed vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Linux amd64 at /home/me/.local/bin/vektor`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`git clone https://github.com/samging/AmieCli.git
git clone https://github.com/samging/AmieConversion.git
cd AmieConversion
git checkout (Get-Content ..\\AmieCli\\vektor\\AmieConversion.commit)
cd kotlin
.\\gradlew.bat publishToMavenLocal
cd ..\\..\\AmieCli
.\\gradlew.bat :vektor:installDist`}</Code>
          </When>
        </CodeBox>
        <p><code>--prefix /usr/local</code> installs it for every user (build as yourself first, then <code>sudo</code> it with <code>--no-build</code>); <code>--uninstall</code> takes it out again. A JDK 25 is needed, to run as well as to build, and <code>vektor</code> finds one on its own: <code>VEKTOR_JAVA_HOME</code>, <code>JAVA_HOME</code> when it is one, the Mac's <code>java_home</code>, Homebrew's <code>openjdk@25</code>, sdkman's, <code>/usr/lib/jvm</code>, or one Gradle downloaded.</p>
        <p>On Windows there is no install script: <a href="install.html">Install</a> has the steps, and everything else about installing.</p>
        <p>The script also fetches the converters <code>initModelOptimized</code> uses. <code>--envs</code> installs them too, about 1.3 GB (1.9 GB on a Mac): <a href="install.html#converters">The converters</a>.</p>
        <p>From the checkout, the launcher at the root of the repository runs it without installing (on a Mac and Linux; on Windows, <code>vektor.bat</code> of the build), building it the first time and again whenever the sources changed:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 3]}>{`./vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Mac OS X aarch64
License Apache-2.0: Apache License, Version 2.0 <https://www.apache.org/licenses/LICENSE-2.0>. There is no warranty.`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 3]}>{`./vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Linux amd64
License Apache-2.0: Apache License, Version 2.0 <https://www.apache.org/licenses/LICENSE-2.0>. There is no warranty.`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2, 3]}>{`vektor\\build\\install\\vektor\\bin\\vektor.bat --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Windows 11 amd64
License Apache-2.0: Apache License, Version 2.0 <https://www.apache.org/licenses/LICENSE-2.0>. There is no warranty.`}</Code>
          </When>
        </CodeBox>
        <p>Built by hand, <code>./gradlew :vektor:installDist</code> at the repository root leaves it in <code>vektor/build/install/vektor</code>, the folder the install script copies. The rest of this book writes <code>vektor</code> for any of these.</p>
      </Section>

      <Section>
        <h3 id="amp-data-folder">The AMP folder</h3>
        <p>Everything Vektor knows is in one folder, the AMP: models, envs, packages, templates, the log. By default:</p>
        <Table>
          <thead>
            <tr><th>Where</th><th>Folder</th></tr>
          </thead>
          <tbody>
            <tr><td>macOS</td><td><code>~/Library/Application Support/Vektor/AMP</code></td></tr>
            <tr><td>Windows</td><td><code>%APPDATA%\Vektor\AMP</code></td></tr>
            <tr><td>Elsewhere</td><td><code>~/.local/share/vektor/AMP</code></td></tr>
          </tbody>
        </Table>
        <p>Another folder is one option away: <code>vektor --amp ~/scratch/amp</code>, or the environment variable <code>VEKTOR_AMP_DIR</code>. A folder that doesn't exist yet is made, empty, which is a fine way to try things without touching the default one. The main menu says which AMP is in use.</p>
        <p>Intent models train on a BERT encoder, read from <code>AMP/models/bert</code>, or from the folder <code>VEKTOR_MODELS_DIR</code> names. When neither has it, the first intent model you build or open downloads it (<a href="https://huggingface.co/BAAI/bge-base-en-v1.5">BAAI/bge-base-en-v1.5</a>, 416 MB, once). <code>VEKTOR_ENCODER_DOWNLOAD=no</code> downloads nothing and says where to put it.</p>
      </Section>

      <Section>
        <h3 id="first-run">The first run</h3>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Mac OS X aarch64
:help  :ui  :api  :docs  :quit
>>> log("hello")
hello
>>> :quit`}</Code>
        </CodeBox>
        <p><code>vektor -h</code> prints the whole command line, and every command prints its own help with <code>--help</code>.</p>
      </Section>

      <Section>
        <h3 id="prompt">The prompt</h3>
        <p>At the prompt each line is a piece of script, run in one interpreter kept from line to line. What a line defines (a <code>val</code>, a <code>fun</code>, a <code>class</code>, an <code>import</code>) is there for the lines after it. The value a line ends with is printed.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val texts = listOf("turn the lights on", "is it raining")
>>> texts.size
2
>>> fun shout(s: String) = s.uppercase() + "!"
>>> shout(texts.first())
TURN THE LIGHTS ON!`}</Code>
        </CodeBox>
        <p>A line that isn't whole waits at <code>...</code> for the rest. A block whose brackets are closed is sent by a blank line, so a <code>for</code> or a function over several lines goes in as one piece:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> for (t in texts) {
...     log(t.length)
... }
...
18
13`}</Code>
        </CodeBox>
        <p>Lines are edited and recalled with the arrow keys, and the history lives in <code>~/.vektor_history</code> between runs. Ctrl-C stops the line that is running, or drops the block being typed. Ctrl-D leaves, as <code>:quit</code> does.</p>
      </Section>

      <Section>
        <h3 id="prompt-arguments">The prompt's own commands</h3>
        <p>A line that starts with a colon is for the prompt itself, not the script:</p>
        <Entry name=":help">
          <p>These commands</p>
        </Entry>
        <Entry name=":api [word]">
          <p>The script's functions, with the word in their name or description: <code>:api group</code></p>
        </Entry>
        <Entry name=":docs">
          <p>This book, in the browser</p>
        </Entry>
        <Entry name=":env [name]">
          <p>The env the lines run in; with a name, that env from now on</p>
        </Entry>
        <Entry name=":load file.kts">
          <p>Runs the file's lines here, so what it defines stays</p>
        </Entry>
        <Entry name=":session">
          <p>Every open session: models, groups, packages, templates in the background</p>
        </Entry>
        <Entry name=":config [x.jar]">
          <p>Package config files: every jar's and whether each is filled in, or one jar's keys; <code>key=value</code> sets keys; <code>:config --help</code> lists all of it</p>
        </Entry>
        <Entry name=":setup x.jar">
          <p>Asks for each config key of the jar with its hint; Enter keeps a value</p>
        </Entry>
        <Entry name=":terminate x">
          <p>Closes the session named x, or <code>#id</code>; <code>:terminate all</code> closes every one</p>
        </Entry>
        <Entry name=":runs">
          <p>The recorded runs of <code>main.kts</code>, <code>AMP/pluginDir/runs.jsonl</code></p>
        </Entry>
        <Entry name=":reset">
          <p>Forgets what the lines typed here defined</p>
        </Entry>
        <Entry name=":clear">
          <p>Clears the screen</p>
        </Entry>
        <Entry name=":quit">
          <p>Leaves; <code>:exit</code>, <code>:q</code> and Ctrl-D do too</p>
        </Entry>
        <p><code>help</code>, <code>help(group)</code>, <code>quit</code> and <code>exit</code> work without the colon too, with or without the parentheses, as they do at Python's prompt. A line that starts with <code>vektor</code> and a space is Vektor's own command line, run right here: <code>vektor env new prod</code>, <code>vektor model list</code>, <code>vektor hf search bert</code>. On a terminal the banner is in the pride flag's colors, the commands and the prompt have a color each and errors are red; a piped output or <code>NO_COLOR</code> in the environment leaves everything plain.</p>
        <p><code>:api</code> is the fastest way to find a function. The description of each comes from the list the script API is generated from, so what it says is what the function does:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> :api vote
fun group(name: String): ModelSwarm
    The models of a group opened together: predict is the best score across them, vote the label most give, ...`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h3 id="first-script">The first lines of script</h3>
        <p>The console has levels. <code>log</code> and <code>info</code> are the script's own output, <code>data</code> is what it produced, <code>error</code> is a problem. Internal lines, the engine's own, are hidden unless Vektor runs with <code>-v</code>.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> log("hello from vektor")
hello from vektor
>>> data(mapOf("lights" to 0.9f, "weather" to 0.1f))
lights: 0.9
weather: 0.1
>>> error("how a problem looks")
how a problem looks`}</Code>
        </CodeBox>
        <p>Errors go to standard error, everything else to standard output, so a script's results can be piped and its complaints still reach the terminal. Every line also goes to <code>AMP/logs.txt</code>.</p>
        <p>What ONNX Runtime, PyTorch and the other native libraries print themselves stays off the terminal: it goes to <code>AMP/logs.txt</code>, and <code>-v</code> shows it as <code>native: …</code>. A conversion's steps are lines like any other: <code>converting tinycls: 1/2 export onnx -{'>'} pt2</code>.</p>
      </Section>

      <Section>
        <h3 id="ask-model">Ask a model</h3>
        <p>A model is opened by name with <code>initModel</code>, which gives a session: one per model, kept open until it is closed. Every session answers through the same three calls.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val m = initModel("intents")
>>> m.predict("switch off the kitchen light") lights
>>> m.scores("is it going to rain")
{weather=0.93, lights=0.04, greeting=0.03}
>>> m.answer("good morning")
greeting:0.97`}</Code>
        </CodeBox>
        <Entry name="predict(text)">
          <p>The best label, nothing else; throws when the model answers nothing</p>
        </Entry>
        <Entry name="scores(text)">
          <p>Every label with its score, best first, a <code>Map{'<'}String, Float{'>'}</code></p>
        </Entry>
        <Entry name="predictions(text)">
          <p>The answers as <code>Prediction(label, score)</code>, in the model's order</p>
        </Entry>
        <Entry name={<><code>inference(text)</code>, <code>run(text)</code></>}>
          <p>The raw lines the model answers, <code>label:score</code></p>
        </Entry>
        <Entry name="answer(text)">
          <p>The first raw answer as it came, or null</p>
        </Entry>
        <p>Each call runs the model once, so ask once and keep the result. The chapter on models trains the <code>intents</code> model these lines use.</p>
      </Section>

      <Section>
        <h3 id="confidence-gate">A confidence gate</h3>
        <p>The scores let a script say "not sure" instead of guessing:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val threshold = 0.5f 
>>> for (text in listOf("turn the lights on", "asdf qwerty")) {
...     val (label, score) = m.scores(text).entries.first()
...     if (score < threshold) log("$text: not sure ($label \${"%.2f".format(score)})")
...     else log("$text: $label \${"%.2f".format(score)}")
... }
turn the lights on: lights 0.97
asdf qwerty: not sure (greeting 0.41)`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h3 id="model-for-block">A model for one block</h3>
        <p><code>sessionMod</code> gives a snapshot of a model's head, kept in memory and gone when the block ends. Inside the block its functions need no name in front, and the block's last value is what the call returns:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val answers = sessionMod("intents") {
...     listOf("hello there", "lights off").map { predict(it) }
... }
>>> answers
greeting
lights`}</Code>
        </CodeBox>
      </Section>
    </>
  );
}
