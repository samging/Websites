import { Code, CodeBox, Entry, Section, When } from "../../components/index.js";

export const title = "Getting Started";

/** The sections the side menu lists under the page */
export const sections = [
  ["jar-extensions", "Packages"],
  ["writing-own-extension", "Writing a package"],
  ["import-from-maven", "Maven packages"],
  ["virtual-environments", "Envs"],
];

export default function GettingStartedGroups() {
  return (
    <>
      <Section id="group-models">
        <h1 id="getting-started-3">Groups</h1>
        <p>A group is a named set of models, kept in the env, that is asked as one. <code>vote</code> is the label most of them give, <code>predict</code> the best score across them, <code>each</code> every model's own answer.</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[3, 5, 6, 7]}>{`vektor group add house intents dummy
vektor group list
house    intents, dummy    env default
vektor group open house "turn the lights on"
intents: lights
dummy: lights
vote: lights`}</Code>
        </CodeBox>
        <p>Without texts, <code>group open</code> reads them from standard input, a line each. <code>group remove house dummy</code> takes a model out, and without a model removes the group.</p>
        <p><code>group list</code> also has the graphs merged from several models, which <code>group info</code>, <code>check</code>, <code>rename</code> and <code>remove</code> manage: <a href="gettingStarted-serve-a-model.html#onnx-graphs">See and merge ONNX graphs</a>.</p>
        <p>In script:</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val swarm = group("house")
>>> swarm.vote("is it raining")
weather
>>> swarm.each("is it raining")
{intents=weather, dummy=weather}
>>> swarm.close()`}</Code>
        </CodeBox>
        <p>Opening a group opens a session of each model; closing the swarm closes the ones it opened.</p>
      </Section>

      <Section>
        <h2 id="jar-extensions">Packages</h2>
        <p>A package is a jar with a class that answers text, kept in <code>AMP/pluginDir</code>. It is opened like a model, by its file name, and asked with <code>run</code> or <code>answer</code>, since it has no labels of its own:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 5, 9, 10]}>{`vektor package search google
6 jars in samging/jar-jar matching 'google'
vektor package add spotify.jar
vektor package add ~/build/greeter.jar
greeter.jar: Greeter 1.2, a package class found
vektor package test greeter.jar
vektor package info greeter.jar
vektor package setup spotify.jar
    clientId: 
    clientSecret: `}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 5, 9, 10]}>{`vektor package search google
6 jars in samging/jar-jar matching 'google'
vektor package add spotify.jar
vektor package add ~/build/greeter.jar
greeter.jar: Greeter 1.2, a package class found
vektor package test greeter.jar
vektor package info greeter.jar
vektor package setup spotify.jar
    clientId: 
    clientSecret: `}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2, 5, 9, 10]}>{`vektor package search google
6 jars in samging/jar-jar matching 'google'
vektor package add spotify.jar
vektor package add $HOME\\build\\greeter.jar
greeter.jar: Greeter 1.2, a package class found
vektor package test greeter.jar
vektor package info greeter.jar
vektor package setup spotify.jar
    clientId: 
    clientSecret: `}</Code>
          </When>
        </CodeBox>
        <p>A jar's settings are files in <code>AMP/pluginDir/config/{'<'}jar{'>'}/</code>. <code>vektor package setup</code> asks for each key with the hint the file gives, Enter keeping a value, and offers the values another jar already has, so one Google client fills every Google package. <code>vektor package config spotify.jar clientId=abc</code> sets a key from a script, <code>--all-jars</code> sets it for every jar with that file, and <code>vektor package config</code> alone shows every jar's files and whether each is filled in.</p>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> val greeter = initModel("greeter.jar")
>>> greeter.answer("hello")
Hello to you`}</Code>
        </CodeBox>
        <p><code>add</code> checks that the jar has a package class before copying it in. <code>test</code> runs the tests the jar declares in <code>META-INF/vektor/package.json</code>, or one call with "hello" when it declares none. <code>info</code> says what the jar is, where it came from, whether it opens here and how its last test went.</p>
      </Section>

      <Section>
        <h3 id="writing-own-extension">Writing a package: run and close</h3>
        <p>A package class fulfils the <code>VektorPackage</code> interface: <code>List{'<'}String{'>'} run(String)</code> and <code>close()</code>, both required, and a public no-arg constructor. Implementing the interface is the easiest way, but any class with the same methods qualifies, so a jar needs no Vektor library to compile against:</p>
        <Entry title="The no-arg constructor">
          <p>Every <code>initModel("x.jar")</code> makes a new instance, in a class loader of its own</p>
        </Entry>
        <Entry name={<><code>configure(File dir)</code>, if there</>}>
          <p>Called after the constructor with <code>AMP/pluginDir/config/{'<'}jar{'>'}/</code>; <code>Path</code>, <code>String</code> and <code>Map</code> work too</p>
        </Entry>
        <Entry name={<><code>List{'<'}String{'>'} run(String text)</code></>}>
          <p>What <code>.run</code> and <code>.answer</code> call; each element is one line</p>
        </Entry>
        <Entry name="void close()">
          <p>Called once, by <code>.close()</code>, <code>:terminate</code> or the end of a scope, to release what <code>run</code> opened; then the class loader is dropped</p>
        </Entry>
        <CodeBox by={["lang"]}>
          <When lang="kotlin">
            <Code lang="kotlin">{`class Greeter {
    fun run(text: String): List<String> = listOf("Hello to you")

    fun close() {}
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`public class Greeter {
    public java.util.List<String> run(String text) {
        return java.util.List.of("Hello to you");
    }

    public void close() {}
}`}</Code>
          </When>
        </CodeBox>
        <p>Two sessions of one jar never share an instance or a static field. <code>run</code> runs on Vektor's <code>vektor-package-call</code> thread while the script waits; Ctrl-C interrupts it, and an exception it throws becomes the script's error. The classes must be compiled for Java 25 or older, and a Kotlin package can rely on Vektor's own standard library. When a jar has several classes that fit, <code>"entry"</code> in its <code>META-INF/vektor/package.json</code> names the one.</p>
      </Section>

      <Section>
        <h3 id="import-from-maven">Maven packages</h3>
        <p>A library from Maven Central goes into the env, so a script can import it:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`vektor package maven org.jsoup:jsoup:1.17.2
vektor package list`}</Code>
        </CodeBox>
        <CodeBox label="Vektor">
          <Code lang="prompt">{`>>> import org.jsoup.Jsoup
>>> Jsoup.parse("<p>hi</p>").text()
hi`}</Code>
        </CodeBox>
        <p>In a script file the same is one line, read before the script compiles: <code>implementation("org.jsoup:jsoup:1.17.2")</code>. What was ever imported into an env is kept in its lock file, like a virtualenv.</p>
      </Section>

      <Section>
        <h2 id="virtual-environments">Envs</h2>
        <p>An env is a folder under <code>AMP/env</code> that holds its Maven packages and its groups. Scripts run in <code>default</code> unless told otherwise. A second env keeps one project's packages away from another's:</p>
        <CodeBox label="Shell">
          <Code lang="shell" out={[3, 4]}>{`vektor env new prod
vektor env list
default  0 packages  0 groups  AMP/env/default
prod     0 packages  0 groups  AMP/env/prod
vektor env show prod`}</Code>
        </CodeBox>
        <p>Three ways to run in an env:</p>
        <ul>
          <li><code>vektor -e prod script.kts</code>, or <code>-e prod</code> before any command, for this run</li>
          <li><code>:env prod</code> at the prompt, for the lines after it</li>
          <li><code>vektor env use prod</code>, for the saved <code>main.kts</code> in <code>AMP/pluginDir</code>: it names the env there, and makes the file when there is none</li>
        </ul>
        <p>A script names its own env with <code>environment(SettingsEnv("prod"))</code>, read before it compiles; <code>-e</code> wins over it.</p>
      </Section>
    </>
  );
}
