// Renders the Open Graph image and the App Store screenshots from tools/compose.html and the raw captures.
//
// Usage (after tools/shots.mjs):
//   node tools/compose.mjs                 # writes assets/og-image.png and store/*.png
//   python3 tools/build_images.py strip assets/og-image.png store/*.png   # drops any metadata
//
// App Store: Mac screenshots must be 16:10, one of 1280x800, 1440x900, 2560x1600 or 2880x1800 (App Store Connect help,
// "Screenshot specifications", checked December 2026). These are 2880x1800 PNG; the app is dark-first, so most are dark.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("../", import.meta.url).pathname;
const CHROME = process.argv.includes("--chrome") ? process.argv[process.argv.indexOf("--chrome") + 1] : "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const STORE = [
  { file: "1-device", shot: "basic", theme: "dark", title: "Make chiptune music that sounds composed.", sub: "Six knobs, 16 steps and scenes, like a little hardware synth." },
  { file: "2-transitions", shot: "advanced", theme: "dark", title: "Smart Transitions write the bridge.", sub: "Every change between scenes sounds composed, not cut." },
  { file: "3-studio", shot: "advanced", theme: "light", title: "Grow into a full studio.", sub: "Arrangement, piano roll, chords, tracker and mixer, on the same song." },
  { file: "4-exports", shot: "export", theme: "dark", title: "Ready for your game or video.", sub: "Seamless loops, stems, transition clips with JSON, and MIDI." },
  { file: "5-sfx", shot: "sfx", theme: "dark", title: "Sound effects, built in.", sub: "Coins, jumps, lasers and menu blips from ten presets." },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9900 + Math.floor(Math.random() * 90);
const profile = mkdtempSync(join(tmpdir(), "blipwave-site-compose-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
let ws;
let seq = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

async function render(hash, width, height, scale, out) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
  await send("Page.navigate", { url: "about:blank" });
  await sleep(100);
  await send("Page.navigate", { url: `file://${ROOT}tools/compose.html#${hash}` });
  for (let i = 0; i < 50; i++) {
    const r = await send("Runtime.evaluate", { expression: "document.body?.dataset.ready === '1'", returnByValue: true });
    if (r.result.value) break;
    await sleep(100);
  }
  await sleep(200);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(ROOT, out), Buffer.from(data, "base64"));
  console.log(out);
}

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
    const p = d.id && pending.get(d.id);
    if (!p) return;
    pending.delete(d.id);
    if (d.error) p.reject(new Error(d.error.message));
    else p.resolve(d.result);
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await render("og", 1200, 630, 1, "assets/og-image.png");
  mkdirSync(join(ROOT, "store"), { recursive: true });
  for (const s of STORE) {
    const hash = new URLSearchParams({ store: "", shot: s.shot, theme: s.theme, title: s.title, sub: s.sub }).toString();
    await render(hash, 1440, 900, 2, `store/${s.file}.png`);
  }
} finally {
  try { ws?.close(); } catch { /* already closed */ }
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
