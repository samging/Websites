import { hydrateRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { loaders } from "./routes.js";
import "./styles/index.css";

// The page is there as HTML already; this loads its component alone and makes it answer
const root = document.getElementById("root");
const page = root.dataset.page;
loaders[page]().then((module) => hydrateRoot(root, <App page={page} module={module} />));
