// The folder the site is served from: "" at the top of a domain, or for example
// "/research-crash-course" on GitHub Pages. It comes from "base" in vite.config.js.
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '')

/** The address of a file in the public folder, such as "/downloads/abstract-template.txt". */
export const publicFile = (path) => `${BASE_PATH}${path}`
