import { Code, CodeBox, Entry, Label, Section, Table } from "../../components/index.js";

export const title = "Models and metrics";

/** The sections the side menu lists under the page */
export const sections = [
  ["building-one", "Building one"],
  ["before-training-the-preprocessor", "Before training: the preprocessor"],
  ["after-validating-what-the-scores-say", "After validating: what the scores say"],
  ["which-head-the-architecture-search", "Which head: the architecture search"],
  ["training-again", "Training again"],
  ["your-own-head", "Your own head"],
  ["against-memorising-regularisation-schedules-early-stopping", "Against memorising: regularisation, schedules, early stopping"],
  ["cross-validation-and-searching-heads", "Cross-validation and searching heads"],
  ["scores-you-can-trust-calibration", "Scores you can trust: calibration"],
  ["mistakes", "Mistakes"],
  ["the-embedding-cache", "The embedding cache"],
  ["fine-tuning-teaching-a-model-more", "Fine-tuning: teaching a model more"],
  ["versions-and-rollback", "Versions and rollback"],
  ["what-to-label-next", "What to label next"],
  ["validating-without-training", "Validating without training"],
  ["reading-the-metrics", "Reading the metrics"],
  ["in-the-console-as-tables", "In the console, as tables"],
  ["how-far-the-scores-hold", "How far the scores hold"],
  ["rows-it-learned-from", "Rows it learned from"],
];

export default function ModelsFurther() {
  return (
    <>
      <Section>
        <h1 id="models-and-metrics">Models and metrics</h1>
        <p>A model is an intent classifier: a small dense network trained on BERT embeddings of your texts. Everything about a model lives in <code>AMP/models/intents/{'<'}name{'>'}/</code>, so building, inspecting and serving one needs no account; only publishing does. A fresh checkout starts with a fixed <strong>dummy</strong> model (labels <code>greeting</code>, <code>lights</code>, <code>weather</code>) that is written when <code>AMP/models/intents</code> is empty, so <code>initModel("dummy")</code> and the Models page work before any training.</p>
      </Section>

      <Section>
        <h2 id="building-one">Building one</h2>
        <p>From the Models page: <strong>New model</strong>, pick the csv (or <strong>Sample data</strong>, <code>AMP/sample-intents.csv</code>), Build. From a script:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val train = readFile(File("intents.csv"))
relate(train, File("intents-test.csv"))
val model = modelBuilder("intents", train)
model.modelStatus()
model.modelChart()`}</Code>
        </CodeBox>
        <ul>
          <li><code>readFile</code> reads the file; the header names the columns, such as text, label or intent</li>
          <li>Without a file of your own, <code>dataset("house-commands")</code> in place of <code>readFile</code> downloads labeled texts people share in <a href="https://github.com/samging/VektorData">VektorData</a>, with their test rows related</li>
          <li><code>relate</code> is optional: it validates on that file instead of a 20% split</li>
          <li><code>modelStatus()</code> prints the validation table</li>
          <li><code>modelChart()</code> draws the bars, the history and the confusion matrix</li>
        </ul>
        <p><code>intents.csv</code> stands for your own file. <code>readFile()</code> finds it as given, relative to the folder Vektor was started in, then in <code>AMP/</code>, then in <code>AMP/pluginDir/</code>; an absolute path is taken as it is. A new AMP folder has <code>sample-intents.csv</code> (45 rows) to try, and a name that is not found is reported with the folders looked in and the csv files of AMP whose names come closest.</p>
        <p><code>modelBuilder</code> runs the <strong>preprocessor</strong> over the rows, embeds every text once, trains <strong>every candidate head</strong> on the same rows, keeps the best one by macro F1 on the validation rows, and exports it:</p>
        <Entry name="model.onnx">
          <p>The trained layers, written as ONNX (opset 13)</p>
        </Entry>
        <Entry name="module.json">
          <p>Encoder path, input and output sizes, pooling, the label list, the data file it was trained on</p>
        </Entry>
        <Entry name="metrics.json">
          <p><strong>One entry per build</strong>: accuracy and macro F1 (with how far they hold, <a href="#how-far-the-scores-hold">below</a>), per-label precision / recall / F1 / support, the confusion matrix, warnings, what it was validated on</p>
        </Entry>
        <Entry name="serving.json">
          <p>Host, port, path, methods and whether it listens</p>
        </Entry>
        <Entry name="incoming.jsonl">
          <p>Every request the served model received</p>
        </Entry>
        <Entry name={<><code>versions/v{'<'}N{'>'}/</code></>}>
          <p>The heads it had before, with their <code>module.json</code> and scores: the ten newest, for a <a href="#versions-and-rollback">rollback</a></p>
        </Entry>
        <p>Accepted data shapes: a <code>DataSource</code> from <code>readFile(...)</code>, <code>List{'<'}Pair{'<'}text, label{'>'}{'>'}</code>, <code>Map{'<'}label, List{'<'}text{'>'}{'>'}</code>, or rows of <code>[text, …, label]</code>.</p>
      </Section>

      <Section>
        <h3 id="before-training-the-preprocessor">Before training: the preprocessor</h3>
        <p>Nothing is embedded before the rows are cleaned and checked. The preprocessor writes what it did to the console, in the lines that begin with <code>modelBuilder:</code>, and keeps them in the model's <code>metrics.json</code>. In order, it:</p>
        <ol>
          <li><strong>Cleans every row.</strong> Control characters go, runs of whitespace become one space, and the text and label are trimmed.</li>
          <li><strong>Unifies the labels' spelling.</strong> <code>Lights</code> and <code>lights</code> are one label. The more frequent spelling wins, and the console says <code>label 'Lights' read as 'lights'</code>.</li>
          <li><strong>Drops rows it can't learn from</strong>, each with its reason: an empty text, an empty label, a text with no letters or digits (<code>???</code>), a single character.</li>
          <li><strong>Drops repeats and conflicts.</strong> Of the same text twice under one label, one is kept. The same text under two labels keeps the label most of its rows have; with no majority all of them go, because no label can be trusted.</li>
          <li><strong>Measures what is left</strong>: rows and distinct texts per label, words per text, and how much the lengths vary.</li>
        </ol>
        <p>A build stops, with the reason in red and no model written, when the rows can't give a usable classifier:</p>
        <Table>
          <thead><tr><th>The console says</th><th>What to do</th></tr></thead>
          <tbody>
            <tr><td><code>no labeled rows at all</code></td><td>Check the names in the csv's header, or give rows of <code>[text, label]</code>, pairs or a map</td></tr>
            <tr><td><code>almost every row has its own label (…): the text and label columns are probably swapped</code></td><td>Swap the columns, or name them <code>text</code> and <code>label</code></td></tr>
            <tr><td><code>label '…' is 87 characters long, which looks like a text</code></td><td>The same</td></tr>
            <tr><td><code>a classifier needs at least 2 labels</code></td><td>Add rows of another label</td></tr>
            <tr><td><code>label 'x' has 3 rows after cleaning, at least 5 are needed to train and validate it</code></td><td>Add rows of that label, or leave the label out</td></tr>
            <tr><td><code>label 'x' has only 1 distinct text; the rest differ only in case or punctuation</code></td><td>Write different sentences for it, at least 3</td></tr>
            <tr><td><code>nothing is left after cleaning</code></td><td>Look at the dropped lines above it</td></tr>
            <tr><td><code>embeddings are nearly identical</code></td><td>Use texts that differ in more than a word: the encoder can't tell these apart</td></tr>
          </tbody>
        </Table>
        <p>Softer problems are <strong>warnings</strong>: they are printed, kept with the metrics, and training goes on. They are labels imbalanced more than 10 times, texts of under two words on average, texts longer than 1,000 characters (the encoder reads the first 512 tokens), many texts that differ only in case or punctuation, and texts that all have the same number of words.</p>
        <p><strong>Check before you build.</strong> <code>checkData</code> runs the preprocessor alone and says whether a build could start:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`checkData(readFile(File("messy.csv")))`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`checkData: 14 rows in, 10 kept, 4 dropped; 2 labels: lights 5, weather 5
checkData: label 'Lights' read as 'lights'
checkData: texts: 3.8 words on average, length spread 2 characters; 10 distinct texts
checkData: dropped 1 row: no letters or digits in the text · "???" (weather)
checkData: dropped 1 row: repeated row · "lamp on please" (lights)
checkData: dropped 2 rows: same text under 2 labels with no majority (lights, weather) · "dim the lamp" (lights) · "dim the lamp" (weather)
checkData: a build can start on these 10 rows`}</Code>
        </CodeBox>
        <ul>
          <li>The rows a build dropped are in <code>AMP/models/intents/{'<'}name{'>'}/dropped.csv</code>, with the reason, so you can fix them in your file</li>
          <li>A related test file is cleaned the same way. A test row whose text is also in the training rows is left out of the validation, and the console says how many were</li>
          <li><code>buildOptions(preprocess = false)</code> skips the cleaning; only basic checks of the rows run then</li>
          <li>For a model that keeps no texts, <code>buildOptions(keepTexts = false)</code>, the lines count the dropped rows without quoting them</li>
        </ul>
      </Section>

      <Section>
        <h3 id="after-validating-what-the-scores-say">After validating: what the scores say</h3>
        <p>Once the chosen head is validated, a few more lines are added to the warnings (printed, and kept with the build):</p>
        <Entry name="the validation has only 7 rows; its scores are rough">
          <p>Each row moves accuracy by a seventh; add rows or a test file before trusting a number</p>
        </Entry>
        <Entry name="labels with fewer than 2 validation rows: weather">
          <p>That label's precision and recall come from one row</p>
        </Entry>
        <Entry name="the head fits the training rows much better than the validation rows (0.99 vs 0.80): it memorises">
          <p>Overfitting: more varied rows, or a smaller head (<code>architecture(hidden = emptyList())</code>), would generalise better</p>
        </Entry>
        <Entry name="accuracy 0.62 is barely above always answering 'lights' (0.58)">
          <p>The head learned little beyond the majority label; the texts may not separate the labels</p>
        </Entry>
        <Entry name="label 'weather' is weak (F1 0.40); it is mostly taken for 'lights' (4 of 6 rows)">
          <p>The confusion matrix's worst row in a sentence; those two labels need more distinct examples</p>
        </Entry>
        <Entry name="3 of 48 validation rows repeat a training row (2 the same text, ignoring case and punctuation; 1 nearly the same to the encoder): scores on rows it learned from flatter it">
          <p>Those rows test what it remembers, not what it learned: <a href="#rows-it-learned-from">rows it learned from</a></p>
        </Entry>
        <p>Two more options help with awkward data: <code>buildOptions(balanceClasses = true)</code> weights the loss so every label counts the same, which lifts a rare label the head would otherwise learn last; <code>buildOptions(seed = 7)</code> changes the split, the initial weights and the shuffles (the same data and seed always give the same model, so a comparison between two runs is a comparison of the data or the options, not of luck).</p>
      </Section>

      <Section>
        <h3 id="which-head-the-architecture-search">Which head: the architecture search</h3>
        <p>On top of the encoder's 768 numbers per text sits a small head. By default four are trained on the same training rows and scored on the same validation rows, and the best macro F1 wins (ties: the better accuracy, then the smaller head):</p>
        <Table>
          <thead>
            <tr><th>Candidate</th><th>Head</th></tr>
          </thead>
          <tbody>
            <tr><td><code>linear</code></td><td><code>dense[768 -{'>'} labels] softmax</code></td></tr>
            <tr><td><code>dense[16]</code></td><td>one hidden layer of 16 relu units</td></tr>
            <tr><td><code>dense[32]</code></td><td>one of 32</td></tr>
            <tr><td><code>dense[64, 16]</code></td><td>two hidden layers</td></tr>
          </tbody>
        </Table>
        <p>As each head finishes the console shows its accuracy, macro F1, train accuracy, loss and parameter count, then its F1, precision and recall per label, then what the diagnostics make of it (memorising, barely above the majority label, a weak label and what it is taken for), and the Models page lists it under the build line at once. Once every head is in, one line ranks them (<code>compared 4 heads by macro F1: dense[16] 0.950 · dense[32] 0.912 …</code>) and <code>chosen: dense[16], the best macro F1 on the validation rows (next: dense[32] 0.912)</code> says which is kept. The chosen head is then validated once more on every validation row (the Validating phase), so what is stored, charted and exported is that head's own run. The comparison is kept with the build in <code>metrics.json</code> (<code>candidates</code>, with <code>perLabelF1</code> and <code>insights</code> per head; <strong>Heads compared</strong> on the Metrics tab) and in one line of the manifest (<code>search</code>, shown as <strong>heads tried</strong> under About → Training). Each candidate costs its epochs; on a few hundred rows the whole search takes seconds.</p>
      </Section>

      <Section>
        <h3 id="training-again">Training again</h3>
        <p><code>modelBuilder("intents", train)</code> with the name of a model that exists trains it again in place, which is how a model follows its data: add or fix rows in the csv and build under the same name. Nothing that runs on the old head is cut off: the session open on it and its listener each open the new head beside the old one, swap it in once their answers in flight are done, and close the old one after, under the same session id and on the same port (a script holding the session, a swarm over it or a client of the listener sees the old answers up to the swap and the new ones from it; <code>sessions.log</code> has a <code>swap</code> line, <code>access.log</code> too). The icon, the guide and the description (unless the build gives one) are kept, and <code>metrics.json</code> keeps every earlier run, so the runs show whether the new rows helped. Only a model that stops keeping texts closes its session instead, so no log goes on keeping them. A fine-tune and a rollback swap the same way. The Models page's <strong>Retrain</strong> does the same. The head it replaces is kept under <code>versions/</code> (<a href="#versions-and-rollback">Versions and rollback</a>); to add a label or a few corrections without training from scratch, <a href="#fine-tuning-teaching-a-model-more">fine-tune</a> instead.</p>
      </Section>

      <Section>
        <h3 id="your-own-head">Your own head</h3>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val options = buildOptions(
    candidates = listOf(
        architecture(hidden = listOf(32, 16), epochs = 200, learningRate = 0.005),
        architecture(hidden = emptyList(), epochs = 100),
        architecture(hidden = listOf(64), activation = "Tanh"),
    ),
    pickBy = "accuracy",
    validationFraction = 0.25,
)
val built = modelBuilder("intents", train, options)`}</Code>
        </CodeBox>
        <p><code>pickBy</code> is <code>"macroF1"</code> when you leave it out. <code>validationFraction</code> is how much is held out when there is no related test file.</p>
        <p><code>architecture(...)</code> takes the hidden layer widths (an empty list is a linear head), <code>epochs</code>, <code>batchSize</code>, <code>learningRate</code> and the hidden activation (<code>Relu</code> or <code>Tanh</code>); a wrong value is refused when the line runs, not after the embedding. One candidate means no comparison, just that head. The Models page's <strong>New model</strong> uses the defaults.</p>
      </Section>

      <Section>
        <h3 id="against-memorising-regularisation-schedules-early-stopping">Against memorising: regularisation, schedules, early stopping</h3>
        <p><code>architecture(...)</code> takes more than the layers. Every setting below is off unless it is given, so a head that leaves them out trains exactly as it always has:</p>
        <Entry name="weightDecay = 0.01">
          <p>AdamW's decoupled weight decay: every step pulls the weights (not the biases) a little towards zero</p>
          <p><Label>When it helps:</Label> The head memorises: its train accuracy is far above the validation's</p>
        </Entry>
        <Entry name="dropout = 0.2">
          <p>Switches off that share of the hidden units for each row while training; a linear head has none</p>
          <p><Label>When it helps:</Label> A wide head (<code>dense[128]</code>) on a few hundred rows</p>
        </Entry>
        <Entry name="labelSmoothing = 0.1">
          <p>Spreads that share of each target over every label, so the head is less sure of rows like its training rows</p>
          <p><Label>When it helps:</Label> Scores near 1.0 on everything, noisy labels</p>
        </Entry>
        <Entry name={<>schedule = "cosine"</>}>
          <p>The rate eases from its value down to a hundredth of it over the epochs (<code>"linear"</code> too; <code>"constant"</code> is the default)</p>
          <p><Label>When it helps:</Label> Long fits, a high starting rate</p>
        </Entry>
        <Entry name="warmupEpochs = 5">
          <p>The rate climbs to its value over the first epochs</p>
          <p><Label>When it helps:</Label> A high rate, a deep head</p>
        </Entry>
        <Entry name="patience = 10">
          <p>Early stopping: a tenth of the training rows is put aside, the fit stops once their loss hasn't improved for 10 epochs, and the best epoch's weights are kept</p>
          <p><Label>When it helps:</Label> You don't know how many epochs are enough</p>
        </Entry>
        <Entry name={<>name = "wide"</>}>
          <p>Your name for the head in the console and the charts</p>
          <p><Label>When it helps:</Label> A search with many similar heads</p>
        </Entry>
        <p>A head with settings of its own is named after them, <code>dense[32] · lr 0.003 · dropout 0.2 · early stop 10</code>, so the ranking in the console says which variant won. Early stopping prints <code>stopped early at epoch 17 of 150, keeping epoch 7, the lowest loss on the tenth of the training rows put aside</code>.</p>
      </Section>

      <Section>
        <h3 id="cross-validation-and-searching-heads">Cross-validation and searching heads</h3>
        <p>On a small file one 20% split is luck: three validation rows of a label move its F1 by a third. With <code>buildOptions(folds = 5)</code> every candidate is also trained five times on four fifths of the training rows and scored on the fifth it did not see; the heads are compared by the mean of those five scores (with its spread: <code>over 5 folds of the training rows, accuracy 0.872 · macro F1 0.875 ± 0.069</code>), and the chosen one is then trained on all the training rows and validated as before. It costs folds + 1 fits per head.</p>
        <p><code>searchSpace(...)</code> makes the candidates from every combination of the values it is given:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val options = buildOptions(
    candidates = searchSpace(
        hidden = listOf(emptyList(), listOf(32), listOf(64, 16)),
        learningRates = listOf(0.01, 0.003),
        dropouts = listOf(0.0, 0.2),
        patience = 10,
    ),
    folds = 5,
)`}</Code>
        </CodeBox>
        <p>That is 2 linear heads (dropout means nothing to them) and 8 others. <code>trials = 12</code> draws 12 of a bigger grid at random (<code>seed</code> picks which); a search of more than 64 heads is refused. Without arguments it tries six layer shapes, from <code>linear</code> to <code>dense[128, 32]</code>, at two rates.</p>
        <p><strong>Rows that look mislabeled.</strong> In cross-validation every training row is scored by a head that never saw it. A row is a <em>suspect</em> when that head is at least 60% sure of another label and gives the row's own label less than the rows of that label usually get. After the build the console names three (<code>5 training rows look mislabeled … "lights there number 103" is 'weather', they say 'lights' 0.955</code>), and <code>suspects("intents")</code> lists them all, the widest disagreement first, with their texts only when the model keeps texts. A suspect is a wrong label or a hard row: fix it in the csv, or keep it.</p>
      </Section>

      <Section>
        <h3 id="scores-you-can-trust-calibration">Scores you can trust: calibration</h3>
        <p>A softmax head trained to fit is usually surer than it is right: a score of 0.95 may be right 80% of the time. Every run measures this. The <strong>expected calibration error</strong> (ECE) is the gap between how sure the answers are and how often they are right, averaged over ten bins of the top score. Every score gate from 0 to 0.95 is measured too: how many rows it keeps and how many of those are right. <code>calibrationChart("intents")</code> prints both, and the console names a gate worth using (<code>a gate at 0.95 keeps 20% of the rows and 100% of what it keeps is right</code>).</p>
        <p><code>buildOptions(calibrate = true)</code> fits one <strong>temperature</strong> on the validation rows (the scores become the softmax of the logits divided by it) and folds it into the last layer. The exported model, <code>initModel</code> and the HTTP server then give the calibrated scores without knowing about it. The answers stay the same: dividing every logit by the same positive number keeps their order. A model that is built already is calibrated on rows it has not seen:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`calibrate("intents", readFile(File("intents-holdout.csv")))`}</Code>
        </CodeBox>
        <p>It needs at least 10 rows, and makes a new version that gives the same answers.</p>
        <p>This fits the temperature on those rows, reports the error before and after on two halves of them, and writes the calibrated head as the next version. Nothing is written when the scores were right already.</p>
      </Section>

      <Section>
        <h3 id="mistakes">Mistakes</h3>
        <p>The validation rows a run got wrong are kept with it, the surest mistakes first (<code>buildOptions(keepMistakes = 25)</code>; 0 keeps none). <code>mistakes("intents")</code> prints each row's label, the answer, both scores and the text. A model that doesn't keep texts keeps the labels and scores without the texts.</p>
      </Section>

      <Section>
        <h3 id="the-embedding-cache">The embedding cache</h3>
        <p>Embedding is most of a build's time. Every text's vector is kept in <code>AMP/cache/embeddings/{'<'}encoder{'>'}/vectors.bin</code> (the SHA-256 of the text, not the text, and its 768 numbers), so building again, a search or a fine-tune embeds only the texts it hasn't seen (<code>fineTune: 40 of 52 texts came from the embedding cache</code>). The store belongs to one encoder folder and changes when the encoder's model or tokenizer file changes, so an old vector never answers for a new encoder. <code>embeddingCache.print()</code> shows what is kept and <code>embeddingCache.clear()</code> frees it; a store that grows past 512 MB starts over. <code>buildOptions(cacheEmbeddings = false)</code> skips it, and a model with <code>keepTexts = false</code> never uses it.</p>
      </Section>

      <Section>
        <h2 id="fine-tuning-teaching-a-model-more">Fine-tuning: teaching a model more</h2>
        <p>A new label, or a few rows the model gets wrong, don't need a new build. <code>fineTune</code> starts from the head the model has, adds an output for every label it doesn't know, and trains on the new rows together with the rows it learned from before:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val tuned = fineTune("intents", readFile(File("music.csv")))
tuned.modelStatus()
versions("intents")
rollback("intents", 1)`}</Code>
        </CodeBox>
        <ul>
          <li><code>fineTune</code> also takes the rows themselves: <code>listOf("play some jazz" to "music", …)</code></li>
          <li><code>modelStatus()</code> shows the metrics after, and those of the head before on the same rows</li>
          <li><code>versions</code> lists v2, a fine-tune of v1, and v1, the build</li>
          <li><code>rollback</code> makes v1's head the current one again, as v3</li>
        </ul>
        <p>A client of a served model can do the same over HTTP without the page or a script: <code>POST {'<'}path{'>'}/teach</code> puts a sentence and its label in the model's queue, <code>POST {'<'}path{'>'}/retrain</code> fine-tunes on the queue in the background while the model keeps answering, and the new head is swapped in when it is written (<a href="servingModels.html#teaching-a-model-while-it-listens">Teaching a model while it listens</a>).</p>
        <p>What it does, in order (<code>jetbrainDLBuilder/FineTune.kt</code>):</p>
        <ol>
          <li><strong>Maps the labels.</strong> A row's label is the model's label when they match in any case (<code>Lights</code> is <code>lights</code>). A label it doesn't know is a new label and needs at least 3 rows, so one can be held out to check it. A label a letter or a plural away from a known one is flagged (<code>'light' is taken as a new label; if it is meant to be 'lights', spell it so in the file</code>). The rows are cleaned as a build cleans them, but one label, or one row of a label it knows, is enough.</li>
          <li><strong>Replays what it learned from.</strong> The rows of its data file, and of the files it was fine-tuned on, are trained on again (up to 200 per label) when they are still in <code>AMP/</code>, so the labels it knows are not forgotten. When a new row's text was learned under another label, the new row wins: that is how a correction is made.</li>
          <li><strong>Grows the head.</strong> Each new label's output starts where it will end up (weight imprinting). Its weights point from where the labels it has sit to the mean of the new label's rows, and its bias is set so it answers its own rows without taking the others'. With nothing to replay (a model downloaded from the website), <em>where the labels it has sit</em> is the mean of the training features the build kept in <code>module.json</code> (<code>featureMean</code>), so a new label still lands in the right place.</li>
          <li><strong>Trains gently.</strong> It runs 40 epochs at a rate of 0.002 (a build runs 150 at 0.01). The loss is weighted so a new label of ten rows counts as much as one of two hundred, and every weight it had is pulled back towards where it started (L2-SP, <code>stayNear = 0.01</code>). The new outputs are free; <code>freeze = 1</code> keeps the first layer as it is.</li>
          <li><strong>Scores before and after</strong> on the same held-out rows: a share of the new rows and of the replayed rows, or the related test file. It prints <code>on the 2 held-out new rows: accuracy 0.000 before, 1.000 after</code>, then the earlier rows, then all of them. An old label whose F1 falls by more than 0.1 is a warning (<code>the fine-tune forgets some of what it knew: 'weather' F1 0.950 → 0.710; replay more earlier rows (replayPerLabel), raise stayNear, or roll back</code>). Labels with no rows among the checked ones are left out of the macro F1.</li>
          <li><strong>Writes the next version.</strong> The head it replaces is kept under <code>versions/</code> and the guide's label list gets the new labels. <code>module.json</code> records <code>kind: fine-tune</code>, <code>parentVersion</code> and <code>fineTunedOn</code>. The run joins <code>metrics.json</code> with its baseline, so the Metrics tab shows before and after.</li>
        </ol>
        <p><code>fineTuneOptions(...)</code>:</p>
        <Entry name={<><code>epochs</code>, <code>learningRate</code>, <code>batchSize</code></>}>
          <p>40, 0.002, 16</p>
          <p><Label>What it does:</Label> The fit</p>
        </Entry>
        <Entry name="stayNear">
          <p>0.01</p>
          <p><Label>What it does:</Label> How hard the weights it had are pulled back: higher forgets less and learns the new rows less; 0 lets them go anywhere</p>
        </Entry>
        <Entry name={<><code>replay</code>, <code>replayPerLabel</code></>}>
          <p>true, 200</p>
          <p><Label>What it does:</Label> Train on the earlier rows too, at most this many per label</p>
        </Entry>
        <Entry name="freeze">
          <p>0</p>
          <p><Label>What it does:</Label> The first n layers keep their weights; at least the last one learns</p>
        </Entry>
        <Entry name="balanceClasses">
          <p>true</p>
          <p><Label>What it does:</Label> Every label weighs the same in the loss</p>
        </Entry>
        <Entry name="validationFraction">
          <p>0.2</p>
          <p><Label>What it does:</Label> The share of the new rows, and of the replayed rows, held out to score before and after</p>
        </Entry>
        <Entry name="patience">
          <p>0</p>
          <p><Label>What it does:</Label> Early stopping, as in a build</p>
        </Entry>
        <Entry name="calibrate">
          <p>false</p>
          <p><Label>What it does:</Label> Fit a new temperature on the held-out rows afterwards (a calibrated model's temperature is taken out before training)</p>
        </Entry>
        <Entry name="minNewLabelRows">
          <p>3</p>
          <p><Label>What it does:</Label> The rows a new label needs</p>
        </Entry>
        <Entry name={<><code>cacheEmbeddings</code>, <code>keepMistakes</code>, <code>seed</code>, <code>preprocess</code></>}>
          <p>as in a build</p>
        </Entry>
        <p>A fine-tune is refused, and the model left as it was, when the model doesn't exist, the encoder doesn't fit its head, a new label has too few rows, or <code>freeze</code> covers every layer. The console says which. One that ends after the model got another head meanwhile (rolled back, trained again, or destroyed and built anew under its name) writes nothing, so that head isn't lost and no two heads get one number; run it again on the head it has now. A calibration does the same.</p>
      </Section>

      <Section>
        <h2 id="versions-and-rollback">Versions and rollback</h2>
        <p>Every head a model replaces is kept. A build, a fine-tune, a calibration or a rollback copies the head it replaces, its <code>module.json</code> and the run it was scored with into <code>AMP/models/intents/{'<'}name{'>'}/versions/v{'<'}N{'>'}/</code>; the ten newest are kept. <code>versions("intents")</code> lists them, the current one first:</p>
        <CodeBox label="Output">
          <Code>{`versions 'intents' · 3 kept
v3 (current) · v1 brought back · 2026-10-21 10:12 · 3 labels · accuracy 0.933 · macro F1 0.930
v2 · fine-tune of v1 · 2026-10-21 10:05 · 4 labels · accuracy 0.950 · macro F1 0.948 · fine-tuned v1 on music.csv: 8 new rows, 36 replayed; new label music
v1 · build · 2026-10-21 09:58 · 3 labels · accuracy 0.933 · macro F1 0.930`}</Code>
        </CodeBox>
        <p><code>rollback("intents", 1)</code> makes v1's head the model again <em>as a new version</em> (v3), so a rollback can itself be undone. The description, icon and guide stay as they are, and v1's scores are appended to <code>metrics.json</code>, so the page shows the scores of the head that answers. On the Models page the model's About tab lists its versions under <strong>Versions</strong>, each kept one with <strong>Roll back</strong>, and its ⋯ menu rolls back to the newest kept one. <strong>Compare</strong> beside it scores that head and the current one on the same csv without changing anything: each label's F1 then and now, the confusion change, and (for a model that keeps texts) the rows they answer differently (the Models page; <code>util/VersionCompare.kt</code>, which writes nothing of the model but <code>plots/compare.png</code>, and keeps the rows' vectors in the embedding cache only when both heads keep texts). Publishing sends only the current head; the versions stay on this machine.</p>
      </Section>

      <Section>
        <h2 id="what-to-label-next">What to label next</h2>
        <p>Labeling is the expensive part, so label what the model is least sure about:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`textsToLabel("intents", File("asked.txt"), limit = 50)
textsToLabel("intents", File("asked.txt"), limit = 50, diverse = true)`}</Code>
        </CodeBox>
        <p>The texts come from a file, or a csv's text column; without a file, they are what the model was asked over HTTP. <code>diverse = true</code> picks texts unlike each other among its closest calls.</p>
        <p>This ranks the texts by the gap between the model's two best scores, the closest calls first. It leaves out repeats, near-repeats (cosine above 0.98 to one already picked) and the texts it was trained on (a training file that can't be read is passed over). The closest calls are often many wordings of one confusion; with <code>diverse = true</code> (<strong>Varied close calls</strong> on the Improve tab) it takes the closest calls, five times as many as it is asked for, and picks among them one text at a time: first the closest call, then each time the text least like those picked so far (by the cosine of the encoder's vectors). They are listed closest call first, as always, and a few labels cover more kinds of text. Without it the output is exactly as before. The result goes to <code>AMP/intents-to-label.csv</code>: an empty <code>label</code> column beside the model's <code>guess</code>, its <code>score</code> and the <code>runner-up</code>. Fill in the labels and run <code>fineTune("intents", readFile(File("intents-to-label.csv")))</code>; rows left blank are dropped. Asking again keeps the rows you labeled already at the top of the file and doesn't pick their texts a second time, so no labeling work is lost. A model that doesn't keep texts writes no such file.</p>
        <p>On the Models page this file is the model's queue, on its <strong>Improve</strong> tab: each text is labeled with a click, a wrong answer on the <strong>Try</strong> line goes into it with the right label (<code>teach(model, text, label)</code>; the text the queue has already is relabeled, and a label the model knows is written in its spelling), the answers of a batch of pasted sentences it was unsure of go into it as rows to label with their guesses (the page's <code>queueGuesses</code> in <code>LabelQueue.kt</code>, not part of the script API; after the rows there, leaving a text it has already as it is), and <strong>Fine-tune on <em>n</em> rows</strong> fine-tunes on its labeled rows. Before any fine-tune starts, the page shows what it would do: rows per label, new labels, what it would replay, and what blocks it (<code>planFineTune(model, rows)</code>, which reads the head and the earlier files without training; a test checks that its counts are the ones the fine-tune then uses). After a change to the head made on the page, <code>regradeQueue(model)</code> rewrites the queue's <code>guess</code>, <code>score</code> and <code>runner-up</code> with the head it has now, keeping the labels, so the page can mark the labeled texts it answers right.</p>
        <p>A script runs the same loop with <code>teach</code>, <code>queue</code>, <code>planFineTune</code> (on the labeled rows of the queue when given no data, printed in the strip's words) and <code>regradeQueue</code>; the recipe is in the <a href="furtherApi-teach-a-model.html#scores-you-can-trust-cross-validation-calibration-mistakes">cookbook</a>.</p>
      </Section>

      <Section>
        <h2 id="validating-without-training">Validating without training</h2>
        <p>A run can be added to <code>metrics.json</code> without rebuilding: on the Models page, <strong>Validate on file</strong> or <strong>Validate on sample data</strong> runs the model on every row of a csv and stores accuracy, F1 per label and the confusion matrix as one more run, with the file name as the validation set (<code>metrics/ModelValidation.kt</code>). This is how the dummy model, which is written rather than trained, gets metrics at all. A validation keeps what a build keeps beyond the scores: the calibration error and its gates, and the rows it got wrong.</p>
      </Section>

      <Section>
        <h2 id="reading-the-metrics">Reading the metrics</h2>
        <p>Metrics are plain local files, so anyone using the app can read them, from the console or from the Models page.</p>
      </Section>

      <Section>
        <h3 id="in-the-console-as-tables">In the console, as tables</h3>
        <p>All labels, or only those you name:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`validateMetrics("intents")
validateMetrics("intents", listOf("lights", "music"))`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`metrics 'intents' @ 2026-10-14 16:02:11: 240 samples (192 train / 48 validation on split 20%)
accuracy 0.917 (0.854–0.979)  macro F1 0.905 (0.836–0.966)  (ranges: the middle 95% of 1,000 resamples of its rows)
label   precision  recall  f1     support
lights  0.933      0.933   0.933  15
music   0.875      0.933   0.903  15`}</Code>
        </CodeBox>
      </Section>

      <Section>
        <h3 id="how-far-the-scores-hold">How far the scores hold</h3>
        <p>A score on 48 rows is not the score on the next 48. Every run a build, fine-tune, calibration or validation adds keeps where its accuracy and macro F1 fell when its rows were drawn again 1,000 times (<code>metrics/ScoreIntervals.kt</code>): each draw takes as many rows of each label as the run had, at random and with repeats, and is scored as the run was (the same F1 rule, so the labels a fine-tune left out of its macro F1 stay out), and the middle 95% of the draws is the range, <code>accuracyRange</code> and <code>macroF1Range</code> in <code>metrics.json</code>. The draws are seeded, so the same rows give the same range every time, and they use random numbers of their own, so training never sees them. The narrower the range, the more the score can be trusted: 0.917 (0.854–0.979) says that another 48 rows like these could score anywhere in there. A run that got every row right, or every row wrong, has no range, since every draw scores the same; runs from before the ranges were kept have none either. A rollback's run keeps the ranges its version had. The Models page gives them in brackets on the Metrics tab's scores line, and the scores chart draws macro F1's as a bar under its mark.</p>
      </Section>

      <Section>
        <h3 id="rows-it-learned-from">Rows it learned from</h3>
        <p>A row a run is scored on that is also a row the model learned from tests what it remembers, so it flatters the scores. Every run looks for them (<code>jetbrainDLBuilder/Leakage.kt</code>) and says how many it found as a warning of the run, printed and kept with it; nothing that is trained changes. A row repeats one it learned from when it is</p>
        <ul>
          <li><strong>the same text</strong>: the same letters and digits, ignoring case, spaces and punctuation (<em>Turn on the lights!</em> and <em>turn on the lights</em>); a text with no letters or digits is like no other;</li>
          <li><strong>nearly the same to the encoder</strong>: its vector within a cosine of 0.98 of a training row's. The run has the vectors already, so this costs no time in the encoder.</li>
        </ul>
        <Entry title="build">
          <p>the validation rows (the split, or the test file)</p>
          <p><Label>Against:</Label> the training rows</p>
          <p><Label>Looks for:</Label> both</p>
        </Entry>
        <Entry title="fine-tune">
          <p>the rows it is scored on (the held-out rows, or the test file)</p>
          <p><Label>Against:</Label> the rows it trained on, new and replayed, and the files its head learned from before, as a validation looks in them (replay trains on a sample of them only); a held-out replayed row, there to see what it forgot, only among the rows it trained on</p>
          <p><Label>Looks for:</Label> both, the same text only in those files; a fine-tune with too few rows to hold any out is scored on its training rows and says so instead</p>
        </Entry>
        <Entry title="validation">
          <p>the file's rows of labels it knows</p>
          <p><Label>Against:</Label> the files it learned from: its data and the files fine-tunes taught it, those still in <code>AMP/</code> (one that can't be read is passed over)</p>
          <p><Label>Looks for:</Label> the same text: its rows go through a session, which gives no vectors</p>
        </Entry>
        <Entry title="calibration">
          <p>its rows</p>
          <p><Label>Against:</Label> as a validation</p>
          <p><Label>Looks for:</Label> the same text; past a third of the rows, the warning says the temperature may be too low for new texts instead</p>
        </Entry>
        <p>A build or fine-tune already leaves out a test file's rows whose text is a training row's in lowercase (the console says how many); the check finds the rows that differ from one in punctuation or that the encoder can hardly tell from one. For a model that keeps texts, the build's console gives a few of the pairs, and the run keeps ten in <code>metrics.json</code> (<code>leakage</code>), which the Metrics tab shows in the warning's tooltip; a model that keeps no texts keeps only the counts.</p>
      </Section>
    </>
  );
}
