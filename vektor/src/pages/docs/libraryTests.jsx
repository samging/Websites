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
            <tr><td>Tests</td><td>448: 443 passed, 5 skipped, 0 failed</td></tr>
            <tr><td>Lines covered</td><td><strong>83.7%</strong> (15,598 of 18,636)</td></tr>
            <tr><td>Instructions covered</td><td>75.4% (170,948 of 226,617)</td></tr>
            <tr><td>Branches covered</td><td>59.7% (12,174 of 20,397)</td></tr>
            <tr><td>Methods covered</td><td>76.8% (4,994 of 6,504)</td></tr>
            <tr><td>Classes covered</td><td>89.6% (665 of 742)</td></tr>
          </tbody>
        </Table>
      </Section>

      <Section id="covered-redirect">
        <h3>What is covered</h3>
        <ul>
          <li>Training, metrics and validation: over 90% of lines</li>
          <li>Envs, package jars, sessions, serving, model conversion and merged graphs: 86% to 93%</li>
          <li>Exported bundles and Hugging Face imports: 80% to 84%</li>
          <li>Files, recursion and memory leaks: links and link loops, very deep requests, sessions and tokenizers left open</li>
        </ul>
      </Section>

      <Section id="next-redirect">
        <h3>What comes next</h3>
        <p>Little covered so far, and what we are covering next:</p>
        <ul>
          <li>PyTorch and TensorFlow models run with DJL: 1%, they need the real engines</li>
          <li>Text generation models exported to ExecuTorch with <code>initModOptim</code>: not covered by these tests, they need large downloads</li>
          <li>The CoreML and .pte files of an exported bundle: not covered yet</li>
          <li>AOTInductor models: tested against a stand-in library, not the real one</li>
        </ul>
      </Section>
    </>
  );
}
