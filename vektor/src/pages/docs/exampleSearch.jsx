import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Search by meaning";
export const description = "Find the note that answers a question, with a text embedding model";

/** The sections the side menu lists under the page */
export const sections = [
  ["search-top", "The program"],
  ["search-how", "How it works"],
];

export default function ExampleSearch() {
  return (
    <>
      <Section id="search-top">
        <h1>Search by meaning</h1>
        <p>An embedding model turns a text into numbers, and texts that mean the same get numbers that point the same way. This finds the note that answers a question, though they share no word.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import kotlin.math.sqrt
import vektor.withInterpreter

val notes = listOf("The invoice is due on Friday", "Our cat sleeps all day", "The server ran out of memory", "Paris is lovely in spring")

fun alike(a: FloatArray, b: FloatArray): Double {
    var dot = 0.0; var x = 0.0; var y = 0.0
    for (i in a.indices) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
    return dot / sqrt(x * y)
}

withInterpreter {
    initModel(importFromHuggingFace("Xenova/all-MiniLM-L6-v2", "minilm")).use { model ->
        fun vector(text: String): FloatArray { lateinit var out: FloatArray; model.answer(text) { v -> out = v }; return out }
        val vectors = notes.map(::vector)
        val asked = vector("When do I have to pay?")
        notes.indices.sortedByDescending { alike(asked, vectors[it]) }.take(2)
            .forEach { println("\${"%.2f".format(alike(asked, vectors[it]))}  \${notes[it]}") }
    }
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`0.36  The invoice is due on Friday
0.03  Our cat sleeps all day`}</Code>
        </CodeBox>
      </Section>

      <Section id="search-how">
        <h2>How it works</h2>
        <ul>
          <li><code>answer(text) {'{ v -> … }'}</code> gives the text's vector, here 384 numbers, as a <code>FloatArray</code>.</li>
          <li><code>alike</code> is the cosine of two vectors: 1 is the same direction, 0 has nothing in common.</li>
          <li>For many notes, keep their vectors and make only the question's: the notes don't change.</li>
        </ul>
      </Section>
    </>
  );
}
