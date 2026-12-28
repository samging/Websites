import { Code, CodeBox, Entry, Section } from "../../components/index.js";

export const title = "Training a model";
export const description = "A model of your own, trained from a CSV file of labeled texts";

/** The sections the side menu lists under the page */
export const sections = [
  ["train-data-redirect", "The data"],
  ["train-program-redirect", "The program"],
  ["train-run-redirect", "Run it"],
];

export default function ExampleTraining() {
  return (
    <>
      <Section id="example-training-a-model-top">
        <h1 id="page-example-training-a-model">Training a model</h1>
        <p>A model of your own, trained from a CSV file of labeled texts: here a home assistant's intents, <code>lights</code>, <code>weather</code> and <code>music</code>. One run trains it into the AMP folder; after that it opens by its name, like any model.</p>
      </Section>

      <Section id="train-data-redirect">
        <h2 id="the-data">The data</h2>
        <p>The build is <a href="firstRun.html">First program</a>'s Kotlin one, named <code>train-intents</code>. The data is <code>intents.csv</code> beside it: a text and its label on each line, 12 texts for each label.</p>
        <CodeBox label="intents.csv">
          <Code>{`text,label
turn on the lights,lights
switch the lights off,lights
dim the living room lamp,lights
make it brighter in here,lights
lights off in the bedroom,lights
can you turn the kitchen light on,lights
set the lights to fifty percent,lights
it's too dark in here,lights
kill the lights,lights
turn off every lamp,lights
brighten the hallway,lights
lights on please,lights
what's the weather today,weather
will it rain tomorrow,weather
how cold is it outside,weather
do I need an umbrella,weather
what's the forecast for the weekend,weather
is it going to snow,weather
how hot will it get this afternoon,weather
is it windy out,weather
weather in Paris,weather
will it be sunny on Saturday,weather
what's the temperature right now,weather
any storms coming tonight,weather
play some music,music
put on some jazz,music
skip this song,music
play my running playlist,music
turn the volume up,music
pause the music,music
play something relaxing,music
next track,music
I want to hear the Beatles,music
stop the song,music
play the radio,music
shuffle my favorites,music`}</Code>
        </CodeBox>
        <p>Training needs the BERT encoder the models are built on, BAAI/bge-base-en as ONNX (about 420 MB), in <code>AMP/models/bert/bge</code>. The amie pilot app's AMP folder has it; <code>AMIE_MODELS_DIR</code> names another folder that holds it.</p>
      </Section>

      <Section id="train-program-redirect">
        <h2 id="the-program">The program</h2>
        <CodeBox label="Main.kt">
          <Code lang="kotlin">{`package demo

import java.io.File
import vektor.withInterpreter
import vektor.withInterpreterOpen

fun main() {
    // Train: read the labeled file, check it, build the model into AMP/models/intents/home
    val report = withInterpreter {
        val data = source(File("intents.csv").absolutePath)
        check(checkData(data)) { "intents.csv can't be trained on: AMP/logs.txt says why" }
        modelBuilder("home", data)
        validateMetrics("home")
    }
    println("accuracy %.2f, macro F1 %.2f on the rows held out".format(report.accuracy, report.macroF1))

    // Use: the model is in the AMP folder now, opened by its name like any other
    withInterpreterOpen("home").use { model ->
        for (text in listOf("turn the lamp off", "is it going to be cold tonight", "play some rock")) {
            println("$text -> \${model.predict(text)}")
        }
    }
}`}</Code>
        </CodeBox>
        <Entry name="source(path)">
          <p>Reads the CSV file and finds which column is the text and which the label, from the header.</p>
        </Entry>
        <Entry name="checkData(data)">
          <p>Checks the data without training: it prints what it would clean, drop or refuse, and is false when a build couldn't start.</p>
        </Entry>
        <Entry name={<>modelBuilder("home", data)</>}>
          <p>Trains. It turns each text into a vector with the encoder, trains a small classifier on the vectors, scores it on rows it held back, and writes the model to <code>AMP/models/intents/home</code>. The model is 84 KB: the encoder isn't copied into it.</p>
        </Entry>
        <Entry name={<>validateMetrics("home")</>}>
          <p>The scores the build stored: accuracy, and macro F1, the F1 score averaged over the labels.</p>
        </Entry>
        <Entry name={<><code>withInterpreterOpen("home").use {'{'} ... {'}'}</code></>}>
          <p>Opens the new model by its name, and closes it at the end of the block. <code>predict</code> gives the one best label.</p>
        </Entry>
      </Section>

      <Section id="train-run-redirect">
        <h2 id="run-it">Run it</h2>
        <p>It uses the app's own AMP folder, the one the <code>vektor</code> command uses; <code>AMIE_AMP_DIR=/path/to/AMP</code> in the environment names another.</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5]}>{`gradle run -q
accuracy 1.00, macro F1 1.00 on the rows held out
turn the lamp off -> lights
is it going to be cold tonight -> weather
play some rock -> music`}</Code>
        </CodeBox>
        <p>None of the three questions is in the data. The scores come from 6 of the 36 rows, the ones held back: too few to trust much. With more rows the scores mean more; <a href="libraryApiMetrics.html">API: metrics</a> has the rest of what a build stores.</p>
        <p>Run it again and the model is built again, as the next version: the earlier one is kept, and <code>rollback</code> brings it back (<a href="libraryApiBuilds.html">API: builds and versions</a>).</p>
      </Section>
    </>
  );
}
