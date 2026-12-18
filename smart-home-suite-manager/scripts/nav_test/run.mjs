// Harness de navegación · Suite 1.15.1
// Carga la cadena real de cada panel (sin navegador), instancia el elemento y comprueba botones,
// rutas, textos, iconos y colores en: (a) instalación limpia, (b) configuración vieja de una casa,
// (c) configuración normalizada con el flujo real del editor (vista previa -> aplicar -> guardar),
// además de la red de seguridad de clientes y el deshacer.
//
// Uso (desde smart-home-suite-manager/):
//   node --import ./scripts/nav_test/register.mjs scripts/nav_test/run.mjs
import { elements } from "./dom-shim.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = JSON.parse(fs.readFileSync(path.join(HERE, "old_house_navigation.json"), "utf8"));
const clone = (v) => JSON.parse(JSON.stringify(v));

// Verdad de referencia, independiente del módulo compartido (orden de docs/CLIENT_MODE.md).
const FACTORY = [
  { id: "home", label: "Inicio", icon: "mdi:home", path: "/smart-home", color: "#35ddd5" },
  { id: "lighting", label: "Luces", icon: "mdi:lightbulb-on", path: "/lighting", color: "#dadd36" },
  { id: "energy", label: "Energía", icon: "mdi:lightning-bolt-circle", path: "/energy-advanced", color: "#35ddd5" },
  { id: "automations", label: "Automatiza", icon: "mdi:robot-excited", path: "/smart-automations", color: "#b59cff" },
  { id: "support", label: "Soporte", icon: "mdi:face-agent", path: "/support", color: "#35ddd5" },
];

const PANELS = [
  { key: "home", entry: "smart-home-panel-v3.js", element: "smart-home-panel-v3", own: "/smart-home", nav: "_navigation", edit: "_editConfig", editorHtml: (p) => p._editorNavigation(p._editConfig), attr: "data-action" },
  { key: "lighting", entry: "smart-lighting-responsive.js", element: "smart-lighting-panel", own: "/lighting", nav: "_navigation", edit: "_editConfig", editorHtml: (p) => p._editorNavigation(p._editConfig), attr: "data-action" },
  { key: "energy", entry: "smart-energy-advanced-responsive.js", element: "smart-energy-advanced-panel", own: "/energy-advanced", nav: "_navigation", edit: "_editConfig", editorHtml: (p) => p._editorNavigation(p._editConfig), attr: "data-action" },
  { key: "automations", entry: "smart-automations-alert-control.js", element: "smart-automations-panel", own: "/smart-automations", nav: "_navigation", edit: "_editSettings", editorHtml: (p) => { p._settingsTab = "navigation"; return p._settingsBody(p._editSettings); }, attr: "data-action" },
  { key: "support", entry: "smart-support-panel.js", element: "smart-support-panel", own: "/support", nav: "_renderNavigation", edit: "_editConfig", editorHtml: (p) => p._editorNavigation(p._editConfig), attr: "data-command" },
];

let failures = 0;
let checks = 0;
function ok(cond, msg) {
  checks += 1;
  if (!cond) { failures += 1; console.log(`  ✗ ${msg}`); }
}
function eq(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  ok(a === e, `${msg}\n      esperado: ${e}\n      obtenido: ${a}`);
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

// Lee de la navegación realmente pintada: ruta, texto y color del icono de cada botón.
function renderedButtons(panel, spec, cfg) {
  const html = panel[spec.nav](cfg);
  if (!html) return [];
  const out = [];
  const re = /<button class="nav-(?:button|btn)[^"]*"([^>]*)>([\s\S]*?)<\/button>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1], inner = m[2];
    let p = (attrs.match(/data-nav-path="([^"]*)"/) || attrs.match(/data-nav="([^"]*)"/) || [])[1];
    if (p === undefined) {
      const idx = (attrs.match(/data-nav-index="(\d+)"/) || [])[1];
      p = idx !== undefined ? cfg.navigation.buttons[Number(idx)].path : "";
    }
    const label = decode(((inner.match(/<span>([\s\S]*?)<\/span>/) || [])[1] || "").trim());
    const color = (inner.match(/color:(#[0-9a-fA-F]{3,8})/) || [])[1] || "";
    const icon = decode((inner.match(/icon="([^"]+)"/) || [])[1] || "");
    out.push({ path: decode(p), label, color, icon });
  }
  return out;
}

const expectedFor = (own, visible = FACTORY.map((f) => f.id)) =>
  FACTORY.filter((f) => f.path !== own && visible.includes(f.id)).map((f) => ({ path: f.path, label: f.label, color: f.color, icon: f.icon }));

function newPanel(Ctor, { admin, stored }) {
  const p = new Ctor();
  p._hass = { user: { is_admin: admin }, states: {}, callWS: async () => ({}), callApi: async () => ({}), language: "es" };
  p._storedConfig = clone(stored || {});
  p._loaded = true;
  p._backendOk = true;
  p._toasts = [];
  p._toast = (m, t) => p._toasts.push([m, t]);
  p._rerenderEditorPreserve = () => {};
  p._queueRender = () => {};
  p._render = () => {};
  return p;
}

function clickEvent(spec, cmd, dataset = {}) {
  const el = { dataset: { action: cmd, command: cmd, ...dataset } };
  return {
    target: { closest: (sel) => (sel === "[data-action]" || sel === "[data-command]" ? el : null) },
    preventDefault() {}, stopPropagation() {},
  };
}

async function openEditor(p, spec) {
  const cfg = p._config();
  if (spec.key === "automations") { p._editSettings = clone(cfg); p._settingsOpen = true; }
  else { p._editConfig = clone(cfg); p._editorOpen = true; }
  p._navNorm = undefined;
}
const working = (p, spec) => p[spec.edit];
async function click(p, spec, cmd, dataset) {
  await p._onClick(clickEvent(spec, cmd, dataset));
}
// Equivalente al botón Guardar: lo editado pasa a ser la configuración guardada.
function save(p, spec) {
  p._storedConfig = clone(working(p, spec));
  if (spec.key === "automations") { p._editSettings = null; p._settingsOpen = false; }
  else { p._editConfig = null; p._editorOpen = false; }
}

const loaded = {};
for (const spec of PANELS) {
  await import(`/smart_home_suite_static/${spec.entry}?v=harness`);
  loaded[spec.key] = elements.get(spec.element);
  if (!loaded[spec.key]) { console.log(`No se registró ${spec.element}`); process.exit(2); }
}

for (const spec of PANELS) {
  const Ctor = loaded[spec.key];
  console.log(`\n== ${spec.key} (${spec.own})`);
  globalThis.location.pathname = spec.own;
  const old = FIXTURES[spec.key];

  // (a) Instalación limpia: admin y cliente ven los otros 4 destinos de fábrica.
  for (const admin of [true, false]) {
    const p = newPanel(Ctor, { admin, stored: {} });
    eq(renderedButtons(p, spec, p._config()), expectedFor(spec.own), `(a) limpia ${admin ? "admin" : "cliente"}: botones de fábrica`);
    const cfgNav = p._config().navigation;
    ok(cfgNav.show === true && cfgNav.position === "top" && cfgNav.columns === 4, "(a) navegación visible, arriba, 4 columnas");
    ok(!cfgNav.buttons.some((b) => b.path === spec.own), "(a) sin botón hacia el propio panel");
    ok(cfgNav.buttons.every((b) => b.show === true && FACTORY.some((f) => f.id === b.id && f.path === b.path)), "(a) todos visibles y con id del destino");
  }

  // (b) Configuración vieja de la casa: se muestra tal cual (no se reescribe lo guardado).
  const oldVisible = old.navigation.buttons.filter((b) => b.show !== false);
  for (const admin of [true, false]) {
    const p = newPanel(Ctor, { admin, stored: old });
    const got = renderedButtons(p, spec, p._config());
    eq(got.map((b) => [b.path, b.label, b.color]), oldVisible.map((b) => [b.path === "/smart-energy-advanced" ? "/energy-advanced" : b.path, b.label, b.color]),
      `(b) vieja ${admin ? "admin" : "cliente"}: se muestra lo guardado, sin tocar`);
  }
  {
    const p = newPanel(Ctor, { admin: true, stored: old });
    await openEditor(p, spec);
    const html = spec.editorHtml(p);
    ok(html.includes("data-nav-normalize") && html.includes("nav-norm-open"), "(b) el editor ofrece Normalizar navegación");
    ok(html.includes("Navegación desactualizada"), "(b) el editor avisa que la navegación está desactualizada");
    const clean = newPanel(Ctor, { admin: true, stored: {} });
    await openEditor(clean, spec);
    ok(spec.editorHtml(clean).includes("coincide con la de fábrica"), "(a) en limpia el editor indica que coincide con fábrica");
  }

  // (c) Normalizar con el flujo real del editor.
  {
    const p = newPanel(Ctor, { admin: true, stored: old });
    await openEditor(p, spec);
    await click(p, spec, "nav-norm-open");
    const previewHtml = spec.editorHtml(p);
    ok(previewHtml.includes("nav-norm-apply") && previewHtml.includes("data-nav-norm-row"), "(c) la vista previa muestra filas y el botón Aplicar");
    const before = clone(working(p, spec).navigation.buttons);
    eq(before, old.navigation.buttons, "(c) abrir la vista previa no cambia nada");
    await click(p, spec, "nav-norm-apply");
    const norm = working(p, spec).navigation;
    ok(Boolean(norm.normalized && norm.normalized.schema === 1 && Array.isArray(norm.normalized.previous_buttons)), "(c) queda marca normalized con la lista anterior");
    eq(norm.normalized.previous_buttons, old.navigation.buttons, "(c) la lista anterior se guarda completa para deshacer");
    save(p, spec);
    for (const admin of [true, false]) {
      const q = newPanel(Ctor, { admin, stored: p._storedConfig });
      eq(renderedButtons(q, spec, q._config()), expectedFor(spec.own), `(c) normalizada ${admin ? "admin" : "cliente"}: igual a fábrica`);
    }
    const q = newPanel(Ctor, { admin: true, stored: p._storedConfig });
    await openEditor(q, spec);
    ok(!spec.editorHtml(q).includes("Navegación desactualizada"), "(c) ya no avisa desactualizada");
    // Idempotente: una segunda vista previa no tiene nada que cambiar.
    await click(q, spec, "nav-norm-open");
    ok(spec.editorHtml(q).includes("No hay nada que cambiar"), "(c) una segunda normalización no tiene cambios");
    // Deshacer (en otra sesión del editor, tras haber guardado).
    await click(q, spec, "nav-norm-undo");
    eq(working(q, spec).navigation.buttons, old.navigation.buttons, "(c) deshacer restaura exactamente la lista anterior");
    ok(!("normalized" in working(q, spec).navigation), "(c) deshacer quita la marca normalized");
  }

  // (c2) Lo oculto a propósito se respeta; "Mostrar" en la vista previa lo reactiva.
  {
    const target = FACTORY.filter((f) => f.path !== spec.own).at(-1);   // p. ej. Soporte (o Automatiza en Soporte)
    const house = clone(old);
    house.navigation.buttons.forEach((b) => { if (b.path === target.path) b.show = false; });
    const p = newPanel(Ctor, { admin: true, stored: house });
    await openEditor(p, spec);
    await click(p, spec, "nav-norm-open");
    await click(p, spec, "nav-norm-apply");
    save(p, spec);
    const q = newPanel(Ctor, { admin: false, stored: p._storedConfig });
    eq(renderedButtons(q, spec, q._config()), expectedFor(spec.own, FACTORY.map((f) => f.id).filter((id) => id !== target.id)), `(c2) ${target.id} oculto a propósito sigue oculto`);
    const stored = p._storedConfig.navigation.buttons.find((b) => b.path === target.path);
    ok(stored && stored.show === false && stored.label === target.label, "(c2) queda guardado oculto pero con los datos de fábrica");

    const p2 = newPanel(Ctor, { admin: true, stored: house });
    await openEditor(p2, spec);
    await click(p2, spec, "nav-norm-open");
    await click(p2, spec, "nav-norm-toggle", { navDest: target.id, navShow: "0" });
    await click(p2, spec, "nav-norm-apply");
    save(p2, spec);
    const q2 = newPanel(Ctor, { admin: false, stored: p2._storedConfig });
    eq(renderedButtons(q2, spec, q2._config()), expectedFor(spec.own), "(c2) marcando Mostrar se reactiva");
  }

  // (d) Menús parciales de clientes (el síntoma real) se completan solo al normalizar.
  {
    const partial = { navigation: { ...clone(old.navigation), buttons: [
      { show: true, label: "Inicio", icon: "mdi:home", path: "/smart-home", color: "#35ddd5" },
      { show: true, label: "Automatiza", icon: "mdi:robot", path: "/smart-automations", color: "#b59cff" },
      { show: true, label: "Mi vista", icon: "mdi:star", path: "/lovelace/mi-vista", color: "#ffffff" },
      { show: true, label: "Viejo", icon: "mdi:flash", path: "/smart-energy-advanced", color: "#35ddd5" },
      { show: true, label: "Aquí", icon: "mdi:circle", path: spec.own, color: "#ffffff" },
    ] } };
    const asClient = newPanel(Ctor, { admin: false, stored: partial });
    const shownToClient = renderedButtons(asClient, spec, asClient._config()).map((b) => b.path);
    const storedPaths = new Set(["/smart-home", "/smart-automations", "/lovelace/mi-vista", "/energy-advanced", "/smart-energy-advanced", spec.own]);
    // Nota: hoy solo Iluminación corrige /smart-energy-advanced al mostrar; en los demás paneles la ruta vieja
    // sigue hasta normalizar (que sí la corrige, ver más abajo). La red de seguridad no se modifica en 1.15.1.
    ok(shownToClient.length >= 1 && shownToClient.every((x) => storedPaths.has(x)),
      "(d) antes de normalizar el cliente sigue viendo el menú parcial (la red de seguridad no lo completa)");
    const p = newPanel(Ctor, { admin: true, stored: partial });
    await openEditor(p, spec);
    await click(p, spec, "nav-norm-open");
    await click(p, spec, "nav-norm-apply");
    const b = working(p, spec).navigation.buttons;
    const dests = FACTORY.filter((f) => f.path !== spec.own).map((f) => f.path);
    eq(b.slice(0, dests.length).map((x) => x.path), dests, "(d) destinos completos y en orden canónico");
    eq(b.slice(dests.length).map((x) => x.path), ["/lovelace/mi-vista"], "(d) el botón personalizado /lovelace/* se conserva al final");
    ok(!b.some((x) => x.path === spec.own || x.path === "/smart-energy-advanced"), "(d) sin botón propio ni ruta vieja");

    // (d2) Un destino faltante se puede desmarcar en la vista previa y entonces NO se agrega.
    const skip = FACTORY.find((f) => f.path !== spec.own && f.id === (spec.key === "support" ? "lighting" : "support"));
    const p2 = newPanel(Ctor, { admin: true, stored: partial });
    await openEditor(p2, spec);
    await click(p2, spec, "nav-norm-open");
    await click(p2, spec, "nav-norm-toggle", { navDest: skip.id, navShow: "1" });
    await click(p2, spec, "nav-norm-apply");
    const paths2 = working(p2, spec).navigation.buttons.map((x) => x.path);
    ok(!paths2.includes(skip.path), `(d2) ${skip.id} desmarcado no se agrega`);
    eq(dests.filter((d) => d !== skip.path).every((d) => paths2.includes(d)), true, "(d2) los demás faltantes sí se agregan");
  }
}

// Red de seguridad de clientes (sin cambios de comportamiento): cada panel, mismos casos.
for (const spec of PANELS) {
  const Ctor = loaded[spec.key];
  console.log(`\n== red de seguridad · ${spec.key}`);
  globalThis.location.pathname = spec.own;
  const cases = [
    ["navegación apagada", { navigation: { show: false } }],
    ["sin botones", { navigation: { show: true, buttons: [] } }],
    ["solo el botón propio", { navigation: { show: true, buttons: [{ show: true, label: "Aquí", icon: "mdi:circle", path: spec.own, color: "#fff" }] } }],
    ["todos ocultos", { navigation: { show: true, buttons: FACTORY.map((f) => ({ show: false, label: f.label, icon: f.icon, path: f.path, color: f.color })) } }],
  ];
  for (const [name, stored] of cases) {
    const client = newPanel(Ctor, { admin: false, stored });
    eq(renderedButtons(client, spec, client._config()), expectedFor(spec.own), `cliente con ${name}: ve la navegación de fábrica`);
  }
  const adminOff = newPanel(Ctor, { admin: true, stored: { navigation: { show: false } } });
  eq(renderedButtons(adminOff, spec, adminOff._config()).length === 0 || adminOff._config().navigation.show === false, true, "el administrador sigue pudiendo apagarla");
  ok(adminOff._config().navigation.show === false, "el administrador conserva lo guardado (apagada)");
  const stored = { navigation: { show: true, buttons: [FACTORY[1], FACTORY[3]].filter((f) => f.path !== spec.own).map((f) => ({ show: true, label: "Mi texto", icon: f.icon, path: f.path, color: "#123456" })) } };
  const partial = newPanel(Ctor, { admin: false, stored });
  eq(renderedButtons(partial, spec, partial._config()).map((b) => [b.label, b.color]), stored.navigation.buttons.map(() => ["Mi texto", "#123456"]), "cliente con menú parcial usable: se respeta (la red de seguridad no lo toca)");
}

// Módulo compartido: casos límite (hallazgos de la revisión independiente).
{
  console.log("\n== módulo compartido · casos límite");
  const NAV = await import("/smart_home_suite_static/smart-home-navigation.js?v=1151-nav1");
  const mine = () => ({ buttons: [{ show: true, label: "Mine", icon: "mdi:x", path: "/smart-home", color: "#ffffff" }] });

  const pl = NAV.planNavigationNormalization([null, ...NAV.factoryNavButtons("/lighting")], "/lighting");
  ok(pl.changed && pl.invalid === 1, "entradas no válidas habilitan Aplicar (se limpian)");
  ok(NAV.navigationNeedsNormalization({ buttons: [null, ...NAV.factoryNavButtons("/lighting")] }, "/lighting"), "entradas no válidas se avisan como desactualizada");

  const nav = mine();
  NAV.applyNavigationPlan(nav, NAV.planNavigationNormalization(nav.buttons, "/lighting"));
  nav.buttons[0].label = "Editado";
  NAV.applyNavigationPlan(nav, NAV.planNavigationNormalization(nav.buttons, "/lighting"));
  NAV.undoNavigationNormalization(nav);
  eq(nav.buttons.map((b) => b.label), ["Mine"], "una segunda normalización conserva el original para Deshacer");

  const col = NAV.planNavigationNormalization([{ id: "support", show: true, label: "Mío", path: "/custom" }], "/lighting");
  const ids = col.buttons.map((b) => b.id).filter(Boolean);
  eq(new Set(ids).size, ids.length, "un botón personalizado no repite el id de un destino");

  const slash = NAV.planNavigationNormalization([
    { show: true, label: "Aquí", path: "/lighting/" },
    { show: true, label: "Viejo", path: "/smart-energy-advanced/" },
  ], "/lighting");
  ok(slash.ownRemoved === 1, "ruta propia con barra final se quita");
  eq(slash.rows.find((r) => r.dest.id === "energy").status, "visible", "ruta vieja con barra final se reconoce y se repara");

  const evil = '"><img src=x onerror=alert(1)>';
  const store = {};
  const html = NAV.navNormalizeHtml({ nav: { buttons: [{ show: true, label: evil, icon: evil, path: evil, color: evil }, { show: true, label: evil, icon: evil, path: "/support", color: evil }], normalized: { schema: evil, at: evil, previous_buttons: [] } }, ownPath: "/lighting", store, escape: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), attr: "data-action" });
  NAV.handleNavNormalizeCommand("nav-norm-open", null, store.owner, "/lighting", store);
  const html2 = NAV.navNormalizeHtml({ nav: store.owner, ownPath: "/lighting", store, escape: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), attr: "data-action" });
  ok(!/<img/i.test(html) && !/<img/i.test(html2) && !html2.includes('onerror=alert(1)>'), "valores guardados se escapan en la vista previa (sin inyección de HTML)");
}

console.log(`\n${failures === 0 ? "NAVIGATION_HARNESS_OK" : "NAVIGATION_HARNESS_FAILED"} · ${checks} comprobaciones, ${failures} fallos`);
process.exit(failures === 0 ? 0 : 1);
