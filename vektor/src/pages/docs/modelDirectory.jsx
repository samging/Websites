import { Code, CodeBox, Entry, Label, Section } from "../../components/index.js";

/** The sections the side menu lists under the page */
export const sections = [
  ["the-models-folder", "Models"],
  ["services", "Keycloak and the backend"],
];

export default function ModelDirectory() {
  return (
    <>
      <Section>
        <h2 id="the-models-folder">The models folder</h2>
        <Entry name={<><code>models/bert/</code>, <code>models/bert/bge/</code></>}>
          <p>The NER model and the bge encoder every intent model is trained on; <code>./scripts/setup.sh</code> puts them there</p>
          <p><Label>Was, before November 2026:</Label> the same</p>
        </Entry>
        <Entry name={<><code>models/intents/{'<'}name{'>'}/</code></>}>
          <p>The trained intent models (the table above), with <code>models/intents/modules.json</code> as their registry</p>
          <p><Label>Was, before November 2026:</Label> <code>modules/</code></p>
        </Entry>
        <Entry name={<><code>models/text/{'<'}name{'>'}/</code></>}>
          <p>The text models, Llama and Qwen: ONNX Runtime GenAI exports</p>
          <p><Label>Was, before November 2026:</Label> <code>textModels/</code></p>
        </Entry>
        <Entry name={<><code>models/speech/{'<'}name{'>'}/</code></>}>
          <p>Whisper and the voices <code>speech.jar</code> runs</p>
          <p><Label>Was, before November 2026:</Label> <code>pluginDir/config/speech/models/</code></p>
        </Entry>
        <Entry name={<><code>models/imported/{'<'}name{'>'}/</code></>}>
          <p>Models brought in from outside, such as a Hugging Face repo: the downloaded files under their repo paths (<code>onnx/model.onnx</code> stays as it is) and a <code>source.json</code>; <code>initMod("{'<'}name{'>'}")</code> opens one</p>
          <p><Label>Was, before November 2026:</Label> new</p>
        </Entry>
        <p>The app moves an older folder into place when it starts (<code>ModelsMigration</code>, before anything reads a model): an old folder whose new one isn't there yet is renamed, on the same volume, so nothing is copied; a symbolic link moves as a link. When both are there nothing moves: the app reads the new one and the console says which folder to tidy. Nothing is deleted or overwritten, and every move is logged. A folder that can't be written is read as it is. <code>speech.jar</code> reads its models where <code>models=</code> in <code>pluginDir/config/speech/speech.properties</code> says, so the move sets that to <code>models/speech</code> when the setting is empty or names a folder that is gone; a setting that names a folder that is there is left alone. <code>ModelFolders</code> is the one owner of these paths in the code; until the next release it still reads an old folder whose new one isn't there.</p>
        <p>An imported model's <code>source.json</code> says where it came from and which format to open it in:</p>
        <CodeBox label="JSON">
          <Code lang="json">{`{
  "source": "huggingface",
  "repo": "owner/name",
  "revision": "<commit sha>",
  "format": "onnx",
  "files": [{ "path": "onnx/model.onnx", "size": 90387630 }],
  "downloadedAt": "2026-11-06T10:00:00Z",
  "task": "text-classification",
  "labels": ["greeting", "lights", "weather"]
}`}</Code>
        </CodeBox>
        <p><code>format</code> is <code>onnx</code>, <code>torchscript</code>, <code>tensorflow</code> or <code>tflite</code>; <code>task</code> is the Hub's pipeline tag (null when it has none) and <code>labels</code> what the model's <code>config.json</code> names (<code>id2label</code>, in order), both read by the Models page without opening the model; a <code>source.json</code> from before has neither, which reads as none. A download in progress lives in <code>models/imported/.incoming/{'<'}name{'>'}/</code>, each file as <code>{'<'}path{'>'}.part</code> until its size checks. The folder moves into place only when it is whole, so a folder under <code>models/imported</code> is always complete. A download cancelled from the Models page removes its <code>.incoming</code> folder; one cut short in any other way leaves it, for the next download to go on from.</p>
      </Section>

      <Section id="services">
        <h2>Keycloak and the backend</h2>
        <p><code>keycloak.json</code> is written with defaults on first start:</p>
        <CodeBox label="JSON">
          <Code lang="json">{`{
  "baseUrl": "http://localhost:8080",
  "realm": "master",
  "clientId": "vektor",
  "clientSecret": "<the vektor client's secret>",
  "redirectPort": 48080
}`}</Code>
        </CodeBox>
        <p>Environment variables <code>KEYCLOAK_URL</code>, <code>KEYCLOAK_REALM</code>, <code>KEYCLOAK_CLIENT_ID</code>, <code>KEYCLOAK_CLIENT_SECRET</code> override it.</p>
        <p><code>backend.json</code> names the Vektor backend, the website and the S3 service that keeps package jars; <code>AMIE_BACKEND_URL</code>, <code>AMIE_SITE_URL</code> and <code>AMIE_S3_URL</code> override it. With Keycloak on port 8080, run the backend on another port (<code>AMIE_BACKEND_PORT=8090</code>) and set <code>baseUrl</code> here.</p>
      </Section>
    </>
  );
}
