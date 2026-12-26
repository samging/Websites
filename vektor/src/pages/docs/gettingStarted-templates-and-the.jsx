import { Code, CodeBox, Section, When } from "../../components/index.js";

export const title = "Getting Started";

/** The sections the side menu lists under the page */
export const sections = [
  ["coroutines-for-templates", "Coroutines for Templates"],
  ["template-in-background", "Coroutines for Template"],
];

export default function GettingStartedTemplatesAndThe() {
  return (
    <>
      <Section>
        <h1 id="getting-started-4">Getting Started</h1>
      </Section>

      <Section>
        <h2 id="coroutines-for-templates">Templates and the background</h2>
        <p>A template is a script saved under a name in <code>AMP/templates</code>: the starters that come with Vektor, and the scripts you save.</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[2, 3, 4]}>{`vektor template list
Hello: log at every level          first steps, starter
Train a model from a csv           models, starter
Serve a model and call it          serving, starter
vektor template show "Train a model from a csv"
vektor template run "Train a model from a csv"`}</Code>
        </CodeBox>
        <p><code>export</code> turns a template into a bundle that runs on its own, a folder with a <code>run.jar</code>:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`vektor template save reader ~/reader.kts   # keeps the file as the template "reader"; a name taken is saved again
vektor template edit reader                # opens it in $VISUAL or $EDITOR, or prints the path when neither is set
vektor template delete reader              # removes it`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`vektor template save reader ~/reader.kts   # keeps the file as the template "reader"; a name taken is saved again
vektor template edit reader                # opens it in $VISUAL or $EDITOR, or prints the path when neither is set
vektor template delete reader              # removes it`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`vektor template save reader $HOME\\reader.kts   # keeps the file as the template "reader"; a name taken is saved again
vektor template edit reader                    # opens it in $VISUAL or $EDITOR, or prints the path when neither is set
vektor template delete reader                  # removes it`}</Code>
          </When>
        </CodeBox>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`vektor template export talk --out ~/bundles/talk
java -jar ~/bundles/talk/run.jar`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`vektor template export talk --out ~/bundles/talk
java -jar ~/bundles/talk/run.jar`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`vektor template export talk --out $HOME\\bundles\\talk
java -jar $HOME\\bundles\\talk\\run.jar`}</Code>
          </When>
        </CodeBox>
        <p>The bundle carries the env's Maven jars and the package jars the script uses. <code>--no-jars</code> leaves them out, for a bundle to send where they are already, or to keep it small: <code>require.txt</code> then lists each file with the path to put it at under the bundle (a Maven jar from Maven Central or the exporting machine's <code>AMP/env/caches</code>, a package jar from its <code>AMP/pluginDir</code>), <code>run.jar --check</code> says which are still missing, and a run with a Maven jar missing fetches it from Maven Central when it can reach it; with a package jar missing it stops and names it.</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{`vektor template export talk --out ~/bundles/talk --no-jars
cat ~/bundles/talk/require.txt
java -jar ~/bundles/talk/run.jar --check`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{`vektor template export talk --out ~/bundles/talk --no-jars
cat ~/bundles/talk/require.txt
java -jar ~/bundles/talk/run.jar --check`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`vektor template export talk --out $HOME\\bundles\\talk --no-jars
Get-Content $HOME\\bundles\\talk\\require.txt
java -jar $HOME\\bundles\\talk\\run.jar --check`}</Code>
          </When>
        </CodeBox>
      </Section>

      <Section>
        <h3 id="projects">Templates grouped into a project</h3>
        <p>The templates are what you write; a project groups them. <code>vektor template new</code> makes a template and opens it in <code>$VISUAL</code> or <code>$EDITOR</code> (with neither set, it prints the file's path to open yourself), and <code>--project</code> puts it at the end of a project, running in the project's env:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[6, 7, 8, 10, 11]}>{`vektor new house                               # a project: AMP/projects/house, in an env named house
vektor template new reader --project house     # writes the template "reader", the first of house
vektor template new notifier --project house   # and "notifier", the second
vektor template edit reader                    # opens it again
vektor project show house
project: house  env: house
1. reader  3 lines
2. notifier  3 lines
vektor run house
house: 1/2 reader
house: 2/2 notifier`}</Code>
        </CodeBox>
        <p><code>vektor run house</code> runs the templates one after another in the env <code>house</code>, then the project's own <code>main.kts</code> when you wrote more in it than the line <code>vektor new</code> puts there, and stops at the first that fails. Background templates they start are waited for, and a model one of them left serving keeps the run up, as with a single script.</p>
        <p>A template can be in several projects, and taking one out of a project leaves the template itself in <code>AMP/templates</code>:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor new garden reader notifier         # a project made with two templates already in it
vektor project add house speaker          # puts "speaker" at the end of house
vektor project add house speaker --at 1   # moves it to the front
vektor project remove house notifier      # takes it out of house
vektor project edit house                 # the order itself, templates.txt, in your editor
vektor project list`}</Code>
        </CodeBox>
        <p>The order is <code>AMP/projects/{'<'}name{'>'}/templates.txt</code>, one template id a line, so it can be edited by hand too.</p>
      </Section>

      <Section>
        <h3 id="template-in-background">A template in the background</h3>
        <p>A script can start a template beside itself and talk to it. The template reads its caller's lines with <code>input()</code> and answers with <code>output(...)</code>; the caller sends and receives.</p>
        <CodeBox label="Kotlin">
          <Code lang="kotlin">{`// the template, saved as "reader"
val model = initMod("intents")
while (true) {
    val text = input() ?: break        // null once the caller closes its input
    output(model.predict(text))
}`}</Code>
        </CodeBox>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val job = coroutineTemplate("reader")
>>> job.send("turn the lights on")
>>> job.receive()
lights
>>> job.closeInput()
>>> job.await()
finished`}</Code>
        </CodeBox>
        <p>By delegation the same template is called like a function, started on the first call and reused after:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val reader by template("reader")
>>> reader("is it raining")
weather
>>> reader.close()`}</Code>
        </CodeBox>
        <p>A template that fails makes the call throw, with its name and its error, so a failure never passes for an answer. <code>:session</code> lists the runs in the background, and a script that ends waits for the ones it started.</p>
      </Section>
    </>
  );
}
