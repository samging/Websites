import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: builds and versions";
export const description = "What a build, a fine-tune and a model's versions are made of";

/** The sections the side menu lists under the page */
export const sections = [
  ["types-api-builds-and-versions", "Types"],
];

export default function LibraryApiBuilds() {
  return (
    <>
      <Section id="libraryApiBuilds-top">
        <h1 id="page-api-builds-and-versions">API: builds and versions</h1>
        <p>What a build, a fine-tune and a model's versions are made of: <code>modelBuilder</code>, <code>fineTune</code>, <code>versions</code> and <code>queue</code> (on <a href="libraryApiTraining.html">data and training</a>) hand them to you.</p>
      </Section>

      <Section id="types-api-builds-and-versions">
        <h2 id="types">Types</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-candidateresult">CandidateResult <span className="type-kind">data class</span></h3>
        <p>How one head did in a build: its scores, size and training curve, and whether the build kept it.</p>
        <Field><code>val architecture: String</code> The head, in words.</Field>
        <Field><code>val hidden: List{'<'}Int{'>'}</code> Its hidden layers' widths.</Field>
        <Field><code>val epochs: Int</code> The epochs it trained.</Field>
        <Field><code>val parameters: Long</code> Its number of weights.</Field>
        <Field><code>val accuracy: Double</code> Its validation accuracy.</Field>
        <Field><code>val macroF1: Double</code> Its validation macro F1.</Field>
        <Field><code>val trainAccuracy: Double</code> Its accuracy on the rows it trained on; far above accuracy means it overfits.</Field>
        <Field><code>val finalLoss: Double</code> Its loss at the end of training.</Field>
        <Field><code>val chosen: Boolean</code> Whether the build kept it.</Field>
        <Field><code>val perLabelF1: Map{'<'}String, Double{'>'}</code> F1 per label on the validation rows, so the heads can be compared label by label</Field>
        <Field><code>val insights: List{'<'}String{'>'}</code> What the diagnostics say about this head: memorising, barely above the majority label, weak labels</Field>
        <Field><code>val cvAccuracy: Double?</code> Cross-validation, when the build ran it: the mean accuracy and macro F1 over the folds, and the spread of the macro F1</Field>
        <Field><code>val cvMacroF1: Double?</code> Its macro F1 averaged over the folds.</Field>
        <Field><code>val cvSpread: Double?</code> How much the folds differ.</Field>
        <Field><code>val folds: Int?</code> How many folds.</Field>
        <Field><code>val stoppedAt: Int?</code> The epoch early stopping stopped at, and the one whose weights were kept; null when every epoch ran</Field>
        <Field><code>val keptEpoch: Int?</code> The epoch whose weights were kept.</Field>
        <Field><code>val curve: List{'<'}CurvePoint{'>'}</code> The learning curve, at most about 40 points over the epochs</Field>
        <h3 id="type-curvepoint">CurvePoint <span className="type-kind">data class</span></h3>
        <p>One epoch of training: loss and accuracy on the training rows and on the validation rows.</p>
        <Field><code>val epoch: Int</code> The epoch.</Field>
        <Field><code>val loss: Double</code> The training loss.</Field>
        <Field><code>val accuracy: Double</code> The training accuracy.</Field>
        <Field><code>val validationLoss: Double?</code> The loss on the validation rows.</Field>
        <Field><code>val validationAccuracy: Double?</code> The accuracy on them.</Field>
        <Field><code>val monitorLoss: Double?</code> The loss on the rows early stopping watched, when it was on</Field>
        <h3 id="type-finetuneplan">FineTunePlan <span className="type-kind">data class</span></h3>
        <p>What a fine-tune would do, worked out without training, from <code>planFineTune</code>: the rows it would take, the labels it would add, the rows it would drop and why. Check <code>ok</code> before you run <code>fineTune</code>.</p>
        <Field><code>val modelName: String</code> The model the fine-tune is for.</Field>
        <Field><code>val version: Int</code> The version it has now, kept when the fine-tune makes the next one</Field>
        <Field><code>val labels: List{'<'}String{'>'}</code> The labels the model has now.</Field>
        <Field><code>val rows: Int</code> Rows it would train on, after the preprocessor</Field>
        <Field><code>val dropped: Map{'<'}String, Int{'>'}</code> Rows the preprocessor would drop, by reason</Field>
        <Field><code>val known: Map{'<'}String, Int{'>'}</code> Rows per label of the ones it has</Field>
        <Field><code>val newLabels: Map{'<'}String, Int{'>'}</code> Rows per label it would add</Field>
        <Field><code>val tooFew: List{'<'}String{'>'}</code> New labels with fewer rows than a new label needs</Field>
        <Field><code>val nearMisses: Map{'<'}String, String{'>'}</code> New label → the label it has that it is probably a misspelling of</Field>
        <Field><code>val replayRows: Int</code> How many earlier rows it would replay.</Field>
        <Field><code>val replayedFrom: List{'<'}String{'>'}</code> The files those rows come from.</Field>
        <Field><code>val notFound: List{'<'}String{'>'}</code> Files it was trained on that are not in AMP/ any more, so they can't be replayed</Field>
        <Field><code>val relabeled: Int</code> New rows that give a text it learned under another label</Field>
        <Field><code>val minNewLabelRows: Int</code> The rows a new label needs to be added.</Field>
        <Field><code>val problems: List{'<'}String{'>'}</code> Why it can't start at all</Field>
        <Field><code>val ok: Boolean</code> Whether the fine-tune could start as planned.</Field>
        <h3 id="type-version">Version <span className="type-kind">data class</span></h3>
        <p>One version of a model you built, from <code>versions(name)</code>: what made it, its scores and whether it is the current one. <code>rollback(name, number)</code> makes an earlier one current again.</p>
        <Field><code>val number: Int</code> The version's number.</Field>
        <Field><code>val current: Boolean</code> Whether it is the model now.</Field>
        <Field><code>val kind: String</code> build, fine-tune, calibration or rollback</Field>
        <Field><code>val createdAt: String</code> When it was made.</Field>
        <Field><code>val labels: List{'<'}String{'>'}</code> Its labels.</Field>
        <Field><code>val architecture: String?</code> Its head, in words.</Field>
        <Field><code>val parent: Int?</code> The version it was made from: the head a fine-tune started from, the one a rollback brought back</Field>
        <Field><code>val accuracy: Double?</code> Its validation accuracy.</Field>
        <Field><code>val macroF1: Double?</code> Its validation macro F1.</Field>
        <Field><code>val note: String?</code> What the run says about it: what it was fine-tuned on, which version came back</Field>
        <Field><code>val temperature: Double?</code> Its calibration temperature.</Field>
        <Field><code>val dir: File</code> Its folder.</Field>
        <h3 id="type-row">Row <span className="type-kind">data class</span></h3>
        <p>One text in a model's queue of texts to label, from <code>queue(name)</code>: the text, the label you gave it (empty until you do) and what the model answered.</p>
        <Field><code>val text: String</code> The text.</Field>
        <Field><code>val label: String</code> The label you gave it; empty while unlabeled.</Field>
        <Field><code>val guess: String</code> What the model answered.</Field>
        <Field><code>val score: String</code> The answer's score.</Field>
        <Field><code>val runnerUp: String</code> The model's second answer.</Field>
        <h3 id="type-embeddingcache">EmbeddingCache <span className="type-kind">object</span></h3>
        <p><code>embeddingCache</code> in a run: the sentence vectors kept on disk so the same text is never run through the encoder twice. See its size, or clear it.</p>
        <Field><code>val root: File</code> The cache's folder.</Field>
        <Entry name="of">
          <Signature>fun of(encoder: String): Store</Signature>
          <p>The store of an encoder folder, opened on first use</p>
        </Entry>
        <Entry name="key">
          <Signature>fun key(encoder: File): String</Signature>
          <p>Folder name of an encoder's store: its name and a hash of where it is and what its files weigh and when they changed</p>
        </Entry>
        <Entry name="describe">
          <Signature>fun describe(): List{'<'}String{'>'}</Signature>
          <p>One line per store: the encoder, how many vectors and their size on disk</p>
        </Entry>
        <Entry name="print">
          <Signature>fun print(): List{'<'}String{'>'}</Signature>
          <p>Prints <code>describe</code> in the console and returns its lines</p>
        </Entry>
        <Entry name="clear">
          <Signature>fun clear(): Long</Signature>
          <p>Every vector of every store, gone; they are made again the next time a text is embedded</p>
        </Entry>
        <Entry name="sizeOnDisk">
          <Signature>fun sizeOnDisk(): Long</Signature>
          <p>Bytes on disk across the stores</p>
        </Entry>
        <h3 id="type-store">Store <span className="type-kind">class</span></h3>
        <p>The cached vectors of one encoder; <code>embeddingCache.of(encoder)</code> gives it. Its members are Vektor's own.</p>
      </Section>
    </>
  );
}
