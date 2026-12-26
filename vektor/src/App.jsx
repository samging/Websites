import { DocsLayout } from "./components/DocsLayout.jsx";
import { RootContext } from "./components/root.js";
import { TopBar } from "./components/TopBar.jsx";

/** A page in its frame: the docs with their side menu, the home page with the top bar alone */
export function App({ page, module }) {
  const Page = module.default;
  const inDocs = page.startsWith("docs/");
  return (
    <RootContext value={inDocs ? "../" : ""}>
      <TopBar page={page} />
      {inDocs ? <DocsLayout page={page} sections={module.sections ?? []}><Page /></DocsLayout> : <Page />}
    </RootContext>
  );
}
