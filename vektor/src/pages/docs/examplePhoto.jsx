import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Photo to text to numbers";
export const description = "One model names a photo, the next one sorts it by that name";

/** The sections the side menu lists under the page */
export const sections = [
  ["photo-top", "The program"],
  ["photo-pass", "Between the models"],
];

export default function ExamplePhoto() {
  return (
    <>
      <Section id="photo-top">
        <h1>Photo to text to numbers</h1>
        <p>Two models in a row: the first names what is in a photo, the second turns that name into numbers and finds the shelf it belongs on. No shelf has to be a label the first model knows.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import org.amie.api.AmieModels
import kotlin.math.sqrt

val shelves = listOf("wild animals", "kitchen and food", "cars and roads", "music")

fun alike(a: FloatArray, b: FloatArray): Double {
    var dot = 0.0; var x = 0.0; var y = 0.0
    for (i in a.indices) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
    return dot / sqrt(x * y)
}

AmieModels.run("sort-photos") {
    // model 1 names what is in the photo, and is closed
    val seen = initMod(huggingFace("Xenova/vit-base-patch16-224", "vit")).use { it.predict("bear.jpg") }
    // model 2 turns that name and the shelves into numbers, which say the nearest
    initMod(huggingFace("Xenova/all-MiniLM-L6-v2", "minilm")).use { model ->
        fun vector(text: String): FloatArray { lateinit var out: FloatArray; model.answer(text) { v -> out = v }; return out }
        val name = vector(seen)
        println("$seen -> \${shelves.maxBy { alike(name, vector(it)) }}")
    }
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`brown bear, bruin, Ursus arctos -> wild animals`}</Code>
        </CodeBox>
      </Section>

      <Section id="photo-pass">
        <h2>What goes from one model to the next</h2>
        <ul>
          <li><code>use</code> gives back its last value and closes the model, so only one is in memory at a time.</li>
          <li>Here a <code>String</code> goes on. Numbers go the same way: a <code>FloatArray</code> or a <code>Tensor</code> into <code>run</code>, in <a href="modelsFurther-using-a-model.html#model-to-model">Model to model</a>.</li>
        </ul>
      </Section>
    </>
  );
}
