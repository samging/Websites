import { Section, Table } from "../../components/index.js";

export const title = "Tests";
export const description = "The test suites of the runtime and the command line with JaCoCo, December 2026.";

/** The sections the side menu lists under the page */
export const sections = [
  ["scores-redirect", "Scores"],
  ["covered-redirect", "What is covered"],
  ["next-redirect", "What comes next"],
];

export default function LibraryTests() {
  return (
    <>
      <Section id="scores-redirect">
        <h1>Tests</h1>
        <p>The test suites of the runtime and the command line with JaCoCo, December 2026. The library is still being tested: these numbers grow as the tests do.</p>
        <h3>Scores</h3>
        <Table>
          <thead>
            <tr><th>Measure</th><th>Result</th></tr>
          </thead>
          <tbody>
            <tr><td>Tests</td><td>506: 500 passed, 6 skipped, 0 failed</td></tr>
            <tr><td>Lines covered</td><td><strong>84.2%</strong> (16,143 of 19,166)</td></tr>
            <tr><td>Instructions covered</td><td>76.0% (179,299 of 235,792)</td></tr>
            <tr><td>Branches covered</td><td>60.6% (13,027 of 21,507)</td></tr>
            <tr><td>Methods covered</td><td>77.6% (5,198 of 6,696)</td></tr>
            <tr><td>Classes covered</td><td>89.9% (680 of 756)</td></tr>
          </tbody>
        </Table>
      </Section>

      <Section id="covered-redirect">
        <h3>What is covered</h3>
        <ul>
          <li>Training, metrics and validation: over 90% of lines</li>
          <li>Envs, package jars and sessions: 88% to 93%</li>
          <li>Exported bundles, Hugging Face imports, the command line and model conversion: 79% to 84%</li>
          <li>Files, recursion and memory leaks: links and link loops, very deep requests, sessions and tokenizers left open</li>
        </ul>
      </Section>

      <Section id="next-redirect">
        <h3>What comes next</h3>
        <p>Little covered so far, and what we are covering next:</p>
        <ul>
          <li>PyTorch and TensorFlow models run with DJL: 2%, they need the real engines</li>
          <li>GGUF and text generation models on ExecuTorch: about 10% here, as they need large downloads. They are tested one by one instead: <a href="validModels.html#gguf-support">Valid models</a></li>
          <li>The CoreML and .pte files of an exported bundle: not covered yet</li>
          <li>AOTInductor models: tested against a stand-in library, not the real one</li>
        </ul>
      </Section>
    </>
  );
}
