import { Code, CodeBox, Section, Table } from "../../components/index.js";

export const title = "Change a model while it answers";
export const description = "Three programs: one serves, one asks, one changes the model, and no request is lost";

/** The sections the side menu lists under the page */
export const sections = [
  ["adapter-top", "Serve it"],
  ["adapter-client", "The program that asks"],
  ["adapter-change", "Change it"],
  ["adapter-stays", "What can change"],
];

export default function ExampleAdapter() {
  return (
    <>
      <Section id="adapter-top">
        <h1>Change a model while it answers</h1>
        <p>An adapter is one address in front of any model. The program that asks knows the address only, so the model behind it can change while the program runs. Here each part is a program of its own.</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[4]}>{`vektor hf import Xenova/distilbert-base-uncased-finetuned-sst-2-english --model-name mood-a
vektor hf import Xenova/twitter-roberta-base-sentiment-latest --model-name mood-b
vektor adapter serve mood mood-a --port 8791
'mood-a' answers POST at http://127.0.0.1:8791/adapters/mood/predict`}</Code>
        </CodeBox>
      </Section>

      <Section id="adapter-client">
        <h2>The program that asks</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`import java.net.URI
import java.net.http.*
import java.time.Duration

val http = HttpClient.newHttpClient()
val request = HttpRequest.newBuilder(URI("http://127.0.0.1:8791/adapters/mood/predict"))
    .timeout(Duration.ofSeconds(2)).header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""{"text": "I loved every minute of it"}""")).build()

while (true) {
    println(http.send(request, HttpResponse.BodyHandlers.ofString()).body())
    Thread.sleep(20)
}`}</Code>
        </CodeBox>
      </Section>

      <Section id="adapter-change">
        <h2>Change it</h2>
        <p>From another terminal, with the other two running:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 4]}>{`vektor adapter use mood mood-b
'mood' answers with 'mood-b' now, before it 'mood-a' (512 ms); it takes text, inputs
vektor adapter use mood --field review=text
'mood' reads review as text`}</Code>
        </CodeBox>
        <p>The new model opens beside the old one, which goes on answering until the new one is ready. Asked 1,103 times in 35 seconds, with the model changed twice and once to one that isn't there: none failed, half were answered in 7 ms, the slowest in 45 ms.</p>
      </Section>

      <Section id="adapter-stays">
        <h2>What can change while it runs</h2>
        <Table>
          <thead><tr><th>Change</th><th>How</th><th>Requests</th></tr></thead>
          <tbody>
            <tr><td>The model</td><td><code>adapter use mood mood-b</code></td><td>go on</td></tr>
            <tr><td>The names of your fields</td><td><code>adapter use mood --field review=text</code></td><td>go on</td></tr>
            <tr><td>A model that doesn't open</td><td></td><td>go on, with the model before</td></tr>
            <tr><td>Port, host, path, key</td><td>stop it, <code>adapter serve mood --port 8800</code></td><td>fail until it is back</td></tr>
          </tbody>
        </Table>
        <p>If the program that serves stops, whoever asks gets a refused connection: ask again after a short wait. More of it: <a href="servingModels.html">Serving a model</a>.</p>
      </Section>
    </>
  );
}
