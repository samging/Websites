import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "Getting Started";

/** The sections the side menu lists under the page */
export const sections = [
  ["script-files", "Script Files"],
  ["train-model", "Train model"],
  ["list-built-models", "List built models"],
  ["teach-more", "Teach it more"],
];

export default function GettingStartedScriptsInFiles() {
  return (
    <>
      <Section>
        <h1 id="getting-started-2">Getting Started</h1>
      </Section>

      <Section>
        <h2 id="script-files">Scripts in files</h2>
        <p>A file of script runs as <code>main.kts</code>, with the same API in scope and nothing to import:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin" file="label.kts">{`val m = initMod("intents")
val lines = generateSequence { input() }
lines.forEach { log("\${m.predict(it)}\\t$it") }`}</Code>
        </CodeBox>
        <p><code>input()</code> reads standard input a line at a time, until it ends.</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 3]}>{`printf 'lights off\\nis it raining\\n' | vektor label.kts
lights	lights off
weather	is it raining`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 3]}>{`printf 'lights off\\nis it raining\\n' | vektor label.kts
lights	lights off
weather	is it raining`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2, 3]}>{`"lights off", "is it raining" | vektor label.kts
lights	lights off
weather	is it raining`}</Code>
          </When>
        </CodeBox>
        <p>The forms of a run:</p>
        <Entry name="vektor label.kts">
          <p>Runs the file</p>
        </Entry>
        <Entry name="vektor label.kts a b">
          <p>With arguments, read as <code>System.getProperty("amie.args")</code>, one a line</p>
        </Entry>
        <Entry name={<>vektor -c 'log(initMod("intents").predict("hi"))'</>}>
          <p>Runs the code given</p>
        </Entry>
        <Entry name="vektor -i label.kts">
          <p>Runs it, then opens the prompt with its models still open and its values defined</p>
        </Entry>
        <Entry name="vektor -e prod label.kts">
          <p>In the env <code>prod</code>, over the one the script names</p>
        </Entry>
        <Entry name="vektor -v label.kts">
          <p>With the internal lines: the env sourcing, a build's phases, what the run used</p>
        </Entry>
        <Entry name="vektor run label.kts">
          <p>The same as the bare file</p>
        </Entry>
        <Entry name="vektor new reader">
          <p>A project: <code>AMP/projects/reader</code>, a group of templates run in order in an env named <code>reader</code> (<a href="gettingStarted-templates-and-the.html#projects">Templates grouped into a project</a>)</p>
        </Entry>
        <Entry name="vektor run reader">
          <p>Runs the project by its name, as a starter or a template by its title</p>
        </Entry>
        <p>Standard output carries the console, standard error the errors, with the script's line in front:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 4]}>{`vektor bad.kts
main.kts:2:5: Unresolved reference: initMode
echo $?
1`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 4]}>{`vektor bad.kts
main.kts:2:5: Unresolved reference: initMode
echo $?
1`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2, 4]}>{`vektor bad.kts
main.kts:2:5: Unresolved reference: initMode
$LASTEXITCODE
1`}</Code>
          </When>
        </CodeBox>
        <p>The exit code is 0 when the script finished, 1 when it failed, and 2 for a command line Vektor can't read. A script that leaves a model serving keeps the process up until Ctrl-C.</p>
        <p><code>-i</code> is the way to work on a script: run it, then poke at what it built from the prompt, and <code>:load</code> runs a file into the prompt the same way without leaving.</p>
      </Section>

      <Section>
        <h2 id="train-model">Train a model</h2>
        <p>An intent model is trained from a csv with a text column and a label column, whatever they are called. A handful of rows for each label is enough to start; more rows make a better model.</p>
        <CodeBox label="CSV">
          <Code>{`text,label
turn the lights on,lights
switch off the kitchen light,lights
lights out please,lights
is it going to rain,weather
what's the weather like today,weather
will it be sunny tomorrow,weather
hello there,greeting
good morning,greeting
hi how are you,greeting`}</Code>
        </CodeBox>
        <p>The command does the whole thing and prints the validation:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5, 6, 7]}>{`vektor model build intents.csv --name intents
Building intents: embedding 9 rows, training, exporting
accuracy 1.00  macro F1 1.00
label     precision  recall  f1  support
greeting  1.00       1.00    1.00  3
lights    1.00       1.00    1.00  3
weather   1.00       1.00    1.00  3`}</Code>
        </CodeBox>
        <p>The model is in <code>AMP/models/intents/intents</code>, ready for <code>initMod("intents")</code>. Validated on a split of its own rows by default, it validates on a test file instead with <code>--test test.csv</code>.</p>
        <p>The same build as script, which is what the command runs for you. <code>intents.csv</code> stands for your own file: <code>source()</code> finds it as given, relative to the folder Vektor was started in, then in <code>AMP/</code>, then in <code>AMP/pluginDir/</code>. A new AMP folder has <code>sample-intents.csv</code> to try.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val train = source("intents.csv")
relate(train, "intents-test.csv")
val built = modelBuilder("intents", train)
built.modelStatus()`}</Code>
        </CodeBox>
        <ul>
          <li><code>source</code> finds the text and label columns</li>
          <li><code>relate</code> is optional: a test file to validate on</li>
          <li><code>modelBuilder</code> embeds the texts with BERT, trains a small head and exports it as ONNX</li>
          <li><code>modelStatus()</code> prints precision, recall and F1 for each label</li>
        </ul>
        <p>A file named in a script is looked up as given, then in the AMP folder, then in <code>AMP/pluginDir</code>.</p>
        <p><code>log(source("x.csv"))</code>, <code>logInfo(source("x.csv"))</code> or <code>source("x.csv").info()</code> shows what a file holds before a model trains on it, laid out as pandas' <code>df.info()</code>: each column with how many rows fill it, its type and whether Vektor reads it as the text or the label, then the labels with their rows. No <code>!!</code> is needed: a file that wasn't found prints a line saying so.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> log(source("demo.csv"))
<class 'DataSource'> demo.csv
RangeIndex: 5 entries, 0 to 4
Data columns (total 4 columns):
 #   Column  Non-Null Count  Dtype    Role
---  ------  --------------  -----    ----
 0   id      5 non-null      int64
 1   text    5 non-null      object   text
 2   label   5 non-null      object   label
 3   score   4 non-null      float64
dtypes: float64(1), int64(1), object(2)
file size: 135 bytes
labels (3): greet 2, bye 2, time 1`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h3 id="list-built-models">Look at what was built</h3>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2]}>{`vektor model list
intent    intents    3 labels    v1
vektor model validate intents
vektor model metric intents --last
vektor model info intents
vektor model remove intents`}</Code>
        </CodeBox>
        <p><code>validate</code> prints the stored validation again; <code>info</code> the labels, the encoder, the version, how it was trained, the groups it is in and where it is served, if anywhere. In script, <code>validateMetrics("intents")</code>, <code>confusionMatrix("intents")</code> and <code>mistakes("intents")</code> show the same as tables.</p>
      </Section>

      <Section>
        <h3 id="teach-more">Teach it more</h3>
        <p>A trained model learns from new rows without starting over. Rows of labels it knows correct it, a label it doesn't know gets an output of its own, and what it knew is replayed so it keeps it. The model before stays as a version.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> fineTune("intents", source("more.csv"))
>>> versions("intents")
>>> rollback("intents", 1)`}</Code>
        </CodeBox>
        <p><code>buildOptions</code> opens the rest: your own head architectures, cross-validation over folds, calibration so the scores mean what they say, and a search over candidates. <code>:api buildOptions</code> lists what it takes.</p>
      </Section>
    </>
  );
}
