import { createContext, useContext } from "react";

/** The way from the page to the site's folder, "" or "../" */
export const RootContext = createContext("");

/** The address of a file of public/, or of a page, from the page shown */
export function useAddress() {
  const root = useContext(RootContext);
  return (path) => root + path;
}
