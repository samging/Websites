import { useAddress } from "./root.js";

// The black drawings, shown white on the dark page
const DARK = new Set(["apple", "linux", "windows", "java", "gradle"]);

/** One of resources/platform-icons, or of another folder of resources; [label] when it says something the text doesn't */
export function Icon({ name, folder = "platform-icons", label = "", size }) {
  const address = useAddress();
  const className = ["icon", folder === "model-icons" || DARK.has(name) ? "icon-dark" : "", size === "large" ? "icon-large" : ""].filter(Boolean).join(" ");
  return <img className={className} src={address(`resources/${folder}/${name}.svg`)} alt={label} title={label || undefined} />;
}
