import { Code, CodeBox, Section } from "../../components/index.js";

export const title = "Names in a text";
export const description = "Find the people and places a text names";

/** The sections the side menu lists under the page */
export const sections = [
  ["names-top", "The program"],
  ["names-read", "Reading the marks"],
];

export default function ExampleNames() {
  return (
    <>
      <Section id="names-top">
        <h1>Names in a text</h1>
        <p>A named entity model marks each piece of a text: a person, a place, an organization or none.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import vektor.withInterpreter

withInterpreter {
    initModel(importFromHuggingFace("Xenova/bert-base-NER", "ner")).use { it.run("Ada Lovelace worked with Charles Babbage in London.").forEach(::println) }
}`}</Code>
        </CodeBox>
        <CodeBox label="Output">
          <Code>{`Ada:B-PER
Love:I-PER
##lace:I-PER
worked:O
with:O
Charles:B-PER
Ba:I-PER
##bba:I-PER
##ge:I-PER
in:O
London:B-LOC
.:O
[SEP]:O`}</Code>
        </CodeBox>
      </Section>

      <Section id="names-read">
        <h2>Reading the marks</h2>
        <ul>
          <li><code>B-</code> begins a name and <code>I-</code> goes on with it: <code>PER</code> a person, <code>LOC</code> a place, <code>ORG</code> an organization, <code>MISC</code> another. <code>O</code> is no name.</li>
          <li><code>##</code> joins a piece to the one before it, so <code>Love</code> and <code>##lace</code> are one word.</li>
        </ul>
      </Section>
    </>
  );
}
