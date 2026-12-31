/*
 * The site's map: its two sets of docs, the groups of the side menu, and the pages in reading order. The side menu,
 * Previous and Next, and the pages' titles all come from here.
 */

const page = (slug, name) => ({ slug, name });
/** A part of the page above it in the menu */
const part = (slug, name) => ({ slug, name, part: true });

export const LIBRARY = {
  name: "Library docs",
  home: "library",
  groups: [
    {
      name: "Learn",
      pages: [
        page("library", "Overview"),
        page("install", "Install"),
        page("firstRun", "First program"),
        part("firstRun-the-first-prediction", "If it fails"),
        page("validModels", "Valid models"),
        page("libraryModels", "Asking a model"),
        page("withInterpreter", "withInterpreter"),
        page("libraryRuns", "Runs and sessions"),
        page("libraryConversions", "Converting a model"),
        page("libraryMergedGraphs", "Merged graphs"),
        page("claudePrompt", "Build with Claude"),
        page("libraryTests", "Tests"),
        page("contributing", "Contributing"),
      ],
    },
    {
      name: "Examples",
      pages: [
        page("exampleSpring", "Spring Boot MVC"),
        page("exampleBatch", "Batch job"),
        page("exampleTraining", "Training a model"),
        page("exampleSearch", "Search by meaning"),
        page("exampleNames", "Names in a text"),
        page("examplePhoto", "Photo to text to numbers"),
        page("exampleAdapter", "Change a model while it answers"),
      ],
    },
    {
      name: "Library API",
      pages: [
        page("libraryApiConsole", "Console and models"),
        page("libraryApiSessions", "Sessions and errors"),
        page("libraryApiGroups", "Groups and envs"),
        page("libraryApiPackages", "Packages"),
        page("libraryApiTraining", "Data and training"),
        page("libraryApiBuilds", "Builds and versions"),
        page("libraryApiMetrics", "Metrics"),
        page("libraryApiMore", "State, serving, templates, system"),
      ],
    },
  ],
  // Reached from other pages, not from the menu
  others: [page("hfToken", "HF_TOKEN")],
};

export const INTERPRETER = {
  name: "Interpreter docs",
  home: "gettingStarted",
  groups: [
    {
      name: "Start",
      pages: [
        page("gettingStarted", "Getting started"),
        part("gettingStarted-scripts-in-files", "Scripts in files"),
        part("gettingStarted-groups", "Groups"),
        part("gettingStarted-templates-and-the", "Templates and the background"),
        part("gettingStarted-serve-a-model", "Serve a model"),
        part("gettingStarted-use-it-as", "Use it as a library"),
        page("template", "CLI reference"),
      ],
    },
    {
      name: "Models",
      pages: [
        page("furtherApi", "Further API reading"),
        part("furtherApi-sessions-see-what", "Sessions"),
        part("furtherApi-teach-a-model", "Teach a model more"),
        page("sessionResources", "Running sessions"),
        page("modelsFurther", "Models and metrics"),
        part("modelsFurther-using-a-model", "Using a model from a script"),
        page("servingModels", "Serving a model"),
      ],
    },
    {
      name: "Folders and versions",
      pages: [
        page("modelDirectory", "The models folder"),
        page("ampDirectory", "The AMP directory"),
        page("appData", "App data"),
        page("tcVersions", "What's new"),
      ],
    },
  ],
  others: [],
};

export const SITES = [LIBRARY, INTERPRETER];

const ordered = (site) => site.groups.flatMap((group) => group.pages);
const slugOf = (address) => address.replace(/^docs\//, "");

const all = (site) => [...ordered(site), ...site.others];
const entryOf = (address) => SITES.flatMap(all).find((p) => p.slug === slugOf(address));

/** The docs a page belongs to */
export const siteOf = (address) => SITES.find((site) => all(site).includes(entryOf(address)));

export const titleOf = (address) => entryOf(address)?.name;

/** Whether a page is a part of the one above it in the menu */
export const isPart = (address) => entryOf(address)?.part ?? false;

/** The pages before and after this one, in reading order */
export function neighbours(address) {
  const pages = ordered(siteOf(address));
  const at = pages.findIndex((p) => p.slug === slugOf(address));
  return at < 0 ? {} : { previous: pages[at - 1], next: pages[at + 1] };
}

export const REPO = "https://github.com/samging/AmieCli";
export const INSTALL = "curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/vektor/install.sh | bash";
