import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: metrics";
export const description = "Calls of the interpreter's API, as the block of withInterpreter and withInterpreterScript() have them; the signatures are Kotlin's.";

/** The sections the side menu lists under the page */
export const sections = [
  ["ref-metrics", "Metrics"],
  ["types-api-metrics", "The types these calls hand you"],
];

export default function LibraryApiMetrics() {
  return (
    <>
      <Section id="libraryApiMetrics-top">
        <h1 id="page-api-metrics">API: metrics</h1>
        <p>Calls of the interpreter's API, as the block of <code>withInterpreter</code> and <code>withInterpreterScript()</code> have them; the signatures are Kotlin's. The types they hand you follow the calls.</p>
      </Section>

      <Section id="ref-metrics">
        <h2 id="metrics">Metrics</h2>
        <p className="group-intro">How good a built model is, read from its stored validation. <code>validateMetrics</code> prints it; <code>metricsChart</code>, <code>metricsHistory</code> and <code>confusionMatrix</code> draw it. <code>mistakes</code> and <code>suspects</code> list the rows worth a look, <code>calibrationChart</code> says how far the scores can be trusted, and <code>trainingCurves</code> shows the last training.</p>
        <Entry id="call-validatemetrics" name="validateMetrics">
          <Signature>validateMetrics(modelPath: Path, train: Path, test: Path)</Signature>
          <p>Validates a model file on a train and a test file</p>
          <Signature>validateMetrics(modelName: String, labels: List{'<'}String{'>'} = emptyList()): MetricsReport</Signature>
          <p>Prints the last stored validation of AMP/models/intents/{'<'}modelName{'>'}; labels narrows the table</p>
        </Entry>
        <Entry id="call-metricschart" name="metricsChart">
          <Signature>metricsChart(modelName: String, labels: List{'<'}String{'>'} = emptyList()): MetricsReport</Signature>
          <p>Draws ASCII bar charts of the stored validation; labels narrows the chart</p>
        </Entry>
        <Entry id="call-metricshistory" name="metricsHistory">
          <Signature>metricsHistory(modelName: String): MetricsReport</Signature>
          <p>Draws an ASCII chart of accuracy and macro F1 across builds</p>
        </Entry>
        <Entry id="call-confusionmatrix" name="confusionMatrix">
          <Signature>confusionMatrix(modelName: String): MetricsReport</Signature>
          <p>Draws the confusion matrix of the stored validation as an ASCII grid</p>
        </Entry>
        <Entry id="call-mistakes" name="mistakes">
          <Signature>mistakes(modelName: String): MetricsReport</Signature>
          <p>The validation rows the last run got wrong, the surest first: label, answer, both scores and the text (only when the model keeps texts)</p>
        </Entry>
        <Entry id="call-suspects" name="suspects">
          <Signature>suspects(modelName: String): MetricsReport</Signature>
          <p>The training rows whose label the heads that didn't see them doubt, found by a build with buildOptions(folds = 5)</p>
        </Entry>
        <Entry id="call-calibrationchart" name="calibrationChart">
          <Signature>calibrationChart(modelName: String): MetricsReport</Signature>
          <p>How far the scores can be trusted: how often each score bin was right, the calibration error and what a score gate keeps</p>
        </Entry>
        <Entry id="call-trainingcurves" name="trainingCurves">
          <Signature>trainingCurves(modelName: String): MetricsReport</Signature>
          <p>Loss and accuracy by epoch of the chosen head of the last build, or of the last fine-tune</p>
        </Entry>
      </Section>

      <Section id="types-api-metrics">
        <h2 id="the-types-these-calls-hand-you">The types these calls hand you</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-metricsreport">MetricsReport <span className="type-kind">class</span></h3>
        <p>How good a model you built is, read from its stored validation: what <code>validateMetrics</code>, <code>metricsChart</code>, <code>mistakes</code> and the other metrics calls give you. Read <code>accuracy</code> and <code>macroF1</code>, a label's <code>precision</code>, <code>recall</code> and <code>f1</code>, or <code>print()</code> it as tables.</p>
        <Field><code>val modelName: String</code> The model the report is about.</Field>
        <Field><code>val runs: List{'<'}MetricsRun{'>'}</code> Every stored validation of the model, one per build, fine-tune or calibration, oldest first.</Field>
        <Field><code>val run: MetricsRun?</code> The last stored validation; null when the model was never validated.</Field>
        <Field><code>val accuracy: Double?</code> The share of validation rows answered right.</Field>
        <Field><code>val macroF1: Double?</code> The F1 of every label averaged, each label counting the same however many rows it has.</Field>
        <Field><code>val accuracyRange: ScoreRange?</code> The range the accuracy would likely fall in on other rows like these (a confidence interval).</Field>
        <Field><code>val macroF1Range: ScoreRange?</code> The same range for macro F1.</Field>
        <Entry name="asked">
          <Signature>fun asked(): MetricsReport</Signature>
          <p>This report as a script asked for it: its tables and charts are lines of the script's output</p>
        </Entry>
        <Entry name="precision">
          <Signature>fun precision(label: String): Double?</Signature>
          <p>The label's precision in the last validation: of the rows the model gave it, the share that had it. Null for a label it doesn't know.</p>
        </Entry>
        <Entry name="recall">
          <Signature>fun recall(label: String): Double?</Signature>
          <p>The label's recall: of the rows that had it, the share the model found.</p>
        </Entry>
        <Entry name="f1">
          <Signature>fun f1(label: String): Double?</Signature>
          <p>The label's F1, precision and recall in one figure.</p>
        </Entry>
        <Entry name="print">
          <Signature>fun print(labels: List{'<'}String{'>'} = emptyList()): MetricsReport</Signature>
          <p>Prints the validation as tables, narrowed to the labels given, and returns the report.</p>
        </Entry>
        <Entry name="chart">
          <Signature>fun chart(labels: List{'<'}String{'>'} = emptyList()): MetricsReport</Signature>
          <p>Bar chart of the last validation: accuracy, macro F1 and the F1 of every label (or the chosen ones)</p>
        </Entry>
        <Entry name="history">
          <Signature>fun history(): MetricsReport</Signature>
          <p>Line chart of accuracy and macro F1 over every build of the model</p>
        </Entry>
        <Entry name="confusion">
          <Signature>fun confusion(): MetricsReport</Signature>
          <p>The last validation's confusion matrix: truth in rows, prediction in columns</p>
        </Entry>
        <Entry name="mistakes">
          <Signature>fun mistakes(): MetricsReport</Signature>
          <p>The validation rows the last run got wrong, the surest mistakes first: the row's label, the answer, both scores and the text</p>
        </Entry>
        <Entry name="suspects">
          <Signature>fun suspects(): MetricsReport</Signature>
          <p>The training rows whose label the heads that did not see them doubt (a build with folds), the widest doubts first</p>
        </Entry>
        <Entry name="calibration">
          <Signature>fun calibration(): MetricsReport</Signature>
          <p>How far the last run's scores can be trusted: how often each score bin was right, the calibration error, and what a score gate keeps</p>
        </Entry>
        <Entry name="curves">
          <Signature>fun curves(): MetricsReport</Signature>
          <p>Loss and accuracy by epoch: the chosen head of the last build (every other head in a line), or the last fine-tune</p>
        </Entry>
        <h3 id="type-metricsrun">MetricsRun <span className="type-kind">data class</span></h3>
        <p>One stored validation: a build, fine-tune or calibration, with its scores per label, its confusion matrix and what it warned about. <code>report.run</code> is the last one, <code>report.runs</code> all of them.</p>
        <Field><code>val createdAt: String</code> When the validation ran.</Field>
        <Field><code>val samples: Int</code> The rows the build had.</Field>
        <Field><code>val trainSize: Int</code> The rows it trained on.</Field>
        <Field><code>val validationSize: Int</code> The rows it validated on.</Field>
        <Field><code>val accuracy: Double</code> The share of validation rows answered right.</Field>
        <Field><code>val macroF1: Double</code> The F1 of every label averaged.</Field>
        <Field><code>val labels: Map{'<'}String, LabelMetrics{'>'}</code> Precision, recall, F1 and support of each label.</Field>
        <Field><code>val confusion: List{'<'}List{'<'}Int{'>'}{'>'}</code> The confusion matrix: row = the label a row had, column = the answer, in the labels' order.</Field>
        <Field><code>val warnings: List{'<'}String{'>'}</code> What the build warned about: few rows, unbalanced labels, a weak label.</Field>
        <Field><code>val validation: String</code> What it was validated on: a held-out share of the data, or the test file relate gave.</Field>
        <Field><code>val candidates: List{'<'}CandidateResult{'>'}</code> Each head the build compared, with its scores and whether it was chosen.</Field>
        <Field><code>val preprocessing: List{'<'}String{'>'}</code> What the preprocessor did to the data before training.</Field>
        <Field><code>val kind: String?</code> What made this run: build, fine-tune or calibration.</Field>
        <Field><code>val version: Int?</code> The model's version this run made.</Field>
        <Field><code>val analysis: RunAnalysis?</code> Calibration, mistakes, suspects and the training curve of this run.</Field>
        <Field><code>val baseline: Baseline?</code> The scores of the version before, to compare against.</Field>
        <Field><code>val note: String?</code> A note written with the run.</Field>
        <Field><code>val accuracyRange: ScoreRange?</code> The likely range of the accuracy on other rows like these.</Field>
        <Field><code>val macroF1Range: ScoreRange?</code> The likely range of macro F1.</Field>
        <Field><code>val leakage: Leakage?</code> Whether validation rows repeat training rows, which makes the scores look better than they are.</Field>
        <h3 id="type-labelmetrics">LabelMetrics <span className="type-kind">data class</span></h3>
        <p>How one label did: precision, recall, F1 and how many rows had it.</p>
        <Field><code>val precision: Double</code> Of the rows the model gave this label, the share that had it.</Field>
        <Field><code>val recall: Double</code> Of the rows that had this label, the share the model found.</Field>
        <Field><code>val f1: Double</code> Precision and recall in one figure.</Field>
        <Field><code>val support: Int</code> How many validation rows had the label.</Field>
        <h3 id="type-scorerange">ScoreRange <span className="type-kind">data class</span></h3>
        <p>Where a score would likely fall on other rows like these (a 95% interval). A narrow range means the score can be trusted.</p>
        <Field><code>val low: Double</code> The range's low end.</Field>
        <Field><code>val high: Double</code> The range's high end.</Field>
        <Field><code>val spread: Boolean</code> Whether it tells anything: when every resample scores the same (every row right, or every row wrong) the resamples can't say how far the score holds, so it is shown as no range at all</Field>
        <h3 id="type-runanalysis">RunAnalysis <span className="type-kind">data class</span></h3>
        <p>What a validation says beyond its scores: how far the scores can be trusted, which rows the model got wrong, which training rows look mislabeled.</p>
        <Field><code>val ece: Double?</code> The calibration error: how far the scores are, on average, from how often the model is right.</Field>
        <Field><code>val reliability: List{'<'}ReliabilityBin{'>'}</code> The scores in bins, each with how often the model was right in it.</Field>
        <Field><code>val selective: List{'<'}SelectivePoint{'>'}</code> What a score gate keeps: for each threshold, the share of rows answered and their accuracy.</Field>
        <Field><code>val mistakes: List{'<'}Mistake{'>'}</code> The validation rows answered wrongly, the surest first.</Field>
        <Field><code>val suspects: List{'<'}Suspect{'>'}</code> The training rows whose label the model doubts.</Field>
        <Field><code>val temperature: Double?</code> The temperature calibration fitted; null when none was.</Field>
        <Field><code>val eceBefore: Double?</code> The calibration error before calibrating.</Field>
        <Field><code>val curve: List{'<'}CurvePoint{'>'}</code> Loss and accuracy by epoch.</Field>
        <h3 id="type-baseline">Baseline <span className="type-kind">data class</span></h3>
        <p>The scores of the version before a fine-tune or calibration, on the same rows, to compare against.</p>
        <Field><code>val version: Int?</code> The version compared against.</Field>
        <Field><code>val accuracy: Double</code> Its accuracy.</Field>
        <Field><code>val macroF1: Double</code> Its macro F1.</Field>
        <Field><code>val perLabelF1: Map{'<'}String, Double{'>'}</code> Its F1 by label.</Field>
        <Field><code>val ece: Double?</code> Its calibration error.</Field>
        <h3 id="type-reliabilitybin">ReliabilityBin <span className="type-kind">data class</span></h3>
        <p>One band of scores (say 0.8 to 0.9) with how often the answers in it were right.</p>
        <Field><code>val from: Double</code> The bin's lowest score.</Field>
        <Field><code>val to: Double</code> Its highest score.</Field>
        <Field><code>val count: Int</code> How many answers fell in it.</Field>
        <Field><code>val confidence: Double</code> Their average score.</Field>
        <Field><code>val accuracy: Double</code> How often they were right.</Field>
        <h3 id="type-selectivepoint">SelectivePoint <span className="type-kind">data class</span></h3>
        <p>What a score gate would do: answering only above this score keeps this share of rows, with this accuracy.</p>
        <Field><code>val threshold: Double</code> The score gate.</Field>
        <Field><code>val coverage: Double</code> The share of rows scored at or above it.</Field>
        <Field><code>val accuracy: Double</code> Their accuracy.</Field>
        <Field><code>val kept: Int</code> How many rows that is.</Field>
        <h3 id="type-mistake">Mistake <span className="type-kind">data class</span></h3>
        <p>A validation row the model answered wrongly, with both scores.</p>
        <Field><code>val text: String?</code> The row's text; null when the model doesn't keep texts.</Field>
        <Field><code>val label: String</code> The label the row has.</Field>
        <Field><code>val answered: String</code> What the model answered.</Field>
        <Field><code>val score: Double</code> The answer's score.</Field>
        <Field><code>val labelScore: Double</code> The score it gave the right label.</Field>
        <h3 id="type-suspect">Suspect <span className="type-kind">data class</span></h3>
        <p>A training row whose label looks wrong to the model.</p>
        <Field><code>val text: String?</code> The row's text; null when the model doesn't keep texts.</Field>
        <Field><code>val label: String</code> The label the row has.</Field>
        <Field><code>val suggested: String</code> The label the heads that didn't see it would give.</Field>
        <Field><code>val score: Double</code> Their score for it.</Field>
        <Field><code>val labelScore: Double</code> Their score for the row's own label.</Field>
        <h3 id="type-leakage">Leakage <span className="type-kind">data class</span></h3>
        <p>Whether the rows a model was scored on repeat rows it learned from, which makes its scores look better than they are.</p>
        <Field><code>val checked: Int</code> How many validation rows were checked.</Field>
        <Field><code>val exact: Int</code> How many repeat a training row exactly.</Field>
        <Field><code>val near: Int</code> How many nearly repeat one.</Field>
        <Field><code>val pairs: List{'<'}RepeatedRow{'>'}</code> The repeating rows with the training row each repeats.</Field>
        <Field><code>val warning: String?</code> The warning to show; null when there is nothing to warn about.</Field>
        <Field><code>val repeated: Int</code> exact and near together.</Field>
        <h3 id="type-repeatedrow">RepeatedRow <span className="type-kind">data class</span></h3>
        <p>A scored row and the training row it repeats.</p>
        <Field><code>val text: String</code> The validation row.</Field>
        <Field><code>val training: String</code> The training row it repeats.</Field>
        <Field><code>val similarity: Double?</code> How alike they are, 1 for the same text; null for an exact repeat.</Field>
      </Section>
    </>
  );
}
