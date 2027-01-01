import { Code, CodeBox, Entry, Section, Table, When } from "../../components/index.js";
import { INSTALL } from "../../site.js";

export const title = "Install";
export const description = "One command on macOS and Linux, a short build on Windows, and how to check that it works";

/** The sections the side menu lists under the page */
export const sections = [
  ["check", "Check it"],
  ["converters", "The converters"],
  ["read-first", "Read the script first"],
  ["update", "Update or remove"],
  ["troubleshooting", "Troubleshooting"],
];

export default function Install() {
  return (
    <>
      <Section id="install-top">
        <h1>Install</h1>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell">{INSTALL}</Code>
          </When>
          <When os="linux">
            <Code lang="shell">{INSTALL}</Code>
          </When>
          <When os="windows">
            <Code lang="shell">{`winget install EclipseAdoptium.Temurin.25.JDK
winget install Git.Git
git clone https://github.com/samging/AmieCli.git
git clone https://github.com/samging/AmieConversion.git
cd AmieConversion
git checkout (Get-Content ..\\AmieCli\\vektor\\AmieConversion.commit)
cd kotlin
.\\gradlew.bat publishToMavenLocal
cd ..\\..\\AmieCli
.\\gradlew.bat :vektor:installDist`}</Code>
          </When>
        </CodeBox>
        <When os="mac">
          <p>It fetches Vektor's source, builds it and installs it under <code>~/.local</code>. It needs <code>git</code>, and installs a JDK 25 when it finds none.</p>
        </When>
        <When os="linux">
          <p>It fetches Vektor's source, builds it and installs it under <code>~/.local</code>. It needs <code>git</code>, and installs a JDK 25 when it finds none.</p>
        </When>
        <When os="windows">
          <p>There is no install script for Windows, so you build it. After the two <code>winget</code> commands, go on in a new PowerShell window. <code>publishToMavenLocal</code> makes the library Vektor is built with, and the last command builds Vektor. Vektor is then in <code>vektor\build\install\vektor</code>. Add its <code>bin</code> folder to your <code>Path</code>, from the same window:</p>
          <CodeBox label="Shell">
            <Code lang="shell">{`$bin = "$PWD\\vektor\\build\\install\\vektor\\bin"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$bin", "User")`}</Code>
          </CodeBox>
        </When>
      </Section>

      <Section id="check">
        <h2>Check it</h2>
        <p>In a new terminal:</p>
        <CodeBox label="Shell" by={["os"]}>
          <When os="mac">
            <Code lang="shell" out={[2, 4]}>{`vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Mac OS X aarch64
vektor lib repo
/Users/you/.local/lib/vektor/repo`}</Code>
          </When>
          <When os="linux">
            <Code lang="shell" out={[2, 4]}>{`vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Linux amd64
vektor lib repo
/home/you/.local/lib/vektor/repo`}</Code>
          </When>
          <When os="windows">
            <Code lang="shell" out={[2, 4]}>{`vektor --version
vektor 1.2.0 (Kotlin 2.3.21) on OpenJDK 64-Bit Server VM 25.0.2, Windows 11 amd64
vektor lib repo
C:\\Users\\you\\AmieCli\\vektor\\build\\install\\vektor\\repo`}</Code>
          </When>
        </CodeBox>
        <p><code>vektor lib repo</code> prints the folder your programs take the library from. Next: <a href="firstRun.html">your first program</a>.</p>
      </Section>

      <Section id="converters">
        <h2>The converters</h2>
        <p>Optional. ONNX models run without them. You need them to run a GGUF, or to run a model on ExecuTorch with <code>initModelOptimized</code>. They are Python programs in environments of their own, so nothing goes into your system's Python, and they need <a href="https://docs.astral.sh/uv/">uv</a>. On macOS and Linux:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh | bash -s -- --envs

cd ~/.local/share/vektor/addOn/converters
./setupEnvs.sh llm2pte
./setupEnvs.sh --check`}</Code>
        </CodeBox>
        <ul>
          <li><code>--envs</code> installs what ONNX models need on ExecuTorch, and CoreML on a Mac: about 1.3 GB, 1.9 GB on a Mac</li>
          <li><code>setupEnvs.sh llm2pte</code> adds GGUF and text generation, about 0.9 GB</li>
          <li><code>setupEnvs.sh --check</code> converts a small ONNX model, to see that it works</li>
        </ul>
        <Table>
          <thead><tr><th>Converter</th><th>What it makes</th><th>Installed by</th></tr></thead>
          <tbody>
            <tr><td><code>AOTI4onnx</code></td><td>ONNX to a PyTorch program, <code>.pt2</code></td><td><code>--envs</code></td></tr>
            <tr><td><code>pt2Topte</code></td><td>That program to ExecuTorch, <code>.pte</code></td><td><code>--envs</code></td></tr>
            <tr><td><code>pt2ToMlmodel</code></td><td>That program to CoreML, <code>.mlpackage</code></td><td><code>--envs</code>, on a Mac</td></tr>
            <tr><td><code>llm2pte</code></td><td>A GGUF or a text model's weights to ExecuTorch</td><td><code>setupEnvs.sh llm2pte</code></td></tr>
          </tbody>
        </Table>
        <p>When the check says <code>libpte_runtime</code> is missing, <code>runtime/build.sh</code> in the same folder builds it. Then delete <code>~/.m2/repository/modelrt</code> and run the install command again, so that Vektor is built with it. Until everything is there, <code>initModelOptimized</code> runs ONNX models on ONNX Runtime and says why. On Windows the converters aren't set up.</p>
      </Section>

      <Section id="read-first">
        <h2>Read the script before you run it</h2>
        <p>Download it, read it, then run the copy you read:</p>
        <CodeBox label="Shell">
          <Code lang="shell">{`curl -sSf -o install.sh https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh
less install.sh
shasum -a 256 install.sh
bash install.sh`}</Code>
        </CodeBox>
        <p>On Linux the third command is <code>sha256sum install.sh</code>.</p>
        <p>No checksum is published for it yet. The SHA-256 tells you whether two copies are the same, such as the one you read and one on another machine; it doesn't prove who wrote it.</p>
      </Section>

      <Section id="update">
        <h2>Update or remove</h2>
        <p>Run the install command again to update. Every program that uses Vektor has the new version the next time it starts. To remove it, end the command with <code>| bash -s -- --uninstall</code>; your models stay. On Windows, run <code>git pull</code>, then the steps above from <code>git submodule</code> on.</p>
      </Section>

      <Section id="troubleshooting">
        <h2>Troubleshooting</h2>
        <p>The install says what stopped it on a line that starts with <code>install.sh:</code>. Once that is fixed, run the same command again.</p>
        <Entry title="vektor: command not found">
          <p><code>~/.local/bin</code> isn't on your <code>PATH</code>. Add it, on Windows from the <code>AmieCli</code> folder, then open a new terminal:</p>
          <CodeBox label="Shell" by={["os"]}>
            <When os="mac">
              <Code lang="shell">{`echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc`}</Code>
            </When>
            <When os="linux">
              <Code lang="shell">{`echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc`}</Code>
            </When>
            <When os="windows">
              <Code lang="shell">{`$bin = "$PWD\\vektor\\build\\install\\vektor\\bin"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$bin", "User")`}</Code>
            </When>
          </CodeBox>
        </Entry>
        <Entry title="git is needed to fetch vektor's source">
          <p>Install git: <code>xcode-select --install</code> on a Mac, <code>sudo apt install git</code> on Debian and Ubuntu.</p>
        </Entry>
        <Entry title="A JDK 25 was installed but still isn't found">
          <p>Set <code>VEKTOR_JAVA_HOME</code> to the JDK's folder.</p>
        </Entry>
        <Entry title="~/.local/bin/vektor exists and isn't this vektor">
          <p>Another program has that name. Move it away, or install somewhere else: end the command with <code>| bash -s -- --prefix ~/vektor</code>.</p>
        </Entry>
        <Entry title="The source couldn't be brought to main">
          <p>Files in <code>~/.local/share/vektor/source</code> were changed by hand. Move that folder away, and the install fetches a new one.</p>
        </Entry>
        <Entry title="Could not find modelrt:modelrt">
          <p>On Windows: the step that builds AmieConversion's library was left out. Run it, then build again.</p>
        </Entry>
        <Entry title="The converters aren't complete">
          <p>Vektor is installed and works; <code>initModelOptimized</code> runs models on ONNX Runtime until the converters are there. See <a href="#converters">The converters</a>.</p>
        </Entry>
        <Entry title="A session that was open fails after an update">
          <p>Leave it with <code>:quit</code> and start <code>vektor</code> again.</p>
        </Entry>
        <p>Something else? Send the lines the install printed as an <a href="https://github.com/samging/AmieCli/issues">issue</a>.</p>
      </Section>
    </>
  );
}
