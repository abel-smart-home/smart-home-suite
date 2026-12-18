import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND = process.env.NAV_FRONTEND_DIR
  || path.resolve(HERE, "../../payload/smart_home_suite/frontend");

// En el navegador los paneles se importan como /smart_home_suite_static/archivo.js?v=...
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("/smart_home_suite_static/")) {
    const rest = specifier.slice("/smart_home_suite_static/".length);
    const [file, query] = rest.split("?");
    const url = pathToFileURL(path.join(FRONTEND, file)).href + (query ? `?${query}` : "");
    return { url, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
