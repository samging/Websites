import { Code, CodeBox, Entry, Label, Section, When } from "../../components/index.js";

export const title = "Serving a model";

/** The sections the side menu lists under the page */
export const sections = [
  ["teaching-a-model-while-it-listens", "Teaching a model while it listens"],
  ["answering-only-when-it-is-sure", "Answering only when it is sure"],
  ["who-may-ask-and-how-much", "Who may ask and how much"],
  ["the-http-contract", "The HTTP contract"],
  ["from-a-script", "From a script"],
  ["adapters", "Adapters: one URL, any model"],
  ["served", "See everything that answers"],
];

export default function ServingModels() {
  return (
    <>
      <Section>
        <h1 id="serving-a-model">Serving a model</h1>
        <p>Every exported model can answer HTTP requests from inside the app.</p>
        <ol>
          <li>Open <strong>Models</strong> and select the model.</li>
          <li>The gear (⚙) at the right of its header opens the serving settings: <strong>Host</strong> (default <code>127.0.0.1</code>), <strong>Port</strong>, <strong>Path</strong> (default <code>/models/{'<'}name{'>'}</code>), the <strong>Methods</strong> (POST, GET), <strong>Min score</strong> and <strong>Fallback</strong> (<a href="#answering-only-when-it-is-sure">below</a>), and under <strong>Access</strong> who may ask and how much (<a href="#who-may-ask-and-how-much">below</a>). <strong>Save</strong> writes <code>AMP/models/intents/{'<'}name{'>'}/serving.json</code>.</li>
          <li><strong>Listen on :port</strong> starts the listener: the header says <code>listening 127.0.0.1:8765</code>, and <strong>Stop</strong> ends it. While the settings hold a value they can't take (a port, a min score, an origin, a limit), Listen and Save wait, and their tooltips say which to fix.</li>
        </ol>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`curl -X POST http://127.0.0.1:8765/models/intents/predict -d '{"text":"turn the lights on"}'
curl 'http://127.0.0.1:8765/models/intents/predict?text=turn+the+lights+on'`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`curl -X POST http://127.0.0.1:8765/models/intents/predict -d '{"text":"turn the lights on"}'
curl 'http://127.0.0.1:8765/models/intents/predict?text=turn+the+lights+on'`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`curl.exe -X POST http://127.0.0.1:8765/models/intents/predict -d '{"text":"turn the lights on"}'
curl.exe 'http://127.0.0.1:8765/models/intents/predict?text=turn+the+lights+on'`}</Code>
          </When>
        </CodeBox>
        <p>The POST and GET URLs are listed under the settings with <strong>Copy</strong> and <strong>Copy curl</strong>.</p>
        <ul>
          <li>Every request is appended to <code>AMP/models/intents/{'<'}name{'>'}/incoming.jsonl</code> (for a model that keeps no texts, the text's length instead of the text).</li>
          <li>Every request, whatever came of it (answered, 400, 401, 403, 405, 413, 429, 500, a CORS preflight), is also one line of the model's access log, <code>AMP/models/intents/{'<'}name{'>'}/access.log</code>, tab-separated: time, request id, client address, method, path <strong>without the query</strong> (a GET's text is in it), status, milliseconds, the text's length, the answer's bytes and what came of it, in fixed forms: an 8-hex-digit id, <code>12ms</code>, <code>in 17 chars</code>, <code>out 96B</code>, and the outcome (<code>lights 0.912</code>, <code>abstained</code>, <code>refused: …</code>, <code>preflight</code>, the error); status <code>0</code> means no answer was sent. It never holds a text, for any model. Each answer carries its id as the header <code>X-Request-Id</code>, so a client can name its line. Listening and stopping are lines of it too (with what the access settings require, and at the stop <code>stopped after 8 requests (1 failed, 2 refused)</code>). Past 2 MB it moves to <code>access.1.log</code>, the one before that going. The last twelve show under the settings in the <strong>Requests</strong> fold (closed until opened), newest first, errors in red, read again as the file grows. From a script, <code>accessLog("name", last = 20)</code> prints and returns them.</li>
          <li>The header's status tooltip counts what the listener did since it started: <em>8 requests, 5 abstained, 1 error, 2 refused</em> (refused: turned away by the <a href="#who-may-ask-and-how-much">access settings</a>).</li>
          <li>Changes to the settings apply after <strong>Stop</strong> and <strong>Listen</strong>; the settings say so while it listens. <strong>Save</strong> meanwhile keeps them for that next start, and Stop leaves what was saved as it is.</li>
          <li>Models that were listening when the app closed start listening again on the next launch.</li>
          <li>A new head of the model (a fine-tune, a build under the same name, a rollback, a <code>/retrain</code> from a client) never stops the listener: the new head is opened beside the one answering, put in its place once the answers in flight are done, and the old one is closed after. Every answer says which head gave it (<code>"version": 3</code>), the access log has a line for the swap, and the header's status tooltip counts the swaps.</li>
        </ul>
      </Section>

      <Section>
        <h2 id="teaching-a-model-while-it-listens">Teaching a model while it listens</h2>
        <p>A client that sees the model answer wrongly can correct it over the same port, without the Models page, and have the model retrained on its corrections while it goes on answering. Two routes stand beside <code>/predict</code> under the model's path:</p>
        <Entry name={<><code>POST {'<'}path{'>'}/teach</code> with <code>{'{'}"text": "lamp please", "label": "lights"{'}'}</code></>}>
          <p>Writes the sentence with its label at the top of the model's queue of texts to label, <code>AMP/{'<'}name{'>'}-to-label.csv</code>, the same file <strong>Teach</strong> on the page and <code>teach()</code> in a script write to; a text the queue has already gets the new label instead. A label the model knows is taken in its own spelling (<code>Lights</code> is <code>lights</code>); any other label is a new one, which a retrain learns once it has three rows or more</p>
          <p><Label>Answer:</Label> <code>200</code> <code>{'{'}"model": "intents", "version": 2, "text": "lamp please", "label": "lights", "queue": "intents-to-label.csv", "labeled": 4{'}'}</code></p>
        </Entry>
        <Entry name={<><code>DELETE {'<'}path{'>'}/teach</code> with <code>{'{'}"text": "lamp please"{'}'}</code> or <code>?text=lamp+please</code></>}>
          <p>Takes the sentence out of the queue, whatever the case it was written in; a sentence that isn't there changes nothing</p>
          <p><Label>Answer:</Label> <code>200</code> <code>{'{'}"model": "intents", "text": "lamp please", "removed": true, "label": "lights", "queue": "…", "labeled": 3{'}'}</code> (<code>"removed": false</code> and no <code>label</code> when it wasn't there)</p>
        </Entry>
        <Entry name={<><code>GET {'<'}path{'>'}/teach</code></>}>
          <p>The queue as it is: every row with its label (empty while unlabeled), the model's guess, its score and the runner-up</p>
          <p><Label>Answer:</Label> <code>200</code> <code>{'{'}"model": "intents", "version": 2, "queue": "…", "labeled": 3, "unlabeled": 5, "rows": [{'{'}"text": "…", "label": "lights", "guess": "weather", "score": 0.41, "runnerUp": "lights"{'}'}, …]{'}'}</code></p>
        </Entry>
        <Entry name={<><code>POST {'<'}path{'>'}/retrain</code></>}>
          <p>Starts a fine-tune on the labeled rows of the queue, in the background, and answers at once. The model keeps answering with the head it has until the new one is written; then the new head is opened, swapped in and the old one closed (<a href="#serving-a-model">above</a>), the queue is graded again with it, and the head before is kept as a version for a rollback. <code>?wait=true</code> or <code>{'{'}"wait": true{'}'}</code> holds the answer until it is over</p>
          <p><Label>Answer:</Label> <code>202</code> <code>{'{'}"model": "intents", "status": "running", "version": 2, "labeled": 3, "from": 2, "rows": 3, "startedAt": "…", "phase": "training 12/40 · …"{'}'}</code>; with <code>wait</code>, <code>200</code> with <code>"status": "done"</code>, <code>"to": 3</code>, <code>"detail": "fine-tune v2 → v3 · accuracy 0.900 → 0.967 on …"</code>, or <code>500</code> with <code>"status": "failed"</code> and the reason in <code>detail</code></p>
        </Entry>
        <Entry name={<><code>GET {'<'}path{'>'}/retrain</code></>}>
          <p>How the last retrain went, or <code>"status": "idle"</code> with how many labeled rows wait</p>
          <p><Label>Answer:</Label> <code>200</code> as above</p>
        </Entry>
        <Entry name={<><code>POST {'<'}path{'>'}/retrain</code> while one runs, while the page builds or fine-tunes anything, or with no labeled row in the queue</>}>
          <p>Refused; nothing changes</p>
          <p><Label>Answer:</Label> <code>409</code> <code>{'{'}"error": "nothing to learn: intents-to-label.csv has no labeled rows; POST a text and its label to /models/intents/teach first", "status": "idle", …{'}'}</code></p>
        </Entry>
        <Entry name={<><code>POST {'<'}path{'>'}/teach</code> for a model that keeps no texts, or one renamed or destroyed meanwhile</>}>
          <p>Refused: no text of another person's lands in a file</p>
          <p><Label>Answer:</Label> <code>409</code> <code>{'{'}"error": "…"{'}'}</code></p>
        </Entry>
        <Entry name={<><code>POST {'<'}path{'>'}/teach</code> without a text or a label, <code>DELETE</code> without a text</>}>
          <p><Label>Answer:</Label> <code>400</code> <code>{'{'}"error": "send {'{'}\"text\": \"...\", \"label\": \"...\"{'}'}"{'}'}</code></p>
        </Entry>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`curl -X POST http://127.0.0.1:8765/models/intents/teach -d '{"text": "lamp please", "label": "lights"}'
curl -X DELETE 'http://127.0.0.1:8765/models/intents/teach?text=lamp+please'
curl http://127.0.0.1:8765/models/intents/teach
curl -X POST 'http://127.0.0.1:8765/models/intents/retrain?wait=true'
curl http://127.0.0.1:8765/models/intents/retrain`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`curl -X POST http://127.0.0.1:8765/models/intents/teach -d '{"text": "lamp please", "label": "lights"}'
curl -X DELETE 'http://127.0.0.1:8765/models/intents/teach?text=lamp+please'
curl http://127.0.0.1:8765/models/intents/teach
curl -X POST 'http://127.0.0.1:8765/models/intents/retrain?wait=true'
curl http://127.0.0.1:8765/models/intents/retrain`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`curl.exe -X POST http://127.0.0.1:8765/models/intents/teach -d '{"text": "lamp please", "label": "lights"}'
curl.exe -X DELETE 'http://127.0.0.1:8765/models/intents/teach?text=lamp+please'
curl.exe http://127.0.0.1:8765/models/intents/teach
curl.exe -X POST 'http://127.0.0.1:8765/models/intents/retrain?wait=true'
curl.exe http://127.0.0.1:8765/models/intents/retrain`}</Code>
          </When>
        </CodeBox>
        <p>What a retrain does is exactly a <a href="modelsFurther.html#fine-tuning-teaching-a-model-more">fine-tune</a> on the queue with the default options, as <strong>Fine-tune on it</strong> under the queue on the page's Improve tab does: the rows it was trained on are replayed so it keeps what it knew, a label it doesn't know gets an output of its own, before and after are scored on the same held-out rows, and the console and the Metrics tab show the run. The rows stay in the queue after it (graded with the new head, so the Improve tab shows which it answers right now); take out of it what the model shouldn't learn again. A model that was fine-tuned on its queue names it under <em>fine-tuned on</em>, so the next retrain replays it.</p>
        <p>Lessons go through the <a href="#who-may-ask-and-how-much">access settings</a> as every request does: the key, the origins, the size and the minute all apply. Since a lesson changes the model, a request from another machine is answered <code>403 teaching from another machine needs a key</code> unless a <strong>Key</strong> is set; this machine's own requests teach as they are. One retrain runs at a time, over every model, and none while the page is building, fine-tuning or calibrating something (<code>409 busy fine-tuning weather</code>); the lessons meanwhile land in the queue and the next retrain takes them. The access log has a line per lesson (<code>taught: lights</code>, <code>forgot: weather</code>, <code>retrain: done v2 → v3</code>), never the text.</p>
      </Section>

      <Section>
        <h2 id="answering-only-when-it-is-sure">Answering only when it is sure</h2>
        <p>A model answers every text with its best label, however unsure it is. With <strong>Min score</strong> set, a request whose best score is under it is not answered with that label: the model abstains. It answers the <strong>Fallback</strong> label instead (such as <code>unknown</code>, scored at the min score), or no label when Fallback is empty, marks the answer <code>"abstained": true</code> and moves its own scores to <code>"ranking"</code>, so nothing it said is lost:</p>
        <CodeBox label="JSON">
          <Code>{`{"model": "intents", "predictions": [{"label": "unknown", "score": 0.75}], "abstained": true,
 "ranking": [{"label": "lights", "score": 0.41}, {"label": "music", "score": 0.28}, …]}`}</Code>
        </CodeBox>
        <p>At or over the min score the answer is the model's own with <code>"abstained": false</code>. Without a min score (empty, or 0) it is exactly as before, with no <code>abstained</code> key, and <code>serving.json</code> holds no <code>minScore</code> or <code>fallbackLabel</code>.</p>
        <p>Under Min score the settings suggest a value from the model's last run: the lowest score at which its answers were right 95% of the time on that run's rows, answering a tenth of them at least (<em>suggested 0.75: 95% right, answers 90%</em>; its tooltip says more, and <strong>Use 0.75</strong> puts it in the field). The scores tried are the gates the run kept, 0.05 apart, which the Metrics tab's chart of how far the scores can be trusted shows. A model right 95% of the time at any score needs none (<em>97% right at any score</em>), and of one that no score makes that right it says so (<em>no score keeps 95% right</em>): fine-tune or calibrate it first. A run of rows like the ones it will be asked suggests best; a calibrated model's scores mean what they say, so its min score holds better on new texts.</p>
        <p>Abstentions are counted in the header's status tooltip, the console line says what it would have answered (<code>-{'>'} unknown (abstained: lights 0.415 under 0.75)</code>), and <code>incoming.jsonl</code> keeps the model's own label and score with <code>"abstained": true</code>.</p>
      </Section>

      <Section>
        <h2 id="who-may-ask-and-how-much">Who may ask and how much</h2>
        <p>Out of the box a listener answers anyone who can reach its address, which on the default host <code>127.0.0.1</code> is this machine alone. Before serving on another host (<code>0.0.0.0</code>, a LAN address) or to a web page, the <strong>Access</strong> fold of the gear panel sets four limits. Each is off while its field is empty, and then the listener behaves as it did before there were any:</p>
        <Entry title={<><strong>Key</strong> (<code>apiKey</code>)</>}>
          <p>A request must send the key as the header <code>Authorization: Bearer {'<'}key{'>'}</code>. <strong>New key</strong> puts a random one in the field (32 characters), <strong>Copy</strong> copies it; the field shows it as dots</p>
          <p><Label>Past it:</Label> <code>401</code> <code>{'{'}"error": "send the key as the header Authorization: Bearer {'<'}key{'>'}"{'}'}</code>, with <code>WWW-Authenticate: Bearer realm="vektor"</code></p>
        </Entry>
        <Entry title={<><strong>Origins</strong> (<code>cors</code>)</>}>
          <p>The web pages that may call the model from a browser, as the browser names them: <code>https://app.example.com, http://localhost:3000</code>, or <code>*</code> for any. A request from one of them gets the CORS headers (<code>Access-Control-Allow-Origin</code> with its origin, <code>Vary: Origin</code>, <code>Access-Control-Expose-Headers: Retry-After</code>), on errors too, and its preflight (<code>OPTIONS</code>) a <code>204</code> with the methods and <code>OPTIONS</code>, the <code>Content-Type</code> and <code>Authorization</code> headers allowed and <code>Access-Control-Max-Age: 600</code>. Without Origins an <code>OPTIONS</code> gets <code>405</code></p>
          <p><Label>Past it:</Label> a browser's request from a page not on the list: <code>403</code> <code>{'{'}"error": "the origin https://elsewhere.example is not allowed"{'}'}</code>. A request without an <code>Origin</code> header (curl, a server, another program) isn't a browser's and goes on</p>
        </Entry>
        <Entry title={<><strong>Max bytes</strong> (<code>maxBodyBytes</code>)</>}>
          <p>The most bytes a request's body, or a GET's text, may have. A body is read no further than one byte past it, and not at all when its <code>Content-Length</code> says it is over</p>
          <p><Label>Past it:</Label> <code>413</code> <code>{'{'}"error": "the request is over 4096 bytes"{'}'}</code>, and the model isn't asked</p>
        </Entry>
        <Entry title={<><strong>Per minute</strong> (<code>rateLimitPerMinute</code>)</>}>
          <p>How many requests a minute it answers, every client together, counted over the last 60 seconds</p>
          <p><Label>Past it:</Label> <code>429</code> <code>{'{'}"error": "over 60 requests a minute; try again in 12 s"{'}'}</code>, with <code>Retry-After: 12</code></p>
        </Entry>
        <p>They are checked origin, method, key, per minute, then size: a request without the key uses up none of the minute, an oversized one does. A request turned away is logged in the console without its text, is never written to <code>incoming.jsonl</code>, and counts as <strong>refused</strong> in the header's tooltip. With a key set, <strong>Copy curl</strong> sends it:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`curl -s -X POST http://127.0.0.1:8765/models/intents/predict -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer 3q2-7wEAAAB9pY1vX0dYb1JnS2hRcFdN' -d '{"text": "turn the lights on"}'`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`curl -s -X POST http://127.0.0.1:8765/models/intents/predict -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer 3q2-7wEAAAB9pY1vX0dYb1JnS2hRcFdN' -d '{"text": "turn the lights on"}'`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`curl.exe -s -X POST http://127.0.0.1:8765/models/intents/predict -H 'Content-Type: application/json' \`
  -H 'Authorization: Bearer 3q2-7wEAAAB9pY1vX0dYb1JnS2hRcFdN' -d '{"text": "turn the lights on"}'`}</Code>
          </When>
        </CodeBox>
        <p>The key is kept in <code>serving.json</code> as it is, on this machine: Publish never sends it, and neither do the model's versions. Anyone who can read the AMP folder can read it, so a key guards the port, not the files. A new key, or none, applies after <strong>Stop</strong> and <strong>Listen</strong>, as every setting does.</p>
      </Section>

      <Section>
        <h2 id="the-http-contract">The HTTP contract</h2>
        <Entry name={<><code>POST {'<'}path{'>'}/predict</code> with <code>{'{'}"text": "…"{'}'}</code> or a plain-text body</>}>
          <p><code>200</code> <code>{'{'}"model": "intents", "predictions": [{'{'}"label": "lights", "score": 0.97{'}'}, …]{'}'}</code>, best first</p>
        </Entry>
        <Entry name={<><code>GET {'<'}path{'>'}/predict?text=…</code></>}>
          <p>the same</p>
        </Entry>
        <Entry title={<>a model with a <strong>Min score</strong> whose best score reaches it</>}>
          <p>the same, with <code>"abstained": false</code></p>
        </Entry>
        <Entry title={<>a model with a <strong>Min score</strong> whose best score is under it</>}>
          <p><code>200</code> <code>{'{'}"model": "intents", "predictions": [{'{'}"label": "unknown", "score": 0.75{'}'}], "abstained": true, "ranking": […]{'}'}</code>: the Fallback label scored at the min score, or <code>[]</code> without one, and the model's own scores under <code>ranking</code></p>
        </Entry>
        <Entry title={<>no text (empty body, no <code>text</code> key, no <code>?text=</code>)</>}>
          <p><code>400</code> <code>{'{'}"error": "send text as {'{'}\"text\": \"...\"{'}'}, a plain-text body or ?text="{'}'}</code></p>
        </Entry>
        <Entry title={<>a method not in the model's <strong>Methods</strong> list</>}>
          <p><code>405</code> <code>{'{'}"error": "PUT not allowed, use [POST, GET]"{'}'}</code></p>
        </Entry>
        <Entry title={<>with <strong>Access</strong> set: a browser page not in <strong>Origins</strong>, no key, too big, too many</>}>
          <p><code>403</code>, <code>401</code>, <code>413</code>, <code>429</code> (<a href="#who-may-ask-and-how-much">above</a>)</p>
        </Entry>
        <Entry title={<>with <strong>Origins</strong> set: a browser's preflight <code>OPTIONS</code> from a page on the list</>}>
          <p><code>204</code> with the CORS headers</p>
        </Entry>
        <Entry title="the model threw while answering">
          <p><code>500</code> <code>{'{'}"error": "…"{'}'}</code>, and the page's <strong>errors</strong> count goes up</p>
        </Entry>
        <Entry title="nothing listens on the port">
          <p>the connection is refused (no HTTP answer at all)</p>
        </Entry>
        <Entry name={<><code>POST</code>, <code>DELETE</code>, <code>GET {'<'}path{'>'}/teach</code> and <code>POST</code>, <code>GET {'<'}path{'>'}/retrain</code></>}>
          <p>the lessons: <a href="#teaching-a-model-while-it-listens">Teaching a model while it listens</a>; a method not in that route's list is <code>405</code></p>
        </Entry>
        <p>Every answer is <code>application/json</code>, and one from a model whose module says its version carries it (<code>"version": 2</code>, the head that answered). The path is <code>/models/{'<'}name{'>'}/predict</code> unless <strong>Path</strong> was changed. <code>/predict</code>, <code>/teach</code> and <code>/retrain</code> are always appended, so a Path of <code>/intents</code> serves <code>/intents/predict</code>, <code>/intents/teach</code> and <code>/intents/retrain</code>.</p>
      </Section>

      <Section>
        <h2 id="from-a-script">From a script</h2>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val url = serve("intents", port = 8765)
log(url ?: "not started")
stopServing("intents")
serve("intents", minScore = 0.75, fallbackLabel = "unknown")
accessLog("intents", last = 5)`}</Code>
        </CodeBox>
        <p><code>serve</code> gives null when it couldn't start, and the console says why. With <code>minScore = 0.75</code> the model abstains under that score. <code>accessLog</code> prints and returns the last lines of the access log, here five.</p>
        <p><code>serve("name")</code> with no other argument reuses what the page saved in <code>serving.json</code>; a port, host, path, methods, min score or fallback given here are saved there too, and the access settings saved on the page stay as they are. <code>minScore = 0.0</code> turns a saved gate off, as emptying Min score on the page does, and <code>fallbackLabel = ""</code> takes a saved fallback away. The full example with the request code and every error handled is in the <a href="furtherApi-sessions-see-what.html#serve-a-model-and-call-it-over-http">Cookbook</a>. Four reasons a start fails, each one Error line in the console: a min score outside 0 to 1, the model cannot be loaded, the port is already taken by another program, or the path is already served by another model on that port.</p>
      </Section>

      <Section>
        <h2 id="adapters">Adapters: one URL, any model</h2>
        <p>An adapter is one local URL for whichever model answers now. The application keeps calling it while the model behind it changes, from any terminal:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor adapter serve app resnet-18
vektor adapter use app greetings
vektor adapter use app resnet-18 --keep
vektor adapter use app --field review=text
vektor adapter list
vektor adapter remove app`}</Code>
        </CodeBox>
        <ul>
          <li><code>serve</code> answers at <code>http://127.0.0.1:8770/adapters/app/predict</code> until Ctrl-C</li>
          <li><code>use</code>, from another terminal, makes another model answer from now on</li>
          <li><code>--keep</code> keeps the model before in memory, to go back to at once</li>
          <li><code>--field review=text</code> lets your request call the text <code>review</code></li>
          <li><code>list</code> shows the adapters, their models, and which are answering</li>
          <li><code>remove</code> forgets one that isn't running</li>
        </ul>
        <p>The same request reaches a model of any kind, and the answer always has the same form:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2]}>{`curl --data-binary @cat.jpg http://127.0.0.1:8770/adapters/app/predict
{"adapter":"app","model":"resnet-18","answer":"tabby","predictions":[{"label":"tabby","score":0.47},...],"outputs":{},"ms":21}
curl -H 'Content-Type: application/json' -d '{"text": "turn the lights on"}' http://127.0.0.1:8770/adapters/app/predict`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2]}>{`curl --data-binary @cat.jpg http://127.0.0.1:8770/adapters/app/predict
{"adapter":"app","model":"resnet-18","answer":"tabby","predictions":[{"label":"tabby","score":0.47},...],"outputs":{},"ms":21}
curl -H 'Content-Type: application/json' -d '{"text": "turn the lights on"}' http://127.0.0.1:8770/adapters/app/predict`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2]}>{`curl.exe --data-binary '@cat.jpg' http://127.0.0.1:8770/adapters/app/predict
{"adapter":"app","model":"resnet-18","answer":"tabby","predictions":[{"label":"tabby","score":0.47},...],"outputs":{},"ms":21}
curl.exe -H 'Content-Type: application/json' -d '{"text": "turn the lights on"}' http://127.0.0.1:8770/adapters/app/predict`}</Code>
          </When>
        </CodeBox>
        <Entry title="What a request holds">
          <p><code>{'{'}"text": "…"{'}'}</code>, <code>{'{'}"image": "{'<'}base64{'>'}"{'}'}</code>, <code>{'{'}"audio": "{'<'}base64{'>'}"{'}'}</code>, <code>{'{'}"inputs": {'{'}"name": [[…]]{'}'}{'}'}</code>, plain text, or the bytes of an image or a sound. It may hold several: each model gets what it takes, encoded as it wants it (tokens, a photo in its size, a spectrogram, a tensor of its shape and type). Images are png, jpeg, gif or bmp, sounds wav, aiff or au, 64 MB at most. <code>--field review=text</code> says what the application calls it</p>
        </Entry>
        <Entry title="What it answers">
          <p><code>model</code>, <code>answer</code>, <code>predictions</code> and <code>outputs</code>, always. A classifier fills the first three and a text model <code>answer</code>. A model that is neither (a detector, an embedder) fills <code>outputs</code> with its tensors. A request the model can't take is a <code>422</code> that says what it does take</p>
        </Entry>
        <Entry title="Changing the model">
          <p>The new model is opened beside the old one, which finishes the requests it has and is then closed. No request waits and none is refused; both are in memory for that moment. A model that doesn't open changes nothing. <a href="exampleAdapter.html">Seen while a program asks</a></p>
          <p>The names of your fields change the same way, with <code>--field</code>. The port, host, path and key are its address: stop it to change those</p>
          <p>Over HTTP: <code>PUT http://127.0.0.1:8770/adapters/app/model</code> with <code>{'{'}"model": "name", "keep": true{'}'}</code>, by a name of the AMP folder and never a path. <code>GET http://127.0.0.1:8770/adapters/app</code> says which model answers, what it takes and which are in memory</p>
        </Entry>
        <Entry name={<><code>--port</code>, <code>--path</code>, <code>--optim</code></>}>
          <p>Another port than 8770; the address a <code>serve</code> had, such as <code>/models/greetings</code>, so an application's URL stays as it was; the model on ExecuTorch when it can be</p>
        </Entry>
        <Entry name={<><code>--host</code>, <code>--key</code></>}>
          <p>An adapter answers this machine only. Another host needs <code>--key '$ENV:NAME'</code>, a key read from the environment, which requests send as <code>Authorization: Bearer {'<'}key{'>'}</code></p>
        </Entry>
        <p>The settings are kept in <code>AMP/adapters/{'<'}name{'>'}.json</code>, so <code>vektor adapter serve app</code> starts again with the model it had. From a script or a program:</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`val a = adapter("app", "resnet-18")
log(a.url)
a.use("greetings")
a.use(model, keep = true)
a.close()`}</Code>
        </CodeBox>
        <p><code>a.url</code> is <code>http://127.0.0.1:8770/adapters/app/predict</code>. <code>use</code> takes a model's name, or a model the script has open; with <code>keep = true</code> the one before stays in memory.</p>
      </Section>

      <Section>
        <h2 id="served">See everything that answers</h2>
        <p><code>vektor served</code> lists the served models, the adapters with the model behind each, and the graphs shown, from every Vektor process that uses the same AMP folder:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5]}>{`vektor served
KIND     NAME  MODEL                    TAKES  REQUESTS  IN                                 URL
model    maid  maid                     text   1         vektor model serve maid, pid 76484   http://127.0.0.1:8765/models/maid/predict
adapter  app   maid (dummy kept)        text   2         vektor adapter serve app, pid 76485  http://127.0.0.1:8770/adapters/app/predict
graph    maid  intents/maid/model.onnx                   vektor onnx view, pid 76486          http://localhost:8080/
vektor served graph app
vektor served stop app`}</Code>
        </CodeBox>
        <p><code>served graph</code> draws the ONNX graph of the model behind it, in the browser. <code>served stop</code> stops it, whichever terminal it was started in.</p>
        <p>Saved adapters that aren't running are listed too. An address that needs a key says so, and the key is never shown. When several have one name, <code>served stop adapter:app</code> or <code>{'<'}pid{'>'}:app</code> says which; <code>served stop all</code> stops everything.</p>
        <p>At the interpreter's prompt, <code>:served</code> lists them and <code>:graph resnet-18</code> draws a model's graph. There <code>adapter serve</code>, <code>model serve</code> and <code>onnx view</code> give the prompt back at once and go on until Vektor is left. <code>vektor adapter use app</code> without a model lets you pick one from a list.</p>
      </Section>
    </>
  );
}
