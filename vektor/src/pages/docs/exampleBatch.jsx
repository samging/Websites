import { Code, CodeBox, Entry, Section } from "../../components/index.js";

export const title = "A batch job";
export const description = "A program that runs, labels a file and ends";

/** The sections the side menu lists under the page */
export const sections = [
  ["batch-files-redirect", "The input"],
  ["batch-program-redirect", "The program"],
  ["batch-run-redirect", "Run it"],
];

export default function ExampleBatch() {
  return (
    <>
      <Section id="example-batch-job-top">
        <h1 id="page-example-batch-job">A batch job</h1>
        <p>A program that runs, labels a file and ends: it reads reviews from a CSV file, asks a model about each, and writes each review's label and score to another CSV file. Everything is done in one <code>AmieModels.run</code> block, which closes the model when the job is done.</p>
      </Section>

      <Section id="batch-files-redirect">
        <h2 id="the-input">The input</h2>
        <p>The build is <a href="firstRun.html">First program</a>'s Kotlin one, named <code>label-reviews</code>. The input is <code>reviews.csv</code>, beside the build file: an id and a text on each line, after a header.</p>
        <CodeBox label="reviews.csv">
          <Code>{`id,text
1,The battery lasts all day and the screen is gorgeous
2,Stopped working after a week
3,Exactly what I ordered and it arrived early
4,The worst customer service I have ever had
5,Pretty good for the price
6,I would not buy it again
7,Setup took two minutes and everything just worked
8,It broke the first time I dropped it`}</Code>
        </CodeBox>
      </Section>

      <Section id="batch-program-redirect">
        <h2 id="the-program">The program</h2>
        <CodeBox label="Main.kt">
          <Code lang="kotlin">{`package demo

import org.amie.api.AmieModels
import java.io.File

fun main() {
    val input = File("reviews.csv")
    val output = File("labeled.csv")

    // id,text after the header line
    val rows = input.readLines().drop(1).filter { it.isNotBlank() }
        .map { it.substringBefore(',') to it.substringAfter(',') }

    val counts = AmieModels.run("label-reviews") {
        val model = initMod(huggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2"))
        val counts = mutableMapOf<String, Int>()
        output.printWriter().use { out ->
            out.println("id,label,score")
            for ((id, text) in rows) {
                val best = model.scores(text).entries.first()
                out.println("$id,\${best.key},\${"%.4f".format(best.value)}")
                counts.merge(best.key, 1, Int::plus)
            }
        }
        counts
    }
    println("\${rows.size} reviews labeled into \${output.name}: $counts")
}`}</Code>
        </CodeBox>
        <Entry name={<><code>AmieModels.run("label-reviews") {'{'} ... {'}'}</code></>}>
          <p>A run: inside it the whole script API is there, and whatever the block opens is closed when it ends, however it ends. It returns the block's last value, here the counts.</p>
        </Entry>
        <Entry name={<>huggingFace(repo, "sst2")</>}>
          <p><code>importFromHub</code> inside a run: it downloads the model the first time and returns its name.</p>
        </Entry>
        <Entry name="initMod(name)">
          <p>Opens the model, for this run.</p>
        </Entry>
        <Entry name="model.scores(text).entries.first()">
          <p>The best label and its score.</p>
        </Entry>
        <Entry title="When the block ends">
          <p>Vektor closes the model and logs it in the AMP folder's <code>logs.txt</code>: <code>closed when ortClosable 'library:label-reviews' ended: 1 session closed</code>. A job leaves nothing open.</p>
        </Entry>
      </Section>

      <Section id="batch-run-redirect">
        <h2 id="run-it">Run it</h2>
        <p>It uses the app's own AMP folder, the one the <code>vektor</code> command uses; <code>AMIE_AMP_DIR=/path/to/AMP</code> in the environment names another.</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2]}>{`gradle run -q
8 reviews labeled into labeled.csv: {POSITIVE=3, NEGATIVE=5}`}</Code>
        </CodeBox>
        <p>It writes <code>labeled.csv</code>:</p>
        <CodeBox label="labeled.csv">
          <Code>{`id,label,score
1,POSITIVE,0.9999
2,NEGATIVE,0.9997
3,POSITIVE,0.9909
4,NEGATIVE,0.9998
5,POSITIVE,0.9999
6,NEGATIVE,0.9985
7,NEGATIVE,0.9686
8,NEGATIVE,0.7673`}</Code>
        </CodeBox>
        <p>Row 7, <em>Setup took two minutes and everything just worked</em>, is a happy review, and the model says NEGATIVE, 0.9686 sure. This model learned from film reviews and can be confidently wrong elsewhere: check a sample of a model's answers on your own data before you trust it. Row 8's 0.7673 is the kind of low score worth a look too. For labels of your own, <a href="exampleTraining.html">train a model</a>.</p>
      </Section>
    </>
  );
}
