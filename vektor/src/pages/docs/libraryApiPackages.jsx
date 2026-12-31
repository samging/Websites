import { Entry, Field, Section, Signature } from "../../components/index.js";

export const title = "API: packages";
export const description = "The types of package jars";

/** The sections the side menu lists under the page */
export const sections = [
  ["types-api-packages", "Types"],
];

export default function LibraryApiPackages() {
  return (
    <>
      <Section id="libraryApiPackages-top">
        <h1 id="page-api-packages">API: packages</h1>
        <p>The types of package jars: <code>packages</code> (on <a href="libraryApiGroups.html">groups and envs</a>) hands them to you.</p>
      </Section>

      <Section id="types-api-packages">
        <h2 id="types">Types</h2>
        <p className="group-intro">What the calls above return and take, member by member.</p>
        <h3 id="type-jarpackages">JarPackages <span className="type-kind">object</span></h3>
        <p><code>packages</code> in a run: package jars, plugins that answer like a model (a jar with a <code>run(text)</code>). List the ones on offer, fetch one, check or test it, read what it says about itself; open one with <code>initModel("x.jar")</code>.</p>
        <Field><code>val open: List{'<'}JarPackageSession{'>'}</code> Opens a new session on the jar, as <code>initModel("x.jar")</code> does.</Field>
        <Entry name="open">
          <Signature>fun open(name: String): JarPackageSession</Signature>
          <p>Opens a new session on the jar, as <code>initModel("x.jar")</code> does.</p>
        </Entry>
        <Entry name="meta">
          <Signature>fun meta(name: String): PackageMeta?</Signature>
          <p>What the jar says it needs, from inside it and from the sidecar beside it; null when it says nothing</p>
        </Entry>
        <Entry name="config">
          <Signature>fun config(name: String): Map{'<'}String, Map{'<'}String, String{'>'}{'>'}</Signature>
          <p>The keys of the jar's .properties config files, each file name to its keys and values, the templates written first: <code>packages.config("spotify.jar")["spotify.properties"]?.get("clientId")</code>. Empty for a jar that declares none</p>
        </Entry>
        <Entry name="setConfig">
          <Signature>fun setConfig(name: String, vararg values: Pair{'<'}String, String{'>'}): List{'<'}String{'>'}</Signature>
          <p>Sets keys in the jar's config files, each in the file that has a line for it, every comment and other line kept: <code>packages.setConfig("spotify.jar", "clientId" to "abc", "clientSecret" to "xyz")</code>. A key no file has is not written, a typo would only add a line no one reads; those keys are returned and said as an error</p>
        </Entry>
        <Entry name="test">
          <Signature>fun test(name: String): PackageTestReport</Signature>
          <p>Runs the tests the jar declares on a fresh session (opened as initModel would, configuration and all) and closes it: every test's input through run, the answer checked against expect, contains and lines. With no tests declared, one call with "hello" that must not throw. The report is printed, kept beside the jar as {'<'}jar{'>'}.tests.json and returned.</p>
        </Entry>
        <Entry name="resolve">
          <Signature>fun resolve(name: String): Pair{'<'}File, String{'>'}?</Signature>
          <p>The jar as a file with where it was found, downloading it from the GitHub repositories of AMP/github.json when it is nowhere local. A <code>github:owner/repo/x.jar</code> name (or a github.com address) always means that repository's jar; it throws with the reason when that cannot be had.</p>
        </Entry>
        <Entry name="fetch">
          <Signature>fun fetch(name: String, problems: MutableList{'<'}String{'>'} = mutableListOf()): File?</Signature>
          <p>Downloads a jar from the GitHub repositories of AMP/github.json into <code>AMP/pluginDir</code>. Null when none has it; a name that is no jar is added to <code>problems</code> for a page that shows the reason.</p>
        </Entry>
        <Entry name="check">
          <Signature>fun check(file: File): JarCheck</Signature>
          <p>Whether the jar can be opened as a package, without running it: it reads as a jar, its classes load on this Java, what its metadata asks of Java holds, and a class satisfies the contract (public, a no-arg constructor, run(String) returning something, close()); when the metadata names the entry class, that class must be it.</p>
        </Entry>
        <Entry name="available">
          <Signature>fun available(refresh: Boolean = false): List{'<'}ServerJar{'>'}</Signature>
          <p>The package jars the GitHub repositories of AMP/github.json offer, cached for a minute</p>
        </Entry>
        <Entry name="listing">
          <Signature>fun listing(refresh: Boolean = false): JarListing</Signature>
          <p><code>available</code> as a listing, cached for as long</p>
        </Entry>
        <Entry name="origin">
          <Signature>fun origin(name: String): JarOrigin?</Signature>
          <p>Where the jar was fetched from, when it was fetched from GitHub; null for a jar that was added locally</p>
        </Entry>
        <Entry name="sessionsLogFile">
          <Signature>fun sessionsLogFile(fileName: String): File</Signature>
          <p>Where the sessions of a jar log what they were asked and answered</p>
        </Entry>
        <Entry name="entryClassName">
          <Signature>fun entryClassName(file: File): String?</Signature>
          <p>The name of the class a session would be opened on, found with a throwaway loader; null when no class in the jar satisfies the contract. Used by the Models page to describe a jar without opening it.</p>
        </Entry>
        <Entry name="close">
          <Signature>fun close(id: Int): Boolean</Signature>
          <p>Closes the session with that id</p>
        </Entry>
        <Entry name="closeAll">
          <Signature>fun closeAll()</Signature>
          <p>Closes every package session.</p>
        </Entry>
        <Entry name="check">
          <Signature>fun check(name: String): JarCheck</Signature>
          <p><code>check</code> for a jar by name (found, or fetched, as initModel would), with the verdict printed</p>
        </Entry>
        <Entry name="github">
          <Signature>fun github(repo: String? = null): List{'<'}String{'>'}</Signature>
          <p>The jars the GitHub repositories offer, one line each, also printed: those of AMP/github.json, or of <code>repo</code> ("owner/repo"). Open one with initModel("x.jar"), or initModel("github:owner/repo/x.jar") for that repository's.</p>
        </Entry>
        <Entry name="print">
          <Signature>fun print(): List{'<'}String{'>'}</Signature>
          <p>One line per open session, also printed to the console</p>
        </Entry>
        <h3 id="type-jarpackagesession">JarPackageSession <span className="type-kind">class</span></h3>
        <p>One open package jar, what <code>initModel("x.jar")</code> opens: ask it like a model with <code>run(text)</code> and close it when you are done. Each <code>initModel</code> of a jar opens a new one.</p>
        <Field><code>val id: Int</code> The session's id.</Field>
        <Field><code>val jarName: String</code> The jar's file name.</Field>
        <Field><code>val file: File</code> The jar.</Field>
        <Field><code>val className: String</code> The class whose run(text) answers.</Field>
        <Field><code>val source: String</code> Where the jar came from: env, pluginDir, path or github</Field>
        <Field><code>val meta: PackageMeta?</code> What the jar says it needs, when it says anything</Field>
        <Field><code>val configDir: File</code> The folder its configuration files are read from</Field>
        <Field><code>val openedAt: Instant</code> When it was opened.</Field>
        <Field><code>val shownName: String</code> The name the console shows.</Field>
        <Field><code>val log</code> When this session was asked and how long the texts were, or the texts themselves with VEKTOR_LOG_TEXTS=on; also appended to AMP/pluginDir/{'<'}jar{'>'}.sessions.log</Field>
        <Field><code>val runs: Int</code> Finished calls of run(text)</Field>
        <Field><code>val running: Int</code> Calls of run(text) in flight right now</Field>
        <Field><code>val answerMillis: Long</code> The time run(text) took, over every call</Field>
        <Field><code>var closed: Boolean</code> Whether it is closed.</Field>
        <h3 id="type-jarcheck">JarCheck <span className="type-kind">data class</span></h3>
        <p>Whether a jar can be opened as a package, as <code>packages.check("x.jar")</code> finds out without running any of its code, and what is wrong when it can't.</p>
        <Field><code>val entryClass: String?</code> The class found to run.</Field>
        <Field><code>val vektorPackage: Boolean</code> Whether it is a Vektor package.</Field>
        <Field><code>val problem: String?</code> What is wrong with it; null when nothing.</Field>
        <Field><code>val ok: Boolean</code> Whether it can be opened.</Field>
        <Field><code>val describe: String</code> The check in words.</Field>
        <h3 id="type-jarlisting">JarListing <span className="type-kind">data class</span></h3>
        <p>What the GitHub repositories in <code>AMP/github.json</code> offer: the jars, or why a list couldn't be read.</p>
        <Field><code>val jars: List{'<'}ServerJar{'>'}</code> The jars listed.</Field>
        <Field><code>val problem: String?</code> Why the listing failed; null when it didn't.</Field>
        <h3 id="type-serverjar">ServerJar <span className="type-kind">data class</span></h3>
        <p>One jar a GitHub repository offers, with its version, size and download address.</p>
        <Field><code>val name: String</code> The jar's name.</Field>
        <Field><code>val size: Long</code> Its size in bytes.</Field>
        <Field><code>val version: String?</code> Its version.</Field>
        <Field><code>val kind: String</code> What it is: a package or a library.</Field>
        <Field><code>val lastModified: String?</code> When it last changed.</Field>
        <Field><code>val where: String</code> Where it is offered: "github"</Field>
        <Field><code>val author: String?</code> The repository it is released in</Field>
        <Field><code>val downloadUrl: String?</code> The exact address the bytes come from, when the listing says</Field>
        <Field><code>val page: String?</code> The page that shows it</Field>
        <h3 id="type-jarorigin">JarOrigin <span className="type-kind">data class</span></h3>
        <p>Where a fetched jar came from: the address it was downloaded from, the page listing it and the checksum of what arrived.</p>
        <Field><code>val name: String</code> The jar's name.</Field>
        <Field><code>val url: String</code> The exact URL the bytes were downloaded from</Field>
        <Field><code>val page: String</code> The page that lists the jar (its GitHub release), where its description lives</Field>
        <Field><code>val version: String?</code> Its version.</Field>
        <Field><code>val size: Long</code> Its size in bytes.</Field>
        <Field><code>val lastModified: String?</code> When it last changed there.</Field>
        <Field><code>val fetchedAt: String</code> When it was downloaded.</Field>
        <Field><code>val repo: String?</code> owner/repo, for a jar taken from GitHub</Field>
        <Field><code>val sha: String?</code> Which version of it: the file's blob sha, or the release asset's id and update time</Field>
        <h3 id="type-packagemeta">PackageMeta <span className="type-kind">data class</span></h3>
        <p>What a package jar says about itself: its name and version, what it does, the Java it needs, the config files and environment variables it reads, and its own tests. <code>packages.meta("x.jar")</code> reads it.</p>
        <Field><code>val name: String?</code> The package's name.</Field>
        <Field><code>val version: String?</code> Its version.</Field>
        <Field><code>val description: String?</code> What it does.</Field>
        <Field><code>val java: Int?</code> The Java feature version it needs, e.g. 21</Field>
        <Field><code>val entry: String?</code> The package class, when the jar holds more than one class with run(String) and close()</Field>
        <Field><code>val config: List{'<'}PackageConfig{'>'}</code> The config files it reads.</Field>
        <Field><code>val env: List{'<'}PackageEnvVar{'>'}</code> The environment variables it reads.</Field>
        <Field><code>val tests: List{'<'}PackageTest{'>'}</code> Its own tests.</Field>
        <Field><code>val notes: String?</code> Notes from its author.</Field>
        <Field><code>val flags: List{'<'}PackageFlag{'>'}</code> What the jar works with, as coloured tags: the ones in the jar and the ones added on the Models page (kept in the sidecar)</Field>
        <Entry name="overlay">
          <Signature>fun overlay(over: PackageMeta): PackageMeta</Signature>
          <p>The sidecar's fields over the jar's: a field the sidecar sets replaces the jar's; flags add up</p>
        </Entry>
        <h3 id="type-packageconfig">PackageConfig <span className="type-kind">data class</span></h3>
        <p>A config file a package reads, and whether it needs it.</p>
        <Field><code>val file: String</code> The file's name.</Field>
        <Field><code>val required: Boolean</code> Whether the package needs it.</Field>
        <Field><code>val description: String?</code> What goes in it.</Field>
        <Field><code>val template: String?</code> The text the file starts with when it is not there yet, for the person to fill in</Field>
        <h3 id="type-packageenvvar">PackageEnvVar <span className="type-kind">data class</span></h3>
        <p>An environment variable a package reads, and whether it needs it.</p>
        <Field><code>val name: String</code> The variable's name.</Field>
        <Field><code>val required: Boolean</code> Whether the package needs it.</Field>
        <Field><code>val description: String?</code> What it is for.</Field>
        <h3 id="type-packagetest">PackageTest <span className="type-kind">data class</span></h3>
        <p>One test a package ships: a text to give it and what the answer must be.</p>
        <Field><code>val name: String?</code> The test's name.</Field>
        <Field><code>val input: String</code> The text run(text) is given.</Field>
        <Field><code>val expect: String?</code> The answer it must give exactly.</Field>
        <Field><code>val contains: String?</code> Text its answer must contain.</Field>
        <Field><code>val lines: Int?</code> How many lines it must answer.</Field>
        <Field><code>val title: String</code> Its name, else its input.</Field>
        <Entry name="check">
          <Signature>fun check(answer: List{'<'}String{'>'}): String?</Signature>
          <p>Null when the answer passes, else why it does not</p>
        </Entry>
        <h3 id="type-packageflag">PackageFlag <span className="type-kind">data class</span></h3>
        <p>A colored tag a package shows, such as stable or needs key.</p>
        <Field><code>val text: String</code> The tag's text.</Field>
        <Field><code>val color: String</code> Its color: slate, green, amber, red, violet or blue.</Field>
        <h3 id="type-packagetestreport">PackageTestReport <span className="type-kind">data class</span></h3>
        <p>What <code>packages.test("x.jar")</code> came to: each test's result, how many passed, and why the run failed when it couldn't start.</p>
        <Field><code>val jar: String</code> The jar tested.</Field>
        <Field><code>val ranAt: String</code> When.</Field>
        <Field><code>val results: List{'<'}PackageTestResult{'>'}</code> Each test's result.</Field>
        <Field><code>val error: String?</code> The jar could not be opened, or the tests did not run: why</Field>
        <Field><code>val smoke: Boolean</code> No tests were declared, so one call with "hello" was made, checked only for not throwing</Field>
        <Field><code>val entryClass: String?</code> The class tested.</Field>
        <Field><code>val passed: Int</code> How many passed.</Field>
        <Field><code>val failed: Int</code> How many failed.</Field>
        <Field><code>val ok: Boolean</code> Whether everything passed.</Field>
        <Entry name="summary">
          <Signature>fun summary(): String</Signature>
          <p>The result in one line.</p>
        </Entry>
        <h3 id="type-packagetestresult">PackageTestResult <span className="type-kind">data class</span></h3>
        <p>One test's result: passed or not, what the package answered and how long it took.</p>
        <Field><code>val name: String</code> The test's name.</Field>
        <Field><code>val input: String</code> Its input.</Field>
        <Field><code>val passed: Boolean</code> Whether it passed.</Field>
        <Field><code>val answer: List{'<'}String{'>'}</code> What the package answered.</Field>
        <Field><code>val reason: String?</code> Why it failed.</Field>
        <Field><code>val millis: Long</code> How long it took, in ms.</Field>
      </Section>
    </>
  );
}
