// Registra el cargador que traduce /smart_home_suite_static/... a la carpeta frontend del repo.
import { register } from "node:module";
register("./loader.mjs", import.meta.url);
