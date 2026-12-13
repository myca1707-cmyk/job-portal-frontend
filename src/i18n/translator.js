// Portal-wide language switching without rewriting every screen.
//
// English is written in the code as usual. When a visitor picks Tamil, Kannada or Telugu,
// this module loads that language's dictionary ({ "English text": "translation" }) and swaps
// the text on screen, including text React adds or changes later. Picking English restores
// the original text. Anything inside translate="no" / .notranslate, inputs and text areas is
// never touched, so names, job descriptions and what people type stay exactly as written.
//
// Numbers: a dictionary key may use {n} for numbers, e.g. "{n} openings" -> "{n} வேலைகள்".

export const LANGUAGES = [
  { code: "en", native: "English", english: "English" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada" },
  { code: "te", native: "తెలుగు", english: "Telugu" },
];

const STORAGE_KEY = "ct_lang";
const ATTRS = ["placeholder", "title", "aria-label", "alt"];
const SKIP_SELECTOR = '[translate="no"], .notranslate, script, style, textarea, code, pre, [contenteditable="true"]';
const NUM = /\d+(?:[.,]\d+)*/g;

const loaders = {
  ta: () => import("./ta.json"),
  kn: () => import("./kn.json"),
  te: () => import("./te.json"),
};

let current = "en";
let dict = null;
let observer = null;
const listeners = new Set();
const textState = new WeakMap(); // Text node -> { en, shown }
const attrState = new WeakMap(); // Element -> { [attr]: { en, shown } }
const trackedText = new Set();   // so English can be restored
const trackedAttr = new Set();

function readSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.some((l) => l.code === saved) ? saved : "en";
  } catch {
    return "en";
  }
}

function lookup(raw) {
  if (!dict) return null;
  const key = raw.replace(/\s+/g, " ").trim();
  if (!key || key.length > 600) return null;
  const hit = dict[key];
  if (hit) return hit;
  const nums = key.match(NUM);
  if (nums) {
    const pattern = dict[key.replace(NUM, "{n}")];
    if (pattern) {
      let i = 0;
      return pattern.replace(/\{n\}/g, () => nums[i++] ?? "");
    }
  }
  return null;
}

function skipped(el) {
  return !el || !!el.closest(SKIP_SELECTOR);
}

function doText(node) {
  const value = node.nodeValue;
  if (!value || !value.trim()) return;
  const st = textState.get(node);
  if (st && value === st.shown) return; // our own change
  if (skipped(node.parentElement)) return;
  const tr = lookup(value);
  if (!tr) {
    if (st) { textState.delete(node); trackedText.delete(node); }
    return;
  }
  const shown = value.match(/^\s*/)[0] + tr + value.match(/\s*$/)[0];
  textState.set(node, { en: value, shown });
  trackedText.add(node);
  node.nodeValue = shown;
}

function doAttrs(el) {
  if (el.nodeType !== 1 || skipped(el)) return;
  for (const name of ATTRS) {
    const value = el.getAttribute(name);
    if (!value) continue;
    const all = attrState.get(el) || {};
    if (all[name] && all[name].shown === value) continue;
    const tr = lookup(value);
    if (!tr) continue;
    all[name] = { en: value, shown: tr };
    attrState.set(el, all);
    trackedAttr.add(el);
    el.setAttribute(name, tr);
  }
}

function walk(root) {
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1 || skipped(root)) return;
  doAttrs(root);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = tw.nextNode();
  while (n) {
    if (n.nodeType === 3) doText(n);
    else doAttrs(n);
    n = tw.nextNode();
  }
}

function startObserver() {
  if (observer) return;
  observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

function stopObserver() {
  if (observer) observer.disconnect();
  observer = null;
}

function restoreEnglish() {
  for (const node of trackedText) {
    const st = textState.get(node);
    if (st && node.isConnected && node.nodeValue === st.shown) node.nodeValue = st.en;
    textState.delete(node);
  }
  trackedText.clear();
  for (const el of trackedAttr) {
    const all = attrState.get(el) || {};
    for (const [name, st] of Object.entries(all)) {
      if (el.getAttribute(name) === st.shown) el.setAttribute(name, st.en);
    }
    attrState.delete(el);
  }
  trackedAttr.clear();
}

export function getLanguage() {
  return current;
}

export function onLanguageChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function setLanguage(code) {
  if (!LANGUAGES.some((l) => l.code === code)) code = "en";
  try { localStorage.setItem(STORAGE_KEY, code); } catch { /* private mode */ }
  document.documentElement.lang = code === "en" ? "en" : code;
  document.documentElement.dataset.lang = code;

  if (code === "en") {
    stopObserver();
    restoreEnglish();
    dict = null;
  } else {
    const mod = await loaders[code]();
    if (current !== "en") restoreEnglish(); // switching between two Indian languages
    dict = mod.default || mod;
    walk(document.body);
    startObserver();
  }
  current = code;
  listeners.forEach((fn) => fn(code));
}

export function initLanguage() {
  const saved = readSaved();
  document.documentElement.dataset.lang = saved;
  if (saved !== "en") setLanguage(saved).catch(() => setLanguage("en"));
}
