/*
 * The site's map: its two sets of docs, the groups of the side menu, and the pages in reading order. The side menu,
 * Previous and Next, and the pages' titles all come from here.
 */

const page = (slug, name, part = false) => ({ slug, name, part });

export const LIBRARY = {
  name: "Library docs",
  home: "library",
  groups: [
    {
      name: "Learn",
      pages: [
        page("library", "Overview"),
        page("firstRun", "First run"),
        page("firstRun-the-first-prediction", "The first prediction", true),
        page("libraryAmieModels", "AmieModels"),
        page("libraryModels", "Asking a model"),
        page("libraryRuns", "Runs and sessions"),
        page("libraryMergedGraphs", "Merged graphs"),
        page("validModels", "Valid models"),
        page("claudePrompt", "Build with Claude"),
        page("libraryTests", "Tests"),
      ],
    },
    {
      name: "Examples",
      pages: [page("exampleBatch", "Batch job"), page("exampleTraining", "Training a model")],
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
        page("gettingStarted-scripts-in-files", "Scripts in files", true),
        page("gettingStarted-groups", "Groups", true),
        page("gettingStarted-templates-and-the", "Templates and the background", true),
        page("gettingStarted-serve-a-model", "Serve a model", true),
        page("gettingStarted-use-it-as", "Use it as a library", true),
        page("template", "CLI reference"),
      ],
    },
    {
      name: "Models",
      pages: [
        page("furtherApi", "Further API reading"),
        page("furtherApi-sessions-see-what", "Sessions", true),
        page("furtherApi-teach-a-model", "Teach a model more", true),
        page("sessionResources", "Running sessions"),
        page("modelsFurther", "Models and metrics"),
        page("modelsFurther-using-a-model", "Using a model from a script", true),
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
export const INSTALL = "curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/amie/install.sh | bash";
