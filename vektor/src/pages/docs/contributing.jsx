import { Code, CodeBox, Section } from "../../components/index.js";
import { REPO } from "../../site.js";

export const title = "Contributing";
export const description = "How to send a change to Vektor, report a problem or suggest an idea.";

export default function Contributing() {
  return (
    <>
      <Section id="contributing-top">
        <h1>Contributing</h1>
        <p>The Vektor Toolchain is free software. You can use, share and change it under the <a href={`${REPO}/blob/main/LICENSE`}>GNU General Public License, version 3</a> or any later version.</p>
        <p>New ideas, unit tests for code that has none yet, and fixes for <a href={`${REPO}/issues`}>open issues</a> are welcome.</p>
      </Section>

      <Section id="send-a-change">
        <h2>Send a change</h2>
        <p><a href={`${REPO}/fork`}>Fork AmieCli</a>, Vektor's repository, on GitHub, then push a branch to your fork:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`git clone https://github.com/YOUR-NAME/AmieCli.git
cd AmieCli
git switch -c my-change
git add path/to/file
git commit -m "What the change does"
git push -u origin my-change`}</Code>
        </CodeBox>
        <p>Make your edits after <code>git switch</code>, and name the files you changed in <code>git add</code>.</p>
        <p>Then open a pull request from that branch to <code>main</code> of samging/AmieCli.</p>
      </Section>

      <Section id="reach-out">
        <h2>Reach out</h2>
        <p>Trouble installing? Search the <a href={`${REPO}/issues?q=state%3Aopen%20label%3Abug`}>known problems</a>. For an idea or a problem without a fix yet, open an <a href={`${REPO}/issues/new`}>issue</a>. A small repository that shows it helps: link it there.</p>
      </Section>
    </>
  );
}
