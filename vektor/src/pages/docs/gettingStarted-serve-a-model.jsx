import { Code, CodeBox, Entry, Label, Section, Table } from "../../components/index.js";

export const title = "Getting Started";

/** The sections the side menu lists under the page */
export const sections = [
  ["models-from-hub", "Models from Hub"],
  ["photos", "Photos"],
  ["encoder-decoder", "Encoder/Decoder"],
  ["optimize-models", "Optimize models"],
  ["onnx-graphs", "See and merge ONNX graphs"],
];

export default function GettingStartedServeAModel() {
  return (
    <>
      <Section id="serve-model">
        <h1 id="getting-started-5">Serve a model</h1>
        <p>A served model answers over HTTP. The command keeps running until Ctrl-C:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3]}>{`vektor model serve intents --port 8765
'intents' answers POST/GET at http://127.0.0.1:8765/models/intents/predict
Serving. Stop with Ctrl-C or SIGTERM.`}</Code>
        </CodeBox>
        <p>From another terminal, with a <code>POST</code> or a <code>GET</code>:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2]}>{`curl -X POST http://127.0.0.1:8765/models/intents/predict -d '{"text": "turn the lights on"}'
{"model":"intents","predictions":[{"label":"lights","score":0.97},...],"version":1}
curl 'http://127.0.0.1:8765/models/intents/predict?text=is+it+raining'`}</Code>
        </CodeBox>
        <p>Every request is added to the model's <code>incoming.jsonl</code>. In a script, <code>serve("intents", port = 8765)</code> returns the address, or null when it couldn't start, and <code>stopServing("intents")</code> ends it. A script that leaves a model serving keeps Vektor running after its last line. Keys, limits and the whole HTTP contract: <a href="servingModels.html">Serving a model</a>.</p>
      </Section>

      <Section>
        <h2 id="models-from-hub">Models from the Hub</h2>
        <p>Models of the Hugging Face Hub that run here, ONNX among them, are searched, looked at and imported into the folder of their type, <code>AMP/models/{'<'}type{'>'}/{'<'}name{'>'}</code> (<code>onnx</code>, <code>text</code> for a chat model, <code>speech</code> for a voice):</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor hf search sentiment --format onnx
vektor hf search whisper --task asr --limit 5
vektor hf info onnx-community/whisper-tiny.en
vektor hf import onnx-community/whisper-tiny.en --model-name whisper-tiny`}</Code>
        </CodeBox>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val whisper = initModel("whisper-tiny")
>>> huggingFace.search("bert", format = "onnx")
>>> val m = importFromHuggingFace("owner/repo")`}</Code>
        </CodeBox>
        <p>The tasks narrow a search: text-classification, ner, tts, asr, embeddings and more; <code>info</code> says which files run here, each with its whole size (its external data, <code>.onnx_data</code>, included), and which one an import takes. A repo with several files that run here (a full <code>model.onnx</code> beside quantized and fp16 ones, say) is picked at the terminal with the arrow keys: the same list, the one import takes under the cursor, up and down move it, Enter imports, <code>n</code> leaves. <code>--take 3</code> picks for a pipe or a script. A gated repo needs <a href="hfToken.html"><code>HF_TOKEN</code></a> in the environment. An ONNX, TorchScript or TensorFlow model already on disk is opened by its path with <code>importModel(File("/path/model.onnx"))</code>.</p>
        <p>The first <code>initModel</code> of a model checks it, as <code>vektor model check {'<'}name{'>'}</code> does again: an encoder (BERT, RoBERTa, DeBERTa, XLM-RoBERTa, ModernBERT) answers a text, a pair encodes an input of its kind and takes a decoder step, a model on tensors runs zeros in its shapes. Very roughly 5,000 ONNX models of the Hub answer this way, 7,000 with those that only run on tensors; an ONNX Runtime GenAI build (a <code>genai_config.json</code>) chats in <code>AMP/models/text</code>, and so does a decoder-only export (<code>onnx/model.onnx</code> with <code>position_ids</code> and a KV cache, as onnx-community and Xenova publish them): <code>initModel</code> runs it a token at a time, its keys and values fed back, with the chat template, end tokens and tokenizer of its repo.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val q = initModel("qwen2.5-0.5b-instruct")
>>> q.inference("""{"messages":[{"role":"user","content":"Name three colors."}],"temperature":0,"max_tokens":20}""")
[Three colors are red, blue, and yellow.]`}</Code>
        </CodeBox>
        <p>This model was imported with <code>vektor hf import onnx-community/Qwen2.5-0.5B-Instruct</code>.</p>
        <p>Feeds take the type the graph declares, float16 and bfloat16 among them (a q4f16 export, Phi-3's GenAI builds). A base model with no chat template (distilgpt2, llama2.c) continues the text it is given. A model whose single file is an encoder and a decoder at once (long-t5) answers a text too, one greedy token a run. A <code>tokenizer.json</code> written by a newer <code>tokenizers</code> than the app's (Kokoro, MMS-TTS, Supertonic, M2M100) is read in the older forms it knows. A model that takes token ids but came without a <code>tokenizer.json</code> says so, and names the model its <code>config.json</code> says it was trained from, whose <code>tokenizer.json</code> to put beside it. The estimate by architecture and the list to check are <code>vektor/ONNX_MODELS.txt</code> in the repository; the 178 of 200 tested models that pass are listed, with a search, on <a href="validModels.html">Valid models</a>. From Java, without a script, <code>vektor.initModel(name)</code> opens a model the same way (<a href="furtherApi-teach-a-model.html#from-java">From Java</a>).</p>
      </Section>

      <Section>
        <h3 id="photos">Photos</h3>
        <p>A model with one image input takes the path of a photo (jpg, png, gif or bmp):</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val m = initModel("resnet-18")
>>> m.inference("cat.jpg").first()`}</Code>
        </CodeBox>
        <p>Each line of <code>inference</code> is <code>label:probability</code>, the most likely first.</p>
        <p>The labels are those of its <code>config.json</code>. The photo is resized, cropped and normalized as its <code>preprocessor_config.json</code> says; without that file its values go from 0 to 1. A size or a number of channels the model leaves open is read from its first convolution (1 for grayscale, 3 or 4) and its configs. For a model that is no classifier (a detector, a mask, an embedding) the answer describes the outputs, and <code>run(…)</code> gives the numbers. <code>initModelOptimized</code>'s models take photos too. The 100 image models tested are on <a href="validModels.html#image-models">Valid models</a>.</p>
      </Section>

      <Section>
        <h3 id="encoder-decoder">Encoder and decoder pairs</h3>
        <p>A sequence-to-sequence export (T5, BART, Marian translation, Whisper) is two ONNX files in one folder, <code>encoder_model.onnx</code> with <code>decoder_model.onnx</code> and often <code>decoder_with_past_model.onnx</code>. Neither answers a text alone: the encoder turns the input into hidden states, the decoder takes those with the ids written so far and gives the next token's scores, one step at a time. The import offers every encoder and decoder of the folder as a numbered menu, the companion files beneath, and at a terminal waits for the choice:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]}>{`vektor hf import google-t5/t5-small
google-t5/t5-small is an encoder and decoder pair; the import takes the files marked:
  encoders
  [x]  1  onnx/encoder_model.onnx (134.9 MB)
> [ ]  2  onnx/encoder_model_quantized.onnx (33.9 MB)
  decoders
  [x]  3  onnx/decoder_model.onnx (221.7 MB)
  [ ]  4  onnx/decoder_model_merged.onnx (221.9 MB)
  [ ]  5  onnx/decoder_model_merged_quantized.onnx (56.0 MB)
  [ ]  6  onnx/decoder_model_quantized.onnx (55.7 MB)
  [x]  7  onnx/decoder_with_past_model.onnx (209.7 MB)
  [ ]  8  onnx/decoder_with_past_model_quantized.onnx (52.7 MB)
  with: config.json, generation_config.json, spiece.model, tokenizer.json, tokenizer_config.json
Take 1 3 7, 568.3 MB
up and down move, space takes or leaves a file, Enter imports, n leaves`}</Code>
        </CodeBox>
        <p>The marked files are the default: the full variant, with the merged decoder left out when the plain and the with-past ones are there. Space takes or leaves the file under the cursor, the quantized ones here, at least one encoder and one decoder; the size line follows. <code>--take "2 6 8"</code> picks for a pipe or a script's <code>importFromHuggingFace("…")</code>, which otherwise take the marked files without asking.</p>
        <p><code>initModel("opus-mt-en-de")</code> then opens both sessions (its check encodes a text, a second of silence or a white image, as the encoder takes, and runs one decoder step), and the script wires them. <code>.inference</code>, <code>.predict</code> and <code>.answer</code> refuse on a pair, saying how.</p>
        <Entry name="m.encoder">
          <p>The encoder session, run with tensors: <code>.inputs</code>, <code>.outputs</code>, <code>.run(mapOf(…))</code></p>
          <p><Label>Comes from:</Label> <code>encoder_model.onnx</code></p>
        </Entry>
        <Entry name="m.decoder">
          <p>The decoder session, the same way</p>
          <p><Label>Comes from:</Label> <code>decoder_model.onnx</code></p>
        </Entry>
        <Entry name="m.decoderWithPast">
          <p>The decoder that takes the past attention state back, or null when the export has none</p>
          <p><Label>Comes from:</Label> <code>decoder_with_past_model.onnx</code></p>
        </Entry>
        <Entry name="m.tokens(text)">
          <p>The token ids and the attention mask of a text, as <code>.ids</code> and <code>.mask</code></p>
          <p><Label>Comes from:</Label> <code>tokenizer.json</code> beside the models</p>
        </Entry>
        <Entry name="m.text(ids)">
          <p>The words of a list of ids</p>
          <p><Label>Comes from:</Label> The same tokenizer</p>
        </Entry>
        <Entry name="m.startToken">
          <p>The id the decoder starts from, or null when no config names one</p>
          <p><Label>Comes from:</Label> <code>decoder_start_token_id</code>, else <code>bos_token_id</code>, of <code>generation_config.json</code>, then <code>config.json</code></p>
        </Entry>
        <Entry name="m.endToken">
          <p>The id that ends the decoding, or null</p>
          <p><Label>Comes from:</Label> <code>eos_token_id</code> of the same files</p>
        </Entry>
        <Entry name={<><code>m.encode(text)</code>, <code>m.encode(file)</code></>}>
          <p>The encoder run: a text through the tokenizer, or an audio or image file through the preprocessor; <code>.hidden</code> the states, <code>.mask</code> the text's mask</p>
          <p><Label>Comes from:</Label> <code>tokenizer.json</code>, or <code>preprocessor_config.json</code></p>
        </Entry>
        <Entry name="m.decoderFeeds(encoded, ids)">
          <p>The decoder's inputs for one step: the ids so far, the hidden states, and the encoder's mask when the decoder names one</p>
          <p><Label>Comes from:</Label> <code>m.decoder.inputs</code></p>
        </Entry>
        <Entry name="m.startTokens(encoded?, vararg tokens)">
          <p>The ids the decoder starts from: the start id and the forced ones after it, each replaceable by a name the config knows: a language (<code>"de"</code>), a task (<code>"translate"</code>, <code>"transcribe"</code>), <code>"timestamps"</code> or <code>"notimestamps"</code>. A language left open and not named is detected from the encoding, else English</p>
          <p><Label>Comes from:</Label> <code>forced_decoder_ids</code>, <code>lang_to_id</code>, <code>task_to_id</code>, <code>no_timestamps_token_id</code> of the config files</p>
        </Entry>
        <Entry name="m.preprocessor">
          <p>The <code>preprocessor_config.json</code> as JSON: sampling rate, mel bins, image size, mean and std</p>
          <p><Label>Comes from:</Label> That file</p>
        </Entry>
        <Entry name="m.abilities">
          <p><code>encoder</code>, <code>decoder</code>, and <code>decoderWithPast</code>, <code>tokens</code>, <code>startToken</code> when the folder has them; <code>text</code>, <code>audio</code> or <code>image</code> for what the encoder takes</p>
          <p><Label>Comes from:</Label> The folder</p>
        </Entry>
        <Entry name={<><code>m.getStatus()</code>, <code>m.close()</code></>}>
          <p>Each session's status by name; every session closed</p>
          <p><Label>Comes from:</Label> Both sessions</p>
        </Entry>
        <p>What the encoder takes is read off the folder: a text pair has no <code>preprocessor_config.json</code> and takes text through its tokenizer; one whose file names a feature extractor (Whisper) takes an audio file, wav or aiff at any rate, turned into the log-mel spectrogram that file describes; one naming an image processor (TrOCR, Donut, Nougat) takes an image file, resized and normalized as it says. <code>encode</code> does whichever applies, and <code>decoderFeeds</code> fills the decoder's inputs by their names, Marian's <code>encoder_attention_mask</code> among them. The same greedy loop then translates or transcribes:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val m = initModel("t5-small")
>>> val e = m.encode("translate English to German: The house is wonderful.")
>>> val starts = m.startTokens(e)
>>> val ids = starts.toMutableList()
>>> for (i in 1..40) { 
...     val logits = m.decoder.run(m.decoderFeeds(e, ids.toLongArray())).getValue("logits")
...     val vocab = logits.shape.last().toInt()
...     val last = logits.floats().takeLast(vocab)
...     val best = last.indices.maxBy { last[it] }
...     if (best.toLong() == m.endToken) break
...     ids.add(best.toLong())
... }
>>> log(m.text(ids.drop(starts.size).toLongArray()))
Das Haus ist wunderbar.`}</Code>
        </CodeBox>
        <ul>
          <li><code>whisper-tiny</code> works the same way, with a wav file in place of the text</li>
          <li>For Whisper, <code>startTokens</code> gives the start, the language, <code>transcribe</code> and no timestamps. It detects the language; <code>startTokens(e, "de")</code> names it</li>
          <li><code>logits</code> has the shape <code>[1, ids so far, vocabulary]</code>, so its last <code>vocab</code> values are the scores at the last place</li>
        </ul>
        <p>The sessions are still there raw: <code>m.tokens(text)</code> and <code>m.encoder.run(mapOf("input_ids" to t.ids, "attention_mask" to t.mask))</code> are what <code>encode(text)</code> does, and <code>m.encoder.inputs</code> names what a file becomes (<code>input_ids</code>, <code>input_features</code>, <code>pixel_values</code>). Running the whole id list each step is simple, not fast. A faster loop runs <code>m.decoder</code> once, then <code>m.decoderWithPast</code> with each step's <code>present.*</code> outputs fed back as its <code>past_key_values.*</code> inputs, which its <code>.inputs</code> name.</p>
      </Section>

      <Section>
        <h2 id="optimize-models">Optimize models: ExecuTorch</h2>
        <p><code>initModel</code> runs a model as it is, ONNX on ONNX Runtime. <code>initModelOptimized</code> runs it on ExecuTorch: converted once (ONNX, then <code>.pt2</code>, then <code>.pte</code> + <code>.ptd</code>), kept in <code>AMP/models/ptdPte/{'<'}name{'>'}</code> and never converted again while its source is unchanged, checked against its source on the first open. What can't be converted opens on ONNX Runtime, the reason in the console. It answers as <code>initModel</code>'s models do.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val e = initModelOptimized("mmbert-embed-32k-2d-matryoshka")
>>> val q = initModelOptimized("qwen3-0.6b")
>>> val t = initModelOptimized("tinyllama", from = "TinyLlama/TinyLlama-1.1B-Chat-v1.0")
>>> convertModel("mmbert-embed-32k-2d-matryoshka", vektor.convert.MLPACKAGE)`}</Code>
        </CodeBox>
        <ul>
          <li>The first line opens an ONNX model, converted once</li>
          <li>The second opens a text model the app knows; the third names the weights with <code>from</code></li>
          <li><code>convertModel</code> converts by hand, to <code>vektor.convert.PT2</code>, <code>PTE</code>, <code>MLPACKAGE</code> or <code>AOTI</code></li>
        </ul>
        <p id="eight-bit"><strong>8-bit models stay on ONNX Runtime.</strong> An ONNX model that computes in 8-bit integers (<code>model_quantized.onnx</code>, <code>model_int8.onnx</code>) isn't converted: on 45 image models ExecuTorch took 4 to 290 times as long, 33 times at the median. For ExecuTorch, import the full model, <code>vektor hf import owner/repo --take onnx/model.onnx</code>. <code>convertModel</code> still converts an 8-bit one by hand.</p>
        <p>The converters are AmieConversion, with Python environments of their own: <a href="install.html#converters">The converters</a> says how to set them up.</p>
        <p>A text model of <code>AMP/models/text</code> (an ONNX Runtime GenAI build) is exported from the Hugging Face weights it was built from, <code>from</code> naming them when the app doesn't know them: the KV cache inside the program, 1024 tokens, int4 linear layers. qwen3-0.6b answers 60 tokens in 1.1 s there, 2.6 s on ONNX Runtime. The first open downloads, exports (two to twelve minutes) and checks the program against the original weights in float32. A broken program is removed and the model opens on ONNX Runtime; one that works but answers less like the original is kept, with a warning each time it opens. A gated repo (Llama, Gemma) needs <a href="hfToken.html"><code>HF_TOKEN</code></a> and its licence accepted on the Hub.</p>
        <Entry title="Qwen2.5, Qwen3">
          <p>Qwen2.5-0.5B-Instruct, Qwen3-0.6B</p>
          <p><Label>Hub models under 2B, roughly:</Label> 38,000</p>
        </Entry>
        <Entry title="Llama architecture">
          <p>TinyLlama-1.1B-Chat, SmolLM2-360M; SmolLM2-135M with a warning</p>
          <p><Label>Hub models under 2B, roughly:</Label> 22,000</p>
        </Entry>
        <Entry title="GPT-NeoX">
          <p>Pythia-160M (a base model: it continues text)</p>
          <p><Label>Hub models under 2B, roughly:</Label> 4,600</p>
        </Entry>
        <Entry title="OLMo-2">
          <p>OLMo-2-0425-1B-Instruct</p>
          <p><Label>Hub models under 2B, roughly:</Label> 500</p>
        </Entry>
        <Entry title="GPT-2, LFM2, OPT">
          <p>don't export (GPT-2, LFM2) or have no <code>tokenizer.json</code> (OPT)</p>
        </Entry>
        <p>How they perform, measured on macOS arm64 with 16 GB: the export is done once (download, export and check), the answer is "Name three colors." at temperature 0, at most 40 tokens, timed on the second ask. The cosine compares the program's logits with the float32 original's.</p>
        <Table>
          <thead>
            <tr><th>Model</th><th>Parameters</th><th>Export, once</th><th>Answer</th><th>Cosine</th></tr>
          </thead>
          <tbody>
            <tr><td>Qwen/Qwen3-0.6B</td><td>752M</td><td>7:27</td><td>786 ms</td><td>0.9653</td></tr>
            <tr><td>Qwen/Qwen2.5-0.5B-Instruct</td><td>494M</td><td>5:36</td><td>655 ms</td><td>0.9562</td></tr>
            <tr><td>HuggingFaceTB/SmolLM2-360M-Instruct</td><td>362M</td><td>6:10</td><td>384 ms</td><td>0.9572</td></tr>
            <tr><td>HuggingFaceTB/SmolLM2-135M-Instruct</td><td>135M</td><td>4:20</td><td>404 ms</td><td>0.9453, with a warning</td></tr>
            <tr><td>TinyLlama/TinyLlama-1.1B-Chat-v1.0</td><td>1.10B</td><td>9:42</td><td>1220 ms</td><td>0.9959</td></tr>
            <tr><td>allenai/OLMo-2-0425-1B-Instruct</td><td>1.48B</td><td>12:14</td><td>1249 ms</td><td>0.9970</td></tr>
            <tr><td>EleutherAI/pythia-160m</td><td>213M</td><td>2:10</td><td>718 ms</td><td>1.0000</td></tr>
          </tbody>
        </Table>
        <p>Exporting needs RAM: the original weights are loaded in float32, about 4 bytes a parameter, so about 1.5B parameters on 6 GB (OLMo-2 1B peaked at 5.0 GB). The program that runs needs far less. The full list is <code>AmieConversion/llm2pte/SUPPORTED_MODELS.txt</code>.</p>
      </Section>

      <Section>
        <h2 id="onnx-graphs">See and merge ONNX graphs</h2>
        <p><code>vektor onnx view</code> shows a model's graph in the browser, drawn by <a href="https://github.com/lutzroeder/netron">Netron</a>. <code>vektor onnx merge</code> joins several models into one:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor onnx view model.onnx
vektor onnx merge a.onnx b.onnx -o both.onnx
vektor onnx merge a.onnx b.onnx -o both.onnx --map out=in
vektor onnx merge a.onnx b.onnx -o both.onnx --parallel`}</Code>
        </CodeBox>
        <p><code>view</code> takes a file, or a model of the AMP folder by its name. <code>merge</code> joins the outputs of the first model to the inputs of the second that they fit, or as <code>--map</code> says. With <code>--parallel</code> the models stay side by side, each with its own inputs and outputs.</p>
        <Entry name="onnx view">
          <p>The page is at <code>http://localhost:8080</code> until Ctrl-C, or at a free port when that one is taken; <code>--port</code> picks one and <code>--no-open</code> doesn't open the browser. Only this machine can open it, and nothing of the model leaves it. Netron is downloaded the first time (4 MB, a pinned version checked by its SHA-256)</p>
        </Entry>
        <Entry name="onnx merge">
          <p>Each model is run through <code>initModelOptimized</code> first, then the merged one, which takes minutes. When one can't run on ExecuTorch, nothing is written; an 8-bit one has to run on ONNX Runtime, where it stays. <code>--share-inputs</code> feeds inputs of the same name once when merging side by side, <code>--force</code> writes over an earlier result, <code>--view</code> shows it</p>
          <p>Beside the model, <code>both.json</code> records the merge: each model under a key of its own, with its file, inputs, outputs and nodes</p>
          <p>The merged graph is put into Models too, as <code>AMP/models/onnx/both</code>: <code>vektor model list</code> shows it and <code>initModel("both")</code> opens it. When the name is taken it becomes <code>both-2</code></p>
        </Entry>
        <Entry name={<><code>group list</code>, <code>group graph</code></>}>
          <p>A merged model is a group of the models in it: <code>vektor group list</code> has it from then on, and <code>vektor group graph both</code> opens its graph. <code>vektor model graph resnet-18</code> does the same for one model</p>
        </Entry>
        <Entry name={<><code>group info</code>, <code>group check</code></>}>
          <p><code>vektor group info both</code> shows what the JSON record says. <code>vektor group check both</code> tests it:</p>
          <ul>
            <li>The merged file and each model in it still have the SHA-256 of the record</li>
            <li>Each model's Hugging Face repo and revision, whether the Hub has a newer file, and whether its tags or name say it is a fine-tune, which fails the check unless <code>--allow-finetuned</code> is given; <code>--offline</code> skips the Hub</li>
            <li>The models and the merged graph, run on the same input, give the same outputs</li>
            <li>Your own rules, from <code>checkRules</code> in the record: <a href="libraryMergedGraphs.html#check-rules">Your own rules</a></li>
          </ul>
        </Entry>
        <Entry name="group debug">
          <p><code>vektor group debug --on both --paramsFrom one</code> runs the models one by one on inputs you wrote into the record and shows what goes over each wire: <a href="libraryMergedGraphs.html#debug-params">See what goes over each wire</a></p>
        </Entry>
        <Entry name={<><code>group import</code>, <code>group rename</code>, <code>group remove</code></>}>
          <p><code>vektor group import both.onnx</code> brings in a merge made elsewhere, with the <code>both.json</code> beside it. <code>vektor group rename both pair</code> gives it another name. <code>vektor group remove both</code> removes the merged graph, never the models in it</p>
        </Entry>
      </Section>
    </>
  );
}
