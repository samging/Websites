/*
 * The site's map: its two sets of docs, the groups of the side menu, and the pages in reading order. The side menu,
 * Previous and Next, and the pages' titles all come from here.
 */

/** [icon] is its drawing in the side menu (Glyph.jsx); a page without one is a part of the page above it */
const page = (slug, name, icon) => ({ slug, name, icon, part: !icon });

export const LIBRARY = {
  name: "Library docs",
  home: "library",
  groups: [
    {
      name: "Learn",
      pages: [
        page("library", "Overview", "book"),
        page("install", "Install", "download"),
        page("firstRun", "First run", "bolt"),
        page("firstRun-the-first-prediction", "The first prediction"),
        page("libraryAmieModels", "AmieModels", "box"),
        page("libraryModels", "Asking a model", "chat"),
        page("libraryConversions", "Converting a model", "swap"),
        page("libraryRuns", "Runs and sessions", "clock"),
        page("libraryMergedGraphs", "Merged graphs", "graph"),
        page("validModels", "Valid models", "check"),
        page("claudePrompt", "Build with Claude", "spark"),
        page("libraryTests", "Tests", "list"),
        page("contributing", "Contributing", "code"),
      ],
    },
    {
      name: "Examples",
      pages: [
        page("exampleBatch", "Batch job", "list"),
        page("exampleTraining", "Training a model", "gear"),
        page("exampleSearch", "Search by meaning", "search"),
        page("exampleNames", "Names in a text", "text"),
        page("examplePhoto", "Photo to text to numbers", "image"),
        page("exampleAdapter", "Change a model while it answers", "plug"),
      ],
    },
    {
      name: "Library API",
      pages: [
        page("libraryApiConsole", "Console and models", "terminal"),
        page("libraryApiSessions", "Sessions and errors", "clock"),
        page("libraryApiGroups", "Groups and envs", "layers"),
        page("libraryApiPackages", "Packages", "box"),
        page("libraryApiTraining", "Data and training", "gear"),
        page("libraryApiBuilds", "Builds and versions", "tag"),
        page("libraryApiMetrics", "Metrics", "graph"),
        page("libraryApiMore", "State, serving, templates, system", "list"),
      ],
    },
  ],
  // Reached from other pages, not from the menu
  others: [page("hfToken", "HF_TOKEN", "tag")],
};

export const INTERPRETER = {
  name: "Interpreter docs",
  home: "gettingStarted",
  groups: [
    {
      name: "Start",
      pages: [
        page("gettingStarted", "Getting started", "bolt"),
        page("gettingStarted-scripts-in-files", "Scripts in files"),
        page("gettingStarted-groups", "Groups"),
        page("gettingStarted-templates-and-the", "Templates and the background"),
        page("gettingStarted-serve-a-model", "Serve a model"),
        page("gettingStarted-use-it-as", "Use it as a library"),
        page("template", "CLI reference", "terminal"),
      ],
    },
    {
      name: "Models",
      pages: [
        page("furtherApi", "Further API reading", "book"),
        page("furtherApi-sessions-see-what", "Sessions"),
        page("furtherApi-teach-a-model", "Teach a model more"),
        page("sessionResources", "Running sessions", "clock"),
        page("modelsFurther", "Models and metrics", "graph"),
        page("modelsFurther-using-a-model", "Using a model from a script"),
        page("servingModels", "Serving a model", "server"),
      ],
    },
    {
      name: "Folders and versions",
      pages: [
        page("modelDirectory", "The models folder", "folder"),
        page("ampDirectory", "The AMP directory", "folder"),
        page("appData", "App data", "folder"),
        page("tcVersions", "What's new", "tag"),
      ],
    },
  ],
  others: [],
};

export const SITES = [LIBRARY, INTERPRETER];

/** Every page of the menus, for the search over them */
export const PAGES = SITES.flatMap((site) => site.groups.flatMap((group) => group.pages.map((p) => ({ ...p, group: group.name, site: site.name }))));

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

/** The command's own logo, as `vektor` opens with it (Banner.kt) */
export const LOGO = [
  "▄▄ ▄▄ ▄▄▄▄▄ ▄▄ ▄▄ ▄▄▄▄▄▄ ▄▄▄  ▄▄▄▄ ",
  "██▄██ ██▄▄  ██▄█▀   ██  ██▀██ ██▄█▄",
  " ▀█▀  ██▄▄▄ ██ ██   ██  ▀███▀ ██ ██",
].join("\n");

export const REPO = "https://github.com/samging/AmieCli";
export const INSTALL = "curl -sSf https://raw.githubusercontent.com/samging/AmieCli/refs/heads/main/amie/install.sh | bash";
