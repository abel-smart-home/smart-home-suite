// DOM mínimo para instanciar los paneles reales en Node (sin navegador).
const registry = new Map();
const noop = () => {};
const el = () => new Proxy(function () {}, {
  get: (t, k) => (k === "style" ? {} : k === "dataset" ? {} : k === "classList" ? { add: noop, remove: noop, toggle: noop, contains: () => false }
    : k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : noop),
  set: () => true,
  apply: () => el(),
});

class Shadow {
  constructor() { this.innerHTML = ""; this.children = []; }
  addEventListener() {}
  removeEventListener() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  getElementById() { return null; }
  appendChild() {}
  get activeElement() { return null; }
}
globalThis.HTMLElement = class HTMLElement {
  constructor() { this.isConnected = false; this.dataset = {}; this.style = {}; }
  attachShadow() { this.shadowRoot = new Shadow(); return this.shadowRoot; }
  addEventListener() {}
  removeEventListener() {}
  dispatchEvent() { return true; }
  setAttribute() {}
  getAttribute() { return null; }
  closest() { return null; }
};
globalThis.customElements = {
  define(name, cls) { if (registry.has(name)) throw new Error(`already defined ${name}`); registry.set(name, cls); },
  get(name) { return registry.get(name); },
};
globalThis.window = globalThis;
globalThis.location = { pathname: "/", search: "", href: "http://ha.local/", origin: "http://ha.local" };
globalThis.history = { pushState: noop };
globalThis.document = { createElement: el, createElementNS: el, head: el(), body: el(), addEventListener: noop, removeEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: el() };
globalThis.requestAnimationFrame = (cb) => 0;
globalThis.cancelAnimationFrame = noop;
globalThis.addEventListener = noop;
globalThis.removeEventListener = noop;
globalThis.dispatchEvent = () => true;
globalThis.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop, removeEventListener: noop, addListener: noop });
globalThis.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} };
globalThis.MutationObserver = class { observe() {} disconnect() {} };
globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init?.detail; } };
globalThis.Event = class { constructor(type) { this.type = type; } };
globalThis.CSS = { supports: () => false };
globalThis.confirm = () => true;
export const elements = registry;
