import { Entry, Section } from "../../components/index.js";

export const title = "First program";
export const description = "What the errors of a first program mean, and what to do about each";

export default function FirstProgramFails() {
  return (
    <>
      <Section id="problems-redirect">
        <h1 id="if-it-fails">If it fails</h1>
        <p>What the errors of a <a href="firstRun.html">first program</a> mean. If the install itself failed: <a href="install.html#troubleshooting">Troubleshooting</a>.</p>
        <Entry title={<>"Could not find org.amie:amie-runtime:1.2.0"</>}>
          <p>Vektor isn't installed, or the build names another folder. <a href="install.html">Install it</a>, then compare the folder in <code>build.gradle.kts</code> with what <code>vektor lib repo</code> prints.</p>
        </Entry>
        <Entry title={<>"Unresolved reference 'vektor'", or "package vektor does not exist"</>}>
          <p>Your Vektor is from before <code>withInterpreter</code>: <a href="install.html#update">update</a>, or write <code>VInterp.run("job") {'{'} ... {'}'}</code>. <a href="libraryVInterp.html#run-before">withInterpreter</a></p>
        </Entry>
        <Entry title={<>"Unresolved reference 'VInterp'"</>}>
          <p>Your Vektor is from before that name: write <code>AmieModels</code> in its place, or <a href="install.html#update">update</a>. <a href="libraryVInterp.html#name-before">The name before</a></p>
        </Entry>
        <Entry title={<>"Unresolved reference 'mainClass'", or 'application'</>}>
          <p>The <code>application {'{ }'}</code> block needs the <code>application</code> plugin: put it in <code>plugins {'{ }'}</code>, as a project made by IntelliJ doesn't have it.</p>
        </Entry>
        <Entry title={<>"Unsupported class file major version 70" (or 69, 71)</>}>
          <p>Gradle itself runs on a Java newer than it knows. In IntelliJ: Settings, Build Tools, Gradle, Gradle JVM: pick Java 25 with Gradle 9.1 or newer, or Java 21. In a terminal, set <code>JAVA_HOME</code> to it. The toolchain in the build still compiles for Java 25.</p>
        </Entry>
        <Entry name="vektor: command not found">
          <p><code>~/.local/bin</code> isn't on the <code>PATH</code> of that terminal: see <a href="install.html#troubleshooting">Troubleshooting</a>. A Gradle build doesn't need it.</p>
        </Entry>
        <Entry title={<>Gradle stops at once with only "25.0.2" (or another Java version) as the message</>}>
          <p>Gradle 8 on Java 25: use Gradle 9.</p>
        </Entry>
        <Entry title={<>Maven: "Could not find artifact … at specified path …/runtime-1.2.0.jar"</>}>
          <p>The jar has another version now: <code>ls "$(vektor lib)"</code> and change the names in <code>pom.xml</code>.</p>
        </Entry>
        <Entry name="IllegalStateException: Vektor's library runs from the installed interpreter">
          <p>The program's Vektor classes came from somewhere other than the install, such as a copied jar or a build folder. Take it from the repository <code>vektor lib repo</code> prints; with Maven, run with <code>vektor lib classpath</code>.</p>
        </Entry>
        <Entry title={<>"… is gated: accept its terms …" or "HF_TOKEN can't read …"</>}>
          <p>The repo needs a token: <a href="hfToken.html">set HF_TOKEN</a>, with the account that accepted the terms.</p>
        </Entry>
        <Entry title={<>"no model 'sst2' in …/models"</>}>
          <p>The model is in another AMP folder. Import it there, or give the program and <code>vektor</code> the same <code>AMIE_AMP_DIR</code>.</p>
        </Entry>
        <Entry title="Something else">
          <p>Errors while a program runs are on <a href="libraryRuns.html#errors-redirect">Runs and sessions</a>. If it isn't there either, open an <a href="https://github.com/samging/AmieCli/issues">issue</a>.</p>
        </Entry>
      </Section>
    </>
  );
}
