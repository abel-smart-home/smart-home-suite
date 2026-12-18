/**
 * Smart Home Suite · Navegación compartida V1.0.0 (Suite 1.15.1)
 *
 * Definición ÚNICA de los destinos de navegación de los 5 paneles de la Suite
 * (Smart Home, Iluminación, Energía avanzada, Automatizaciones y Soporte).
 * Cada panel importa este archivo, pide `factoryNavButtons("/su-ruta")` para sus
 * DEFAULTS y oculta su propio destino. Así las 5 listas no pueden desincronizarse.
 *
 * Este archivo solo contiene datos y funciones puras (sin DOM, sin red, sin
 * almacenamiento). No guarda nada por sí mismo:
 * - "Normalizar navegación" trabaja sobre la copia de trabajo del editor del
 *   administrador y solo se persiste al pulsar el Guardar de siempre;
 * - la red de seguridad de los clientes (withClientNavigation) no usa este archivo
 *   más que a través de los DEFAULTS de cada panel y no cambia.
 *
 * Importar siempre con la misma URL (incluido ?v=) en todos los paneles:
 *   /smart_home_suite_static/smart-home-navigation.js?v=1151-nav1
 */

export const NAV_MODULE_VERSION = "1.0.0";
export const NAV_SCHEMA_VERSION = 1;

// Orden canónico (el de docs/CLIENT_MODE.md). Cada panel omite su propio destino.
export const SUITE_NAV_DESTINATIONS = Object.freeze([
  Object.freeze({ id: "home", label: "Inicio", icon: "mdi:home", path: "/smart-home", color: "#35ddd5" }),
  Object.freeze({ id: "lighting", label: "Luces", icon: "mdi:lightbulb-on", path: "/lighting", color: "#dadd36" }),
  Object.freeze({ id: "energy", label: "Energía", icon: "mdi:lightning-bolt-circle", path: "/energy-advanced", color: "#35ddd5" }),
  Object.freeze({ id: "automations", label: "Automatiza", icon: "mdi:robot-excited", path: "/smart-automations", color: "#b59cff" }),
  Object.freeze({ id: "support", label: "Soporte", icon: "mdi:face-agent", path: "/support", color: "#35ddd5" }),
]);

// Rutas que versiones anteriores traían de fábrica y que no existen.
export const LEGACY_NAV_PATHS = Object.freeze({ "/smart-energy-advanced": "/energy-advanced" });

const DEST_BY_PATH = new Map(SUITE_NAV_DESTINATIONS.map((d) => [d.path, d]));
const clone = (value) => JSON.parse(JSON.stringify(value));

/** Ruta comparable: sin espacios, sin barra final y con las rutas antiguas corregidas. */
export function normNavPath(path) {
  if (typeof path !== "string") return "";
  let p = path.trim();
  if (!p) return "";
  p = p.replace(/\/+$/, "") || "/";
  return LEGACY_NAV_PATHS[p] || p;
}

/** Los otros 4 destinos (todos menos `ownPath`), listos para `navigation.buttons`. */
export function factoryNavButtons(ownPath) {
  const own = normNavPath(ownPath);
  return SUITE_NAV_DESTINATIONS
    .filter((d) => d.path !== own)
    .map((d) => ({ id: d.id, show: true, label: d.label, icon: d.icon, path: d.path, color: d.color }));
}

const isShown = (b) => b && b.show !== false;
const stable = (value) => {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value === undefined ? null : value);
};
const visual = (b) => {
  const { id, ...rest } = b || {};
  return rest;
};

/**
 * Calcula (sin modificar nada) cómo quedaría `navigation.buttons` tras normalizarlo.
 *
 * Reglas, por cada destino de la Suite distinto del propio:
 * - con algún botón visible       -> queda visible con texto, icono y color de fábrica;
 * - solo con botones ocultos      -> queda OCULTO (decisión del instalador) salvo que
 *                                    se marque "Mostrar" en la vista previa;
 * - sin ningún botón              -> se agrega visible (se puede desmarcar para no agregarlo);
 * - botones repetidos del destino -> se descartan los sobrantes;
 * Además: se quita cualquier botón hacia el propio panel y se conservan, al final y
 * sin cambios, los botones con rutas que no son de la Suite (p. ej. /lovelace/...).
 * Los botones se identifican por ruta (ya corregida), nunca por id ni por etiqueta.
 *
 * `choices` es { [idDestino]: boolean } con lo que el instalador marcó en la vista previa.
 */
export function planNavigationNormalization(buttons, ownPath, choices = {}) {
  const own = normNavPath(ownPath);
  const list = Array.isArray(buttons) ? buttons : [];
  const byDest = new Map();
  const extras = [];
  const ownButtons = [];
  let invalid = 0;

  list.forEach((b) => {
    if (!b || typeof b !== "object" || Array.isArray(b)) { invalid += 1; return; }
    const dest = DEST_BY_PATH.get(normNavPath(b.path));
    if (!dest) {
      const extra = clone(b);
      if (SUITE_NAV_DESTINATIONS.some((d) => d.id === extra.id)) delete extra.id;
      extras.push(extra);
      return;
    }
    if (dest.path === own) { ownButtons.push(b); return; }
    if (!byDest.has(dest.id)) byDest.set(dest.id, []);
    byDest.get(dest.id).push(b);
  });

  const rows = SUITE_NAV_DESTINATIONS.filter((d) => d.path !== own).map((dest) => {
    const cands = byDest.get(dest.id) || [];
    const visible = cands.filter(isShown);
    const status = !cands.length ? "missing" : visible.length ? "visible" : "hidden";
    const primary = visible[0] || cands[0] || null;
    const defaultShow = status !== "hidden";
    const show = Object.prototype.hasOwnProperty.call(choices, dest.id) ? Boolean(choices[dest.id]) : defaultShow;
    const include = status !== "missing" || show;
    const proposed = include
      ? { ...(primary ? clone(primary) : {}), id: dest.id, show, label: dest.label, icon: dest.icon, path: dest.path, color: dest.color }
      : null;
    const duplicates = cands.length > 1 ? cands.length - 1 : 0;
    return { dest, status, current: primary ? clone(primary) : null, proposed, show, defaultShow, duplicates, include };
  });

  const buttons2 = [...rows.filter((r) => r.proposed).map((r) => r.proposed), ...extras];
  const before = list.filter((b) => b && typeof b === "object" && !Array.isArray(b)).map(visual);
  const after = buttons2.map(visual);
  const changed = invalid > 0 || stable(before) !== stable(after);

  return { ownPath: own, rows, extras, ownRemoved: ownButtons.length, invalid, buttons: buttons2, changed };
}

/**
 * ¿Conviene avisar al administrador de que la navegación no coincide con la de fábrica?
 * No avisa si ya se normalizó antes (lo que cambie después es decisión del instalador).
 */
export function navigationNeedsNormalization(nav, ownPath) {
  if (!nav || typeof nav !== "object") return false;
  if (nav.normalized && Number(nav.normalized.schema) >= NAV_SCHEMA_VERSION) return false;
  return planNavigationNormalization(nav.buttons, ownPath).changed;
}

/** Aplica el plan a la copia de trabajo `nav` y guarda la lista anterior para poder deshacer. */
export function applyNavigationPlan(nav, plan) {
  // Si ya se normalizó antes (y no se deshizo), se conserva la lista ORIGINAL: Deshacer vuelve siempre a ella.
  const previous = canUndoNavigation(nav)
    ? clone(nav.normalized.previous_buttons)
    : clone(Array.isArray(nav.buttons) ? nav.buttons : []);
  nav.buttons = clone(plan.buttons);
  nav.normalized = { schema: NAV_SCHEMA_VERSION, at: new Date().toISOString(), previous_buttons: previous };
  return nav;
}

export function canUndoNavigation(nav) {
  return Boolean(nav && nav.normalized && Array.isArray(nav.normalized.previous_buttons));
}

export function undoNavigationNormalization(nav) {
  if (!canUndoNavigation(nav)) return false;
  nav.buttons = clone(nav.normalized.previous_buttons);
  delete nav.normalized;
  return true;
}

// ---------------------------------------------------------------------------
// Interfaz del editor (HTML en texto + manejo de clics). Estilos en línea para
// funcionar igual en los cinco editores, cada uno con sus propias clases.
// ---------------------------------------------------------------------------

function ensureStore(store, nav) {
  // El estado de la vista previa pertenece a esa copia de trabajo: al abrir el editor
  // de nuevo se clona otra vez la configuración y el estado se reinicia solo.
  if (store.owner !== nav) {
    store.owner = nav;
    store.open = false;
    store.choices = {};
  }
  return store;
}

const SAFE_COLOR = /^#[0-9a-fA-F]{3,8}$/;

/**
 * `ctx`: { nav, ownPath, store, escape, attr = "data-action", btnClass = "" }
 * `store` es un objeto simple que el panel conserva (p. ej. this._navNorm ||= {}).
 */
export function navNormalizeHtml(ctx) {
  const { nav, ownPath, store, escape, attr = "data-action", btnClass = "" } = ctx;
  if (!nav) return "";
  ensureStore(store, nav);
  const esc = (v) => escape(String(v ?? ""));
  const cls = btnClass ? ` class="${esc(btnClass)}"` : "";
  const button = (cmd, label) => `<button type="button"${cls} ${attr}="${cmd}">${esc(label)}</button>`;
  const swatch = (color) => (SAFE_COLOR.test(String(color || ""))
    ? `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${color};margin-right:5px;vertical-align:middle"></span>`
    : "");
  const describe = (b) => `${swatch(b.color)}${esc(b.label || "(sin texto)")} <span style="opacity:.65">· ${esc(b.icon || "—")}</span>`;
  const plan = planNavigationNormalization(nav.buttons, ownPath, store.choices);
  const needs = navigationNeedsNormalization(nav, ownPath);
  const undo = canUndoNavigation(nav);

  const status = nav.normalized
    ? `Normalizada (esquema ${esc(nav.normalized.schema)}${nav.normalized.at ? `, ${esc(String(nav.normalized.at).slice(0, 10))}` : ""}).`
    : needs
      ? "Navegación desactualizada: no coincide con la de fábrica."
      : "La navegación coincide con la de fábrica.";

  let preview = "";
  if (store.open) {
    const stateText = { visible: "visible", hidden: "oculto", missing: "no existe" };
    const rows = plan.rows.map((r) => {
      const before = r.current
        ? `${describe(r.current)}<div style="opacity:.65;font-size:11px">${stateText[r.status]}${r.duplicates ? ` · ${r.duplicates} repetido(s) se descartan` : ""}</div>`
        : `<span style="opacity:.65">${stateText.missing}</span>`;
      const after = r.proposed ? describe(r.proposed) : `<span style="opacity:.65">no se agrega</span>`;
      return `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 0;border-top:1px solid rgba(128,128,128,.25);font-size:12px" data-nav-norm-row="${esc(r.dest.id)}">
        <div><b>${esc(r.dest.path)}</b><div style="margin-top:2px">${before}</div></div>
        <div>${after}</div>
        <label style="display:flex;align-items:center;gap:5px;white-space:nowrap"><input type="checkbox" ${attr}="nav-norm-toggle" data-nav-dest="${esc(r.dest.id)}" data-nav-show="${r.show ? "1" : "0"}"${r.show ? " checked" : ""}>Mostrar</label>
      </div>`;
    }).join("");
    const notes = [];
    if (plan.ownRemoved) notes.push(`Se quita ${plan.ownRemoved} botón hacia este mismo panel.`);
    if (plan.extras.length) {
      notes.push(`Se conservan ${plan.extras.length} botón(es) personalizado(s) al final: ${plan.extras.map((b) => esc(`${b.label || "?"} (${b.path || "sin ruta"})`)).join(", ")}.`);
    }
    if (plan.invalid) notes.push(`Se descartan ${plan.invalid} entrada(s) no válida(s).`);
    notes.push("Los botones ocultos a propósito siguen ocultos salvo que marques «Mostrar». Los cambios solo se guardan al pulsar Guardar.");
    preview = `<div style="margin-top:10px">
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:8px;font-size:11px;opacity:.7;padding-bottom:4px"><div>Antes</div><div>Después (fábrica)</div><div></div></div>
      ${rows}
      <div style="font-size:11px;opacity:.75;margin-top:8px;line-height:1.5">${notes.map((n) => `<div>• ${n}</div>`).join("")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${plan.changed ? button("nav-norm-apply", "Aplicar a la copia de trabajo") : `<span style="font-size:12px;opacity:.8">No hay nada que cambiar.</span>`}${button("nav-norm-cancel", "Cancelar")}</div>
    </div>`;
  }

  return `<div data-nav-normalize style="border:1px solid rgba(128,128,128,.3);border-radius:12px;padding:12px;margin-bottom:12px">
    <div style="font-weight:600">Normalizar navegación</div>
    <div style="font-size:12px;opacity:.8;margin:4px 0 8px;line-height:1.45">Reconstruye los botones de este panel con la navegación de fábrica de la Suite (textos, iconos, colores, rutas y orden). ${esc(status)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${store.open ? "" : button("nav-norm-open", "Normalizar navegación…")}${undo ? button("nav-norm-undo", "Deshacer normalización") : ""}</div>
    ${preview}
  </div>`;
}

/**
 * Maneja los comandos nav-norm-*. Devuelve null si `cmd` no es de este módulo; si lo es,
 * devuelve { toast?, toastType? } y el panel debe volver a pintar el editor.
 */
export function handleNavNormalizeCommand(cmd, el, nav, ownPath, store) {
  if (typeof cmd !== "string" || !cmd.startsWith("nav-norm-")) return null;
  if (!nav) return {};
  ensureStore(store, nav);
  if (cmd === "nav-norm-open") { store.open = true; store.choices = {}; return {}; }
  if (cmd === "nav-norm-cancel") { store.open = false; store.choices = {}; return {}; }
  if (cmd === "nav-norm-toggle") {
    const id = el?.dataset?.navDest;
    if (id) store.choices[id] = el.dataset.navShow !== "1";
    return {};
  }
  if (cmd === "nav-norm-apply") {
    const plan = planNavigationNormalization(nav.buttons, ownPath, store.choices);
    if (!plan.changed) { store.open = false; return { toast: "La navegación ya coincide con la de fábrica" }; }
    applyNavigationPlan(nav, plan);
    store.open = false;
    store.choices = {};
    return { toast: "Navegación normalizada; pulsa Guardar para persistirla" };
  }
  if (cmd === "nav-norm-undo") {
    const ok = undoNavigationNormalization(nav);
    store.open = false;
    store.choices = {};
    return ok ? { toast: "Normalización deshecha; pulsa Guardar para persistirla" } : { toast: "No hay normalización que deshacer", toastType: "error" };
  }
  return {};
}
