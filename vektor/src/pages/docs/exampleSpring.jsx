import { Code, CodeBox, Entry, Section, Table, When } from "../../components/index.js";

export const title = "Spring Boot MVC";
export const description = "A small web site in Spring Boot that says whether a review is positive or negative, with a controller, a service and a view";

/** The sections the side menu lists under the page */
export const sections = [
  ["spring-build", "The build"],
  ["spring-service", "The service"],
  ["spring-controller", "The controller"],
  ["spring-view", "The view"],
  ["spring-run", "Run it"],
];

export default function ExampleSpring() {
  return (
    <>
      <Section id="spring-top">
        <h1>Spring Boot MVC</h1>
        <p>A web page where you write a review and see whether it is positive or negative. It has the usual parts of a Spring MVC project:</p>
        <Table>
          <thead><tr><th>Part</th><th>File</th><th>What it does</th></tr></thead>
          <tbody>
            <tr><td>Model</td><td><code>Review</code></td><td>What the page shows: a text and its label</td></tr>
            <tr><td>View</td><td><code>reviews.html</code></td><td>The page: a form and the list of reviews</td></tr>
            <tr><td>Controller</td><td><code>ReviewController</code></td><td>Takes the request, asks the service, picks the view</td></tr>
            <tr><td>Service</td><td><code>ReviewService</code></td><td>Asks Vektor, and keeps the reviews</td></tr>
          </tbody>
        </Table>
        <p>You need Vektor (<a href="install.html">Install</a>) and Gradle 9.</p>
      </Section>

      <Section id="spring-build">
        <h2>The build</h2>
        <CodeBox by={["lang"]}>
          <Code lang="kotlin" file="settings.gradle.kts">{`rootProject.name = "reviews"`}</Code>
          <When lang="kotlin">
            <Code lang="kotlin" file="build.gradle.kts">{`plugins {
    kotlin("jvm") version "2.3.21"
    kotlin("plugin.spring") version "2.3.21"
    id("org.springframework.boot") version "4.2.1"
    id("io.spring.dependency-management") version "1.1.7"
}

repositories {
    maven(uri(File(System.getProperty("user.home"), ".local/lib/vektor/repo")))
    mavenCentral()
}
dependencies {
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-thymeleaf")
    implementation("org.vektor:vektor-runtime:1.2.0")
}

kotlin { jvmToolchain(25) }
tasks.bootRun { jvmArgs("--enable-native-access=ALL-UNNAMED") }`}</Code>
          </When>
          <When lang="java">
            <Code lang="kotlin" file="build.gradle.kts">{`plugins {
    java
    id("org.springframework.boot") version "4.2.1"
    id("io.spring.dependency-management") version "1.1.7"
}

repositories {
    maven(uri(File(System.getProperty("user.home"), ".local/lib/vektor/repo")))
    mavenCentral()
}
dependencies {
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-thymeleaf")
    implementation("org.vektor:vektor-runtime:1.2.0")
}

java { toolchain { languageVersion.set(JavaLanguageVersion.of(25)) } }
tasks.bootRun { jvmArgs("--enable-native-access=ALL-UNNAMED") }`}</Code>
          </When>
        </CodeBox>
        <When os="windows">
          <p>On Windows, the first repository is the folder <code>vektor lib repo</code> prints, as in <a href="firstRun.html#project-redirect">First program</a>.</p>
        </When>
        <p>The classes go into <code>src/main/kotlin/demo</code>, or <code>src/main/java/demo</code>. This one starts Spring:</p>
        <CodeBox by={["lang"]} names={{"kotlin": "Application.kt", "java": "Application.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class Application

fun main(args: Array<String>) {
    runApplication<Application>(*args)
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}`}</Code>
          </When>
        </CodeBox>
      </Section>

      <Section id="spring-service">
        <h2>The service</h2>
        <p>First the model of MVC, which is plain data:</p>
        <CodeBox by={["lang"]} names={{"kotlin": "Review.kt", "java": "Review.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

data class Review(val text: String, val label: String)`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

public record Review(String text, String label) {}`}</Code>
          </When>
        </CodeBox>
        <p>The service opens the AI model once, when Spring starts, and every request asks that one:</p>
        <CodeBox by={["lang"]} names={{"kotlin": "ReviewService.kt", "java": "ReviewService.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import jakarta.annotation.PreDestroy
import java.util.concurrent.CopyOnWriteArrayList
import org.springframework.stereotype.Service
import vektor.importFromHuggingFace
import vektor.initModel

@Service
class ReviewService {
    private val model = initModel(
        importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2")
    )
    private val reviews = CopyOnWriteArrayList<Review>()

    fun all(): List<Review> = reviews

    fun add(text: String) {
        reviews.add(0, Review(text, model.predict(text)))
    }

    @PreDestroy
    fun close() = model.close()
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import static vektor.vektor.importFromHuggingFace;
import static vektor.vektor.initModel;

import jakarta.annotation.PreDestroy;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Service;
import vektor.InteractionModel;

@Service
public class ReviewService {
    private final InteractionModel model =
            initModel(importFromHuggingFace("Xenova/distilbert-base-uncased-finetuned-sst-2-english", "sst2"));
    private final List<Review> reviews = new CopyOnWriteArrayList<>();

    public List<Review> all() {
        return reviews;
    }

    public void add(String text) {
        reviews.addFirst(new Review(text, model.predict(text)));
    }

    @PreDestroy
    public void close() {
        model.close();
    }
}`}</Code>
          </When>
        </CodeBox>
        <Entry name="importFromHuggingFace(repo, name)">
          <p>Downloads the model (65 MB) on the first start, and finds it there after.</p>
        </Entry>
        <Entry name="model.predict(text)">
          <p>The label: <code>POSITIVE</code> or <code>NEGATIVE</code>. Many requests can ask at the same time.</p>
        </Entry>
        <Entry name="@PreDestroy">
          <p>Closes the model when Spring stops.</p>
        </Entry>
        <p>The reviews are in memory, so they are gone after a restart. In a real project a repository with a database takes that place.</p>
      </Section>

      <Section id="spring-controller">
        <h2>The controller</h2>
        <CodeBox by={["lang"]} names={{"kotlin": "ReviewController.kt", "java": "ReviewController.java"}}>
          <When lang="kotlin">
            <Code lang="kotlin">{`package demo

import org.springframework.stereotype.Controller
import org.springframework.ui.Model
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestParam

@Controller
class ReviewController(private val service: ReviewService) {
    @GetMapping("/")
    fun show(model: Model): String {
        model.addAttribute("reviews", service.all())
        return "reviews"
    }

    @PostMapping("/")
    fun add(@RequestParam text: String): String {
        if (text.isNotBlank()) service.add(text)
        return "redirect:/"
    }
}`}</Code>
          </When>
          <When lang="java">
            <Code lang="java">{`package demo;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class ReviewController {
    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    @GetMapping("/")
    public String show(Model model) {
        model.addAttribute("reviews", service.all());
        return "reviews";
    }

    @PostMapping("/")
    public String add(@RequestParam String text) {
        if (!text.isBlank()) service.add(text);
        return "redirect:/";
    }
}`}</Code>
          </When>
        </CodeBox>
        <ul>
          <li><code>GET /</code> puts the reviews into Spring's <code>Model</code> and answers with the name of the view, <code>reviews</code>.</li>
          <li><code>POST /</code> takes the form's text, hands it to the service and sends the browser back to <code>GET /</code>. Reloading the page then doesn't send the review again.</li>
        </ul>
      </Section>

      <Section id="spring-view">
        <h2>The view</h2>
        <CodeBox label="src/main/resources/templates/reviews.html">
          <Code lang="xml">{`<!DOCTYPE html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head>
  <meta charset="utf-8">
  <title>Reviews</title>
</head>
<body>
  <h1>Reviews</h1>
  <form method="post" th:action="@{/}">
    <input name="text" placeholder="Write a review" required autofocus>
    <button>Send</button>
  </form>
  <p th:if="\${reviews.isEmpty()}">No reviews yet.</p>
  <ul>
    <li th:each="review : \${reviews}">
      <strong th:text="\${review.label}">POSITIVE</strong>
      <span th:text="\${review.text}">A review</span>
    </li>
  </ul>
</body>
</html>`}</Code>
        </CodeBox>
        <p>Thymeleaf fills it in: <code>th:each</code> repeats the line for each review, and <code>th:text</code> writes a text safely, so HTML typed into a review stays text.</p>
      </Section>

      <Section id="spring-run">
        <h2>Run it</h2>
        <CodeBox label="Shell">
          <Code lang="shell">{`gradle bootRun`}</Code>
        </CodeBox>
        <p>Open <code>http://localhost:8080</code> and send two reviews. The newest is on top:</p>
        <CodeBox label="Output">
          <Code>{`NEGATIVE  Cold food and a rude waiter
POSITIVE  The room was clean and the staff were kind`}</Code>
        </CodeBox>
        <p>Start it with <code>gradle bootRun</code>, not from the jar <code>gradle bootJar</code> packs: Vektor's library runs only from its install, and refuses a copy inside another jar.</p>
      </Section>
    </>
  );
}
