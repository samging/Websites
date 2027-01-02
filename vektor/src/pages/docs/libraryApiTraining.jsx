import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: data and training";
export const description = "Calls of the interpreter's API, as the block of withInterpreter has them; the signatures are Kotlin's.";

/** The sections the side menu lists under the page */
export const sections = [
  ["types-api-data-and-training", "The types these calls hand you"],
];

export default function LibraryApiTraining() {
  return (
    <>
      <Section id="libraryApiTraining-top">
        <h1 id="page-api-data-and-training">API: data and training</h1>
        <p>Calls of the interpreter's API, as the block of <code>withInterpreter</code> has them, and as a program imports them by name (<code>import vektor.modelBuilder</code>); the signatures are Kotlin's. The types they hand you follow the calls.</p>
        <p id="data-and-training" className="group-intro">Building your own intent model from labeled text, and improving it. <code>readFile</code> reads a labeled file, <code>dataset</code> downloads one people share, and <code>checkData</code> says what the preprocessor would do with it. <code>modelBuilder</code> trains the model and exports it; <code>buildOptions</code>, <code>architecture</code> and <code>searchSpace</code> choose the heads it compares. <code>fineTune</code> teaches a trained model more, <code>calibrate</code> makes its scores honest, and <code>versions</code> and <code>rollback</code> undo. <code>textsToLabel</code>, <code>teach</code>, <code>queue</code>, <code>planFineTune</code> and <code>regradeQueue</code> keep the queue of texts for the next fine-tune.</p>
        <Entry id="call-readfile" name="readFile">
          <Signature>readFile(file: File): DataSource?</Signature>
          <p>Labeled data file with its text/label columns inferred; log(it) or it.info() lays it out as pandas' df.info() does, no !! needed</p>
        </Entry>
        <Entry id="call-dataset" name="dataset">
          <Signature>dataset(name: String, update: Boolean = false): DataSource</Signature>
          <p>Labeled texts people share in <a href="https://github.com/samging/VektorData">VektorData</a>, by the set's name, its test rows related to it: <code>modelBuilder("house-commands", dataset("house-commands"))</code>. Downloaded once into <code>AMP/datasets</code> and read from there after, also without a network; <code>update = true</code> downloads it as it is now. The console says who made it and its license. An unknown name is an <code>IllegalArgumentException</code> that says which sets there are, and GitHub out of reach an <code>IOException</code></p>
        </Entry>
        <Entry id="call-sourcefile" name="sourceFile">
          <Signature>sourceFile(file: File, column: String = ""): Pair{'<'}Int, Map{'<'}Int, List{'<'}String{'>'}{'>'}{'>'}</Signature>
          <p>Rows of the file keyed by row index with their count; a named column keeps only that cell per row</p>
        </Entry>
        <Entry id="call-relate" name="relate">
          <Signature>relate(train: DataSource?, test: File): DataSource?</Signature>
          <p>Gives the model a test file to validate on after training on train</p>
        </Entry>
        <Entry id="call-checkdata" name="checkData">
          <Signature>checkData(data: Any?): Boolean</Signature>
          <p>Runs the preprocessor without training: what it would clean, drop and refuse, and whether a build could start</p>
        </Entry>
        <Entry id="call-modelbuilder" name="modelBuilder">
          <Signature>modelBuilder(modelName: String, data: DataSource?): ModelCreationalInterface</Signature>
          <p>Preprocesses the data, trains the candidate heads, keeps the best and exports it to AMP/models/intents/{'<'}modelName{'>'}</p>
          <Signature>modelBuilder(modelName: String, data: DataSource?, options: BuildOptions): ModelCreationalInterface</Signature>
          <p>The same build with your own options: buildOptions(candidates = listOf(architecture(...)), pickBy, preprocess, validationFraction)</p>
          <Signature>modelBuilder(modelName: String, it: (Any) -{'>'} Any): ModelCreationalInterface</Signature>
          <p>Trains a classifier on the labeled data the lambda supplies</p>
          <Signature>modelBuilder(modelName: String, options: BuildOptions, it: (Any) -{'>'} Any): ModelCreationalInterface</Signature>
          <p>The lambda form with options</p>
        </Entry>
        <Entry id="call-architecture" name="architecture">
          <Signature>architecture(hidden: List{'<'}Int{'>'} = listOf(16), epochs: Int = 150, batchSize: Int = 16, learningRate: Double = 0.01, activation: String = "Relu", weightDecay: Double = 0.0, dropout: Double = 0.0, labelSmoothing: Double = 0.0, schedule: String = "constant", warmupEpochs: Int = 0, patience: Int = 0, name: String? = null): Architecture</Signature>
          <p>One head to try: hidden layer widths (empty list = linear), epochs, batch size, learning rate, Relu or Tanh; weight decay, dropout and label smoothing against memorising, a constant, cosine or linear rate with a warm-up, early stopping after patience epochs without progress, a name of your own</p>
        </Entry>
        <Entry id="call-buildoptions" name="buildOptions">
          <Signature>buildOptions(candidates: List{'<'}Architecture{'>'} = Architecture.DEFAULT_CANDIDATES, pickBy: String = "macroF1", preprocess: Boolean = true, validationFraction: Double = 0.2, seed: Int = 42, balanceClasses: Boolean = false, keepTexts: Boolean = true, folds: Int = 0, calibrate: Boolean = false, cacheEmbeddings: Boolean = true, keepMistakes: Int = 25): BuildOptions</Signature>
          <p>How a build goes: the heads to compare, macroF1 or accuracy to pick by, preprocessing on or off, the validation share, keepTexts off for other people's data (no row text in the logs); folds cross-validates every head and finds rows that look mislabeled, calibrate makes the scores honest, cacheEmbeddings keeps the sentence vectors on disk</p>
        </Entry>
        <Entry id="call-searchspace" name="searchSpace">
          <Signature>searchSpace(hidden: List{'<'}List{'<'}Int{'>'}{'>'} = SEARCH_HIDDEN, learningRates: List{'<'}Double{'>'} = SEARCH_RATES, epochs: List{'<'}Int{'>'} = listOf(150), batchSizes: List{'<'}Int{'>'} = listOf(16), activations: List{'<'}String{'>'} = listOf("Relu"), dropouts: List{'<'}Double{'>'} = listOf(0.0), weightDecays: List{'<'}Double{'>'} = listOf(0.0), patience: Int = 0, trials: Int = 0, seed: Int = 42): List{'<'}Architecture{'>'}</Signature>
          <p>Heads for buildOptions(candidates = ...) from every combination of the values given, or trials of them drawn at random</p>
        </Entry>
        <Entry id="call-finetune" name="fineTune">
          <Signature>fineTune(modelName: String, data: Any?, options: FineTuneOptions = FineTuneOptions()): ModelCreationalInterface</Signature>
          <p>Teaches a trained model more without starting over: rows of labels it knows correct it, a new label is added to its head, its earlier data is replayed so it keeps what it knew; the model before stays a version (versions, rollback)</p>
        </Entry>
        <Entry id="call-finetuneoptions" name="fineTuneOptions">
          <Signature>fineTuneOptions(epochs: Int = 40, learningRate: Double = 0.002, batchSize: Int = 16, stayNear: Double = 0.01, replay: Boolean = true, replayPerLabel: Int = 200, freeze: Int = 0, balanceClasses: Boolean = true, validationFraction: Double = 0.2, seed: Int = 42, preprocess: Boolean = true, patience: Int = 0, calibrate: Boolean = false, cacheEmbeddings: Boolean = true, keepMistakes: Int = 25, minNewLabelRows: Int = 3): FineTuneOptions</Signature>
          <p>How a fine-tune goes: epochs and rate, how near the head stays to where it was (stayNear), replaying the earlier data, the first layers kept as they are (freeze)</p>
        </Entry>
        <Entry id="call-calibrate" name="calibrate">
          <Signature>calibrate(modelName: String, data: Any?): ModelCreationalInterface</Signature>
          <p>Fits a temperature on labeled rows the model hasn't seen, so a score of 0.8 is right about 80% of the time; the answers stay the same</p>
        </Entry>
        <Entry id="call-versions" name="versions">
          <Signature>versions(modelName: String): List{'<'}ModelVersions.Version{'>'}</Signature>
          <p>The model's versions, the current one first, then the earlier heads kept in versions/ (the ten newest)</p>
        </Entry>
        <Entry id="call-rollback" name="rollback">
          <Signature>rollback(modelName: String, version: Int): Boolean</Signature>
          <p>Makes an earlier version the model again, as a new version (a rollback can be undone); true when it did</p>
        </Entry>
        <Entry id="call-textstolabel" name="textsToLabel">
          <Signature>textsToLabel(modelName: String, file: File? = null, limit: Int = 50, diverse: Boolean = false): File?</Signature>
          <p>The texts the model is least sure about (a csv's text column, a text file's lines, else what it was asked over HTTP), written with its guess to AMP/{'<'}modelName{'>'}-to-label.csv; returns the file. diverse = true picks texts unlike each other among its closest calls</p>
        </Entry>
        <Entry id="call-teach" name="teach">
          <Signature>teach(modelName: String, text: String, label: String): File?</Signature>
          <p>A text the model answers wrongly with the label it should give, written labeled at the top of its queue (AMP/{'<'}modelName{'>'}-to-label.csv) for the next fineTune on it; returns the queue's path, null when it isn't written (a model that keeps no texts has no queue)</p>
        </Entry>
        <Entry id="call-queue" name="queue">
          <Signature>queue(modelName: String): List{'<'}LabelQueue.Row{'>'}</Signature>
          <p>The rows of the model's queue in order, labeled or not, with what the model answered: .text, .label (empty while unlabeled), .labeled, .guess, .score, .runnerUp; printed as a table</p>
        </Entry>
        <Entry id="call-planfinetune" name="planFineTune">
          <Signature>planFineTune(modelName: String, data: Any? = null, options: FineTuneOptions = FineTuneOptions()): FineTunePlan</Signature>
          <p>What a fine-tune on the data (without it, the labeled rows of the model's queue) would do, in the words of the Models page's plan strip; nothing is trained. .ok says whether fineTune would start; .rows, .newLabels, .tooFew, .nearMisses, .replayRows, .problems</p>
        </Entry>
        <Entry id="call-regradequeue" name="regradeQueue">
          <Signature>regradeQueue(modelName: String): List{'<'}LabelQueue.Row{'>'}</Signature>
          <p>What the model answers now to every text of its queue, after a fineTune, rollback or calibrate: each row's guess, score and runner-up written again, the labels kept; returns the rows</p>
        </Entry>
        <Entry id="call-embeddingcache" name="embeddingCache">
          <Signature>embeddingCache: EmbeddingCache</Signature>
          <p>Sentence vectors kept on disk so a text is embedded once: embeddingCache.print(), embeddingCache.clear(), embeddingCache.sizeOnDisk()</p>
        </Entry>
      </Section>

      <Section id="types-api-data-and-training">
        <h2 id="the-types-these-calls-hand-you">The types these calls hand you</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-datasource">DataSource <span className="type-kind">class</span></h3>
        <p>A labeled data file, what <code>readFile(File("train.csv"))</code> gives you: its columns, rows and labels, with the text and label columns found for you. Hand it to <code>modelBuilder</code>, <code>checkData</code> or <code>fineTune</code>; <code>relate(train, File("test.csv"))</code> gives it a test file to validate on.</p>
        <Field><code>val file: File</code> The file it was read from.</Field>
        <Field><code>val headers: List{'<'}String{'>'}</code> The file's column names.</Field>
        <Field><code>val rows: List{'<'}List{'<'}String{'>'}{'>'}</code> Its rows, each a list of cells.</Field>
        <Field><code>val structure: DataStructure</code> Which columns are the text and the label.</Field>
        <Field><code>var related: DataSource?</code> The test file relate gave it; null until relate.</Field>
        <Field><code>val name: String</code> The file's name.</Field>
        <Field><code>val labels: List{'<'}String{'>'}</code> The labels its rows have.</Field>
        <Entry name="samples">
          <Signature>fun samples(): List{'<'}LabeledText{'>'}</Signature>
          <p>Its rows as labeled texts.</p>
        </Entry>
        <Entry name="relate">
          <Signature>fun relate(test: File): DataSource</Signature>
          <p>Relates a test file read with this source's structure; it validates the model trained on this one</p>
        </Entry>
        <Entry name="info">
          <Signature>fun info(): String</Signature>
          <p>The file as pandas' <code>df.info()</code> lays a DataFrame out: the entries, each column with its non-null count and dtype (int64, float64, bool or object, read off its values) and the role Vektor gave it, the dtypes, the size, and the labels with their rows. What <code>log(readFile(File("x.csv")))</code> prints</p>
        </Entry>
        <h3 id="type-datastructure">DataStructure <span className="type-kind">data class</span></h3>
        <p>Which column of a data file holds the text and which the label.</p>
        <Field><code>val textColumn: String</code> The text column's name.</Field>
        <Field><code>val labelColumn: String</code> The label column's name.</Field>
        <h3 id="type-labeledtext">LabeledText <span className="type-kind">data class</span></h3>
        <p>One labeled row: a text and its label.</p>
        <Field><code>val text: String</code> The text.</Field>
        <Field><code>val label: String</code> Its label.</Field>
        <h3 id="type-modelcreationalinterface">ModelCreationalInterface <span className="type-kind">class</span></h3>
        <p>What <code>modelBuilder</code>, <code>fineTune</code> and <code>calibrate</code> give back: the model they wrote. <code>modelStatus()</code> and <code>modelChart()</code> print it; open it with <code>initModel(name)</code>.</p>
        <Field><code>val modelName: String?</code> Set when modelBuilder exported a module; its status is the last stored validation</Field>
        <Entry name="modelStatus">
          <Signature>fun modelStatus(): Unit</Signature>
          <p>Prints the built model's status: its labels, files and validation.</p>
        </Entry>
        <Entry name="modelChart">
          <Signature>fun modelChart(): Unit</Signature>
          <p>The stored validation as ASCII charts: bars per label, the build history and the confusion matrix</p>
        </Entry>
        <h3 id="type-buildoptions">BuildOptions <span className="type-kind">data class</span></h3>
        <p>How <code>modelBuilder</code> builds, from <code>buildOptions(...)</code>: which heads it tries and how it picks one, whether it cleans the data, how much it holds out to validate, and whether the model may keep the texts it is asked.</p>
        <Field><code>val candidates: List{'<'}Architecture{'>'}</code> The heads to train; with one, nothing is compared</Field>
        <Field><code>val pickBy: String</code> <code>macroF1</code> (every label counts the same) or <code>accuracy</code> (every row counts the same) on the validation set</Field>
        <Field><code>val preprocess: Boolean</code> Clean and check the data first; off, rows go to the encoder as they are and only the hard checks run</Field>
        <Field><code>val validationFraction: Double</code> The share of the rows held out when there is no related test file</Field>
        <Field><code>val seed: Int</code> The seed of the split, the weights and the shuffles: the same data and seed give the same model</Field>
        <Field><code>val balanceClasses: Boolean</code> Weight the loss so every label counts the same, for imbalanced data (a rare label is otherwise learned last)</Field>
        <Field><code>val keepTexts: Boolean</code> Off for models trained on other people's data (the model site): no row text reaches the console or dropped.csv, and the model's manifest says so, so its sessions log answers without the texts asked</Field>
        <Field><code>val folds: Int</code> Cross-validation: with 2 to 10, every candidate is also trained <code>folds</code> times, each time scored on the fold it did not see, and the best mean is picked (steadier than one split on small data); the rows every fold head doubts are reported as possibly mislabeled. 0 compares the heads on the one validation split</Field>
        <Field><code>val calibrate: Boolean</code> Fit a temperature on the validation rows and fold it into the head, so a score of 0.8 is right about 80% of the time; the answers stay the same</Field>
        <Field><code>val cacheEmbeddings: Boolean</code> Keep every text's sentence vector in AMP/cache/embeddings, so building again or fine-tuning embeds only new texts; never with keepTexts off</Field>
        <Field><code>val keepMistakes: Int</code> How many of the validation rows the model got wrong are kept with the run (the surest mistakes first); 0 keeps none</Field>
        <Field><code>val cachesEmbeddings: Boolean</code> Whether vectors go to the disk cache: asked for, and allowed (texts of other people's data leave no trace)</Field>
        <h3 id="type-architecture">Architecture <span className="type-kind">data class</span></h3>
        <p>One head for <code>modelBuilder</code> to try on top of the encoder, from <code>architecture(...)</code>: its hidden layers and how it is trained. Give several in <code>buildOptions(candidates = ...)</code> and the build keeps the best.</p>
        <Field><code>val hidden: List{'<'}Int{'>'}</code> The hidden layers' widths; empty is a linear head.</Field>
        <Field><code>val epochs: Int</code> How many passes over the data.</Field>
        <Field><code>val batchSize: Int</code> Rows per training step.</Field>
        <Field><code>val learningRate: Double</code> The step size.</Field>
        <Field><code>val activation: String</code> The activation between the hidden layers: Relu or Tanh</Field>
        <Field><code>val weightDecay: Double</code> Decoupled weight decay (AdamW) on the weights: a gentle pull towards small weights, against memorising</Field>
        <Field><code>val dropout: Double</code> The share of hidden units switched off for each row while training, against memorising; a linear head has none</Field>
        <Field><code>val labelSmoothing: Double</code> The share of each target spread over every label, so the head is less sure of itself on rows like the training rows</Field>
        <Field><code>val schedule: String</code> How the learning rate moves over the epochs: constant, cosine or linear (both ease down to a hundredth)</Field>
        <Field><code>val warmupEpochs: Int</code> Epochs at the start over which the learning rate climbs to its value</Field>
        <Field><code>val patience: Int</code> Early stopping: a tenth of the training rows is put aside and the fit stops once their loss has not improved for this many epochs, keeping the best epoch; 0 runs every epoch</Field>
        <Field><code>val name: String?</code> A name of your own for the head in the console and the charts; otherwise it is named after its layers and settings</Field>
        <Field><code>val label: String</code> <code>linear</code>, <code>dense<code>16</code></code>, <code>dense[64, 16]</code>; a head with settings of its own says them: <code>dense<code>32</code> · lr 0.003 · dropout 0.2</code></Field>
        <Entry name="describe">
          <Signature>fun describe(inputDim: Long, labels: Int): String</Signature>
          <p>The head as written in the manifest, with the input and output sizes filled in</p>
        </Entry>
        <Entry name="fitSettings">
          <Signature>fun fitSettings(): FitSettings</Signature>
          <p>What the fit does beyond epochs, batch and rate; all off for a plain head</p>
        </Entry>
        <h3 id="type-fitsettings">FitSettings <span className="type-kind">data class</span></h3>
        <p>The training settings of a head beyond epochs, batch size and rate. All off by default.</p>
        <Field><code>val weightDecay: Float</code> Decoupled weight decay (AdamW): every step shrinks each weight by the rate times this; biases are left alone</Field>
        <Field><code>val dropout: Float</code> The share of hidden units dropped for each row while training (inverted dropout); answers use every unit</Field>
        <Field><code>val labelSmoothing: Float</code> The target gives this much of its mass evenly to every label, so the head learns to be less sure</Field>
        <Field><code>val schedule: String</code> How the rate moves over the epochs: constant, cosine (eases down to a hundredth) or linear (straight down to a hundredth)</Field>
        <Field><code>val warmupEpochs: Int</code> The rate climbs to its value over these first epochs</Field>
        <Field><code>val patience: Int</code> Stops when the loss on the monitor rows has not improved for this many epochs and keeps the best epoch's weights; 0 never stops</Field>
        <Field><code>val anchor: List{'<'}FloatArray{'>'}?</code> The weights a fine-tune stays near (the head it started from); NaN marks a weight that is free.</Field>
        <Field><code>val anchorStrength: Float</code> How hard <code>anchor</code> pulls: the loss gains strength / 2 times the squared distance to it</Field>
        <Field><code>val frozenLayers: Int</code> The first n layers keep their weights; only the layers after them learn</Field>
        <Entry name="rateFactor">
          <Signature>fun rateFactor(epoch: Int, epochs: Int): Float</Signature>
          <p>The rate's factor in <code>epoch</code> (from 1) of <code>epochs</code>: exactly 1 for a constant schedule without warm-up</p>
        </Entry>
        <h3 id="type-finetuneoptions">FineTuneOptions <span className="type-kind">data class</span></h3>
        <p>How <code>fineTune</code> goes, from <code>fineTuneOptions(...)</code>. The defaults suit a few dozen new rows or a new label on a trained model.</p>
        <Field><code>val epochs: Int</code> How many passes over the rows.</Field>
        <Field><code>val learningRate: Double</code> Lower than a build's 0.01: the head is nearly where it should be already</Field>
        <Field><code>val batchSize: Int</code> Rows per training step.</Field>
        <Field><code>val stayNear: Double</code> How hard the head is pulled back to the weights it starts from (L2-SP): higher forgets less and learns the new rows less; 0 lets it go anywhere</Field>
        <Field><code>val replay: Boolean</code> Train on rows of the model's earlier data too (its data file and the files it was fine-tuned on, when they are still in AMP/)</Field>
        <Field><code>val replayPerLabel: Int</code> At most this many earlier rows per label are replayed</Field>
        <Field><code>val freeze: Int</code> The first n layers keep their weights: with 1 on a dense<code>32</code> head only the last layer learns; 0 trains every layer</Field>
        <Field><code>val balanceClasses: Boolean</code> Weight the loss so every label counts the same: a new label of a few rows beside many replayed ones is otherwise learned last</Field>
        <Field><code>val validationFraction: Double</code> The share of the new rows, and of the replayed rows, held out to score the head before and after</Field>
        <Field><code>val seed: Int</code> The random seed.</Field>
        <Field><code>val preprocess: Boolean</code> Clean the new rows as a build does; a fine-tune accepts one label, or a single row of a label the model knows</Field>
        <Field><code>val patience: Int</code> Early stopping on a tenth of the training rows; 0 runs every epoch</Field>
        <Field><code>val calibrate: Boolean</code> Fit a temperature on the held-out rows afterwards, as buildOptions(calibrate = true) does</Field>
        <Field><code>val cacheEmbeddings: Boolean</code> Vectors of texts seen before come from AMP/cache/embeddings (never for a model that doesn't keep texts)</Field>
        <Field><code>val keepMistakes: Int</code> How many held-out rows it got wrong are kept with the run</Field>
        <Field><code>val minNewLabelRows: Int</code> A label the model doesn't know yet needs at least this many rows to be added</Field>
      </Section>
    </>
  );
}
