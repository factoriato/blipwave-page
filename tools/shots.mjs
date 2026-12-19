// Captures the app screenshots used by the site, from the app's browser mock mode (the demo song "Sky Castle Theme").
//
// Usage:
//   1. In the app repository, start the UI against its mock backend (no audio, no files):
//        npx vite --port 1440 --strictPort
//   2. From this repository:
//        node tools/shots.mjs http://localhost:1440            # every shot, light and dark
//        node tools/shots.mjs http://localhost:1440 --only basic
//        options: --chrome <path to Chrome>, --out <dir> (default tools/raw)
//   3. python3 tools/build_images.py                          # crops, resizes, writes assets/
//
// Every shot runs in a fresh, throwaway Chrome profile state (about:blank between shots) with English forced
// (?lang=en), the mockup's frozen playing state (?state=mockup) and reduced motion, so no dialog is caught mid fade-in.
// The mock mode never starts the onboarding tour unless asked; toasts are hidden anyway. Window 1440x900 CSS px at
// device scale factor 2. Writes <name>-<light|dark>.png plus manifest.json with crop rectangles in CSS px.
// Needs Node 22+ (global WebSocket) and Google Chrome.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const base = (args.find((a) => /^https?:\/\//.test(a)) ?? "").replace(/\/$/, "");
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const CHROME = opt("--chrome") ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = opt("--out") ?? new URL("./raw/", import.meta.url).pathname;
if (!base) {
  console.error("usage: node tools/shots.mjs <dev server URL> [--only name] [--chrome path] [--out dir]");
  process.exit(1);
}
const W = 1440;
const H = 900;

// Crop helpers, evaluated in the page. They return {x, y, w, h} in CSS px.
const RECT = `
  window.__rect = (sel, pad = 0) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    return { x: r.left - pad, y: r.top - pad, w: r.width + 2 * pad, h: r.height + 2 * pad };
  };
`;

/**
 * name: file name. query: mock query parameters (lang, state and theme are added). ready: selector that must exist.
 * crops: name -> expression giving a rect.
 */
const SHOTS = [
  // The device's top half: retro screen, the six knobs, track buttons, Chord/Arp/Motion and the scenes row.
  { name: "basic", query: "", ready: ".knob, [role=slider]", crops: { "device-crop": "({ x: 72, y: 96, w: 1002, h: 474 })" } },
  // The selected transition: its generated band in the piano roll and its settings in the inspector.
  { name: "advanced", query: "mode=advanced&sel=transition:1", ready: ".titlebar", crops: { "transition-crop": "({ x: 500, y: 50, w: 940, h: 450 })" } },
  { name: "export", query: "dialog=export", ready: ".dlg", crops: { "export-crop": "__rect('.dlg', 28)" } },
  { name: "sfx", query: "dialog=sfx-kept", ready: ".dlg", crops: { "sfx-crop": "__rect('.dlg', 28)" } },
  { name: "mixer", query: "mode=advanced&tab=mixer", ready: ".titlebar", crops: { "mixer-crop": "({ x: 240, y: 166, w: 760, h: 728 })" } },
  { name: "tracker", query: "mode=advanced&sel=transition:1&tab=tracker", ready: ".titlebar", crops: { "tracker-crop": "({ x: 240, y: 166, w: 760, h: 728 })" } },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9500 + Math.floor(Math.random() * 400);
const profile = mkdtempSync(join(tmpdir(), "blipwave-site-shots-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--window-size=${W},${H}`, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

let ws;
let seq = 0;
const pending = new Map();
let errors = [];
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (sel, ms = 12000) => {
  for (let t = 0; t < ms; t += 200) {
    if (await evaluate(`!!document.querySelector(${JSON.stringify(sel)})`)) return true;
    await sleep(200);
  }
  return false;
};

async function capture(shot, theme) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    errors = [];
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "reduce" }] });
    await send("Page.navigate", { url: "about:blank" });
    await sleep(150);
    // A clean start: no saved language, theme or tour state from an earlier shot.
    await evaluate(`try { localStorage.clear(); } catch {}`);
    const query = ["state=mockup", "lang=en", `theme=${theme}`, shot.query].filter(Boolean).join("&");
    await send("Page.navigate", { url: `${base}/?${query}` });
    await sleep(1500);
    const ok = await waitFor(shot.ready);
    if (!ok || errors.length) {
      console.warn(`  ${shot.name}-${theme}: not ready (attempt ${attempt})${errors.length ? ": " + errors[0] : ""}`);
      await sleep(2000);
      continue;
    }
    const lang = await evaluate(`document.documentElement.lang || "en"`);
    if (!lang.startsWith("en")) throw new Error(`${shot.name}-${theme}: the page is in ${lang}`);
    await evaluate(`(async () => {
      const s = document.createElement("style");
      s.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }"
        + " .toasts, .toast, .coach, .tour { display: none !important; }" + ${JSON.stringify(shot.css ?? "")};
      document.head.append(s);
      document.activeElement?.blur();
      ${RECT}
      await new Promise((r) => setTimeout(r, 600));
    })()`);
    // Park the pointer outside the window so nothing shows a hover state.
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: W - 2, y: H - 2 });
    const crops = {};
    for (const [name, expr] of Object.entries(shot.crops)) {
      const r = await evaluate(expr);
      const x = Math.max(0, Math.round(r.x)), y = Math.max(0, Math.round(r.y));
      crops[name] = { x, y, w: Math.min(W - x, Math.round(r.w)), h: Math.min(H - y, Math.round(r.h)) };
    }
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(OUT, `${shot.name}-${theme}.png`), Buffer.from(data, "base64"));
    console.log(`${shot.name}-${theme}.png`);
    return crops;
  }
  throw new Error(`${shot.name}-${theme}: gave up`);
}

mkdirSync(OUT, { recursive: true });
const manifestFile = join(OUT, "manifest.json");
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {};
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(150);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    } catch {
      // Chrome is still starting.
    }
  }
  if (!target) throw new Error("Chrome did not start");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    const p = d.id && pending.get(d.id);
    if (!p) return;
    pending.delete(d.id);
    if (d.error) p.reject(new Error(d.error.message));
    else p.resolve(d.result);
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
  const only = opt("--only");
  for (const shot of SHOTS.filter((s) => !only || s.name === only)) {
    for (const theme of ["light", "dark"]) {
      const crops = await capture(shot, theme);
      for (const [name, rect] of Object.entries(crops)) manifest[`${name}-${theme}`] = { from: `${shot.name}-${theme}.png`, ...rect };
    }
  }
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
} finally {
  try { ws?.close(); } catch { /* already closed */ }
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
