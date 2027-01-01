// Run from the animation repo with node evidence/lens-revalidation.mjs [--preview].
// SAKAE_ANIME locates the read-only bank project including its installed verifier fonts.
// LENS_PORT overrides the optional loopback preview's default port.
import { build } from "vite-plus";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import {
  realpathSync,
  readFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { createServer } from "node:http";
import { tmpdir, homedir } from "node:os";
import assert from "node:assert/strict";
const project = process.env.SAKAE_ANIME || join(homedir(), "model-data-bank/projects/sakae-anime");
const input = join(project, "inbox/02_scroll_choreography_pinned_cinema");
const bank = join(project, "verifiers/harness/node_modules");
const repo = resolve("."),
  stage = realpathSync(mkdtempSync(join(tmpdir(), "sakae-lens-")));
const resultPath = resolve("evidence/lens-revalidation.json");
const ids = Array.from({ length: 20 }, (_, i) => "SFT-02-N" + String(i + 1).padStart(3, "0"));
const read = (f) => readFileSync(f, "utf8"),
  json = (f) => JSON.parse(read(f));
const sha = (data) => createHash("sha256").update(data).digest("hex");
function snapshot(id) {
  // Use the same sorted file names and delimiters as the canonical scene verifier.
  const folder = join(input, id),
    files = readdirSync(folder, { recursive: true })
      .filter(
        (name) =>
          !name.startsWith("renders/") && /\.(svelte|ts|js|css|glsl|vert|frag)$/i.test(name),
      )
      .sort();
  assert.deepEqual(files, ["CandidateScene.svelte"]);
  const digest = createHash("sha256");
  for (const f of files)
    digest
      .update("FILE:" + f + "\n")
      .update(readFileSync(join(folder, f)))
      .update("\n");
  const source = read(join(folder, files[0])),
    previous = json(join(folder, "verdict.json"));
  return {
    id,
    currentSHA256: digest.digest("hex"),
    previousSHA256: previous.source_sha256,
    previousPass: previous.pass,
    visualWorld: previous.visual_world,
    ogl: source.includes("from 'ogl'"),
    velocity: source.includes(".velocity"),
    previousWebGL: previous.requires_webgl,
  };
}
const artifacts = ids.map(snapshot);
const pinned = {
  "SFT-02-N001": "7d63dd28417fea7870ba83349e0c4c185de2d5d7d5bdbcca32eb15aad5ae20ed",
  "SFT-02-N002": "2ab850890629099d2fa886595b00fb9a688dc19f971b658d67280b5d6a67391f",
  "SFT-02-N003": "c5a8c77e5fd2be8bcb458eb81d83249dccab9402f28bc86a9b2cd2806b7617db",
  "SFT-02-N004": "406d10a5070ff40d968cb668971b5a3493d37cc2c8174808ad0ca1b57cd17a11",
  "SFT-02-N005": "9cc921e3e34d4d35beb813fede9b58a802587231b456bbed3b43c26ac111876b",
  "SFT-02-N006": "c42ddd141a8bf01570e6f283972a920a6ffdbddde36f7bd060bc428801377ac4",
  "SFT-02-N007": "cdea3ab959391dba4f636afa766384f17bb5c8a3e894b8147a518928a9e80349",
  "SFT-02-N008": "2843f257458573bd7094570e4e8b79c9e6443768a694a78077410dd2a5729630",
  "SFT-02-N009": "e8473a263b7a6e41efc8ab7700775d54488b6718f256d7e58d4a141d76db0603",
  "SFT-02-N010": "c0b2bce7f8e40e76dae77985ee42747a0bc23d4befde9de91e4b6550a7e946ce",
  "SFT-02-N011": "c480545128081b980218f53e73c9ecd9adc9d3cce97451c3ba44431ae7da6448",
  "SFT-02-N012": "2177e67e70bde70d018e10036e7f31e91964778e8811bf982b17736eb742d515",
  "SFT-02-N013": "741f135b3cd157bc91cc11dd88372839fab5201c7fabb9601de4e6f26d434f6a",
  "SFT-02-N014": "75f484cd6eb881cfcc355a65248755b9cfff75c7ec4711581410fb005b708b4c",
  "SFT-02-N015": "ba235a74073f1f1401d0df20d5c787f216540bd850dc89b736ad74dcc84c38c1",
  "SFT-02-N016": "62e4453cca95d3c6d55dfab5bc4d28de10321fb638ce85eda8f9238480b5c389",
  "SFT-02-N017": "c13f57293200b8b803a0a95f9c1244ffa3442f1bb80e00eeb09e0edc3865b0f5",
  "SFT-02-N018": "051f6844244c6d9686ac7ae7e2e866c103cd6a7a2946c62830bc459c13055190",
  "SFT-02-N019": "7606fb537cd458690874b470561b774ea15d44f669cf961d81d3d8fca1f84d65",
  "SFT-02-N020": "ff57a7d3dbb63143b8b53bc8c97912a390676a2ebc9ca623783f0a38164f9425",
};
const variants = new Map();
// Each scene runs in a dedicated document. An application's shared ScrollTrigger
// must never be disabled by a child component. Do not transplant this into one.
function repair(raw, id) {
  assert.equal(
    sha("FILE:CandidateScene.svelte\n" + raw + "\n"),
    pinned[id],
    "Changed candidate " + id + " needs a new review",
  );
  const branch =
    /(if \(reducedMotion\) \{)(?=[^{}]*return \(\) => \{\s*mq\.removeEventListener\('change', \w+\);\s*\};\s*\}\s*const lenis = new Lenis)/g;
  assert.equal([...raw.matchAll(branch)].length, 1, id);
  return raw.replace(
    branch,
    "$1\n\t\t\tif (!ScrollTrigger.getAll().length) ScrollTrigger.disable(false, true);",
  );
}
const versions = {};
function dep(name) {
  const local = join(repo, "node_modules", name);
  const path = existsSync(join(local, "package.json")) ? local : join(bank, name);
  versions[name] = json(join(path, "package.json")).version;
  return path;
}
for (const name of [
  "svelte",
  "vite-plus",
  "@sveltejs/vite-plugin-svelte",
  "lenis",
  "gsap",
  "playwright-core",
])
  dep(name);
function prepare() {
  const aliases = new Map();
  for (const id of ids) {
    const folder = join(stage, id);
    mkdirSync(folder);
    const raw = read(join(input, id, "CandidateScene.svelte"));
    const patched = repair(raw, id);
    writeFileSync(join(folder, "CandidateScene.svelte"), raw);
    const variantPath = join(folder, "Preview.svelte");
    writeFileSync(variantPath, "");
    variants.set(variantPath, patched);
    for (const [, name] of raw.matchAll(/import ['"](@fontsource(?:-variable)?\/[^'"/]+)/g))
      aliases.set(name, dep(name));
  }
  aliases.set("ogl", dep("ogl"));
  writeFileSync(
    join(stage, "index.html"),
    '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta charset="UTF-8"><link rel="icon" href="data:,"><style>html,body{margin:0;padding:0}*,*:before,*:after{box-sizing:border-box}</style></head><body><div id="app"></div><script type="module" src="./entry.js"></script></body></html>',
  );
  writeFileSync(
    join(stage, "entry.js"),
    `
 import { mount,unmount,tick } from 'svelte';

 import 'lenis/dist/lenis.css';
 const sources=import.meta.glob('./SFT-*/*.svelte');
 const query=new URLSearchParams(location.search);
 const name=query.get('scene');
 const scenePath=query.has("original")?"CandidateScene":"Preview";
 const {default:Component}=await sources['./'+name+'/'+scenePath+'.svelte']();
 const {ScrollTrigger}=await import("gsap/ScrollTrigger");
 const component=mount(Component,{target:document.querySelector('#app')});
 await tick();
 window.triggerCount=()=>ScrollTrigger.getAll().length;
 window.teardown=()=>unmount(component);
 window.addEventListener('pagehide',e=>{if(!e.persisted) window.teardown()},{once:true});
 window.ready=true;
 `,
  );
  return Object.fromEntries(aliases);
}
async function compile() {
  const alias = prepare();
  const viteBundle = await build({
    root: stage,
    configFile: false,
    publicDir: false,
    logLevel: "error",
    resolve: { alias },
    plugins: [
      {
        name: "single-document-reduced-motion",
        enforce: "pre",
        load(id) {
          if (id.endsWith("/Preview.svelte")) {
            assert(variants.has(id), id);
            return variants.get(id);
          }
        },
      },
      svelte(),
      {
        name: "resolve-project-dependencies",
        enforce: "pre",
        async resolveId(id) {
          if (/^(svelte|lenis|gsap)(\/|$)/.test(id))
            return this.resolve(id, join(repo, "package.json"), { skipSelf: true });
        },
      },
    ],
    build: { write: false, target: "esnext", assetsInlineLimit: 0, cssCodeSplit: true },
  });
  return new Map(
    [viteBundle]
      .flat()
      .flatMap(({ output }) =>
        output.map((item) => [
          "/" + item.fileName,
          item.type === "asset" ? item.source : item.code,
        ]),
      ),
  );
}

// Serve exclusively from memory. Fail closed on nonlocal requests.
const origin = "https://lens.test";
const mime = {
  js: "text/javascript",
  html: "text/html",
  woff2: "font/woff2",
  woff: "font/woff",
  css: "text/css",
};
function instrument() {
  const raf = window.requestAnimationFrame.bind(window),
    caf = window.cancelAnimationFrame.bind(window),
    pending = new Set();
  const gl = new Set();
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
    const ctx = get.call(this, kind, ...args);
    if (ctx && kind.includes("webgl")) gl.add(ctx);
    return ctx;
  };
  window.requestAnimationFrame = (fn) => {
    const id = raf((t) => {
      pending.delete(id);
      fn(t);
    });
    pending.add(id);
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    pending.delete(id);
    caf(id);
  };
  let layoutShift = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) layoutShift += e.value;
  }).observe({ type: "layout-shift", buffered: true });
  const trace = [];
  window.startProbe = () => {
    const first = performance.now();
    const capture = (t) => {
      trace.push([t, scrollY]);
      if (t - first < 900) raf(capture);
    };
    raf(capture);
  };
  window.endProbe = () => {
    const intervals = trace
      .slice(1)
      .map(([t], index) => t - trace[index][0])
      .sort((a, b) => a - b);
    const positions = [...new Set(trace.map(([, y]) => y))];
    return {
      observations: trace.length,
      changedPositions: positions.length - 1,
      p95IntervalMs: Number(intervals[Math.ceil(intervals.length * 0.95) - 1]?.toFixed(2)) || null,
      intervalsOver50ms: intervals.filter((x) => x > 50).length,
    };
  };
  window.measure = () => ({
    scrollY,
    range: document.documentElement.scrollHeight - innerHeight,
    overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    lenis: document.documentElement.classList.contains("lenis"),
    triggers: window.triggerCount(),
    pending: pending.size,
    contexts: gl.size,
    activeContexts: [...gl].filter((c) => !c.isContextLost()).length,
    errors: [...gl]
      .filter((c) => !c.isContextLost())
      .map((c) => c.getError())
      .filter(Boolean),
    text: document.querySelector("#app").innerText.trim().length,
    layoutShift: +layoutShift.toFixed(5),
  });
}
async function run(browser, bundle, id, [width, height, reduced = false], original = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const errors = [];
  page.setDefaultTimeout(6000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (entry) => {
    if (entry.type() === "error") errors.push(entry.text());
  });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !bundle.has(url.pathname)) return route.abort();
    const data = bundle.get(url.pathname);
    return route.fulfill({
      contentType: mime[url.pathname.split(".").pop()] || "application/octet-stream",
      body: typeof data === "string" ? data : Buffer.from(data),
    });
  });
  await page.addInitScript(instrument);
  const result = { width, height, reduced, errors };
  try {
    await page.goto(origin + "/index.html?scene=" + id + (original ? "&original" : ""));
    await page.waitForFunction(() => window.ready);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(230);
    const before = await page.evaluate(() => window.measure());
    const first = await page.screenshot({ type: "jpeg", quality: 75 });
    await page.mouse.move(width * 0.5, height * 0.53);
    await page.evaluate(() => window.startProbe());
    await page.mouse.wheel(0, Math.min(height, 630));
    await page.waitForTimeout(1000);
    const trace = await page.evaluate(() => window.endProbe());
    const mid = await page.evaluate(() => window.measure());
    const second = await page.screenshot({ type: "jpeg", quality: 75 });
    const pixelRatio = await page.evaluate(
      async (frames) => {
        const c = document.createElement("canvas"),
          ctx = c.getContext("2d", { willReadFrequently: true });
        c.width = 128;
        c.height = 96;
        const rasters = [];
        for (const frame of frames) {
          const bytes = Uint8Array.from(atob(frame), (c) => c.charCodeAt(0));
          const img = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }));
          ctx.drawImage(img, 0, 0, c.width, c.height);
          img.close();
          rasters.push(ctx.getImageData(0, 0, c.width, c.height).data);
        }
        let delta = 0;
        const [a, b] = rasters;
        for (let i = 0; i < a.length; i += 4)
          if (
            Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) >
            36
          )
            delta++;
        return +(delta / (a.length / 4)).toFixed(4);
      },
      [first, second].map((f) => f.toString("base64")),
    );
    await page.mouse.wheel(0, -Math.min(900, height + 100));
    await page.waitForTimeout(780);
    const back = await page.evaluate(() => window.measure());
    await page.evaluate(() => window.teardown());
    await page.waitForTimeout(230);
    const early = await page.evaluate(() => window.measure());
    if (early.pending) await page.waitForTimeout(2600);
    const after = early.pending ? await page.evaluate(() => window.measure()) : early;
    result.rafAt230ms = early.pending;
    Object.assign(result, {
      before,
      mid,
      backY: back.scrollY,
      after,
      trace,
      pixelRatio,
      frames: [sha(first), sha(second)],
    });
    result.checks = {
      content: before.text > 0,
      expectedLenis: before.lenis !== reduced,
      forward: mid.scrollY > before.scrollY,
      reverse: back.scrollY < mid.scrollY,
      visualChange: pixelRatio > 0,
      overflow: Math.max(before.overflow, mid.overflow, back.overflow) === 0,
      shift: back.layoutShift <= 0.05,
      unmount:
        !after.lenis && !after.text && !after.triggers && !after.pending && !after.activeContexts,
      clean: !errors.length && ![before, mid, back, after].some((m) => m.errors.length),
    };
  } catch (error) {
    errors.push(error.message.slice(0, 300));
  } finally {
    await page.close();
  }
  result.pass = !!result.checks && Object.values(result.checks).every(Boolean) && !errors.length;
  return result;
}

// Optional local index uses the same production bundle as the audit.
function preview(bundle) {
  const titles = [
    "Nitrate Memory",
    "Modular Split Type",
    "Carved Strata",
    "Lathe Cut Fan",
    "Mercury Folios",
    "Cast Mass",
    "Ash, Flame, Stoneware",
    "Pressed Flora",
    "Supersonic Parity",
    "Dichroic Caustics",
    "Shutter Shear",
    "Alpine Velocity Lines",
    "Plaster Casts",
    "Coarse to Sharp",
    "Silver Proof",
    "Acoustic Harmonics",
    "Faceted Symmetry",
    "Spore Morphology",
    "Blast Curtain",
    "Solar Prism",
  ];
  const cards = artifacts
    .map(
      ({ id, ogl, velocity }, i) =>
        `<a href="/index.html?scene=${id}"><small>${String(i + 1).padStart(2, "0")} · ${ogl ? "WebGL" : "ScrollTrigger"}${velocity ? " · Velocity" : ""}</small><strong>${titles[i]}</strong><span aria-hidden="true">↗</span></a>`,
    )
    .join("");
  const front = `<!doctype html><html lang="en"><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Lenis · Cinema tests</title><link rel=icon href="data:,">
 <style>
 *{box-sizing:border-box}body{margin:0;background:#121316;color:#f4eddf;font:16px/1.4 system-ui,sans-serif;padding:4vw 5vw}
 h1{font:normal clamp(52px,8.5vw,132px)/.95 Georgia,serif;letter-spacing:-.065em;margin:.24em 0}
 small{font:12px monospace;text-transform:uppercase;letter-spacing:.08em;color:#b7ed73}
 p{max-width:66ch;color:#c5c5bb;margin:20px 0 42px}
 nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:1px;background:#404042;border:1px solid #404042}
 a{display:flex;flex-direction:column;justify-content:space-between;gap:24px;position:relative;background:#191a1e;padding:20px;color:inherit;text-decoration:none}
 strong{font-size:22px;line-height:1.12;letter-spacing:-.04em;font-weight:500}
 span{position:absolute;right:18px;top:14px;font-size:21px}
 a:hover,a:focus-visible{background:#b7ed73;color:#121316}
 a:is(:hover,:focus-visible) small{color:inherit}
 </style></head>
 <body><main><small>Scroll studies / 01–20</small><h1>Cinema tests</h1>
 <p>Explore 20 scenes with Lenis and GSAP. Each runs in its own document with the reduced-motion fix applied. Scroll to play in either direction. Use your browser’s Back button to return.</p>
 <nav aria-label="Cinema tests">${cards}</nav></main></body></html>`;
  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    const body = url.pathname === "/" ? front : bundle.get(url.pathname);
    if (
      body == null ||
      (url.pathname === "/index.html" &&
        (!ids.includes(url.searchParams.get("scene")) || url.searchParams.has("original")))
    ) {
      response.writeHead(404);
      response.end("Unknown scene");
      return;
    }
    response.writeHead(200, {
      "content-type":
        url.pathname === "/"
          ? "text/html; charset=utf-8"
          : mime[url.pathname.split(".").pop()] || "application/octet-stream",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    response.end(body);
  });
  server.listen(Number(process.env.LENS_PORT || 4521), "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + server.address().port + "/"),
  );
}
const sizes = [
  [390, 844],
  [768, 1024],
  [1440, 900],
  [1440, 900, true],
];
function summarize(cases) {
  const tests = cases.map((c) => c.observation);
  return {
    runs: tests.length,
    passedRuns: tests.filter((t) => t.pass).length,
    allViewportsPass: ids.filter((id) =>
      cases.filter((c) => c.id === id).every((c) => c.observation.pass),
    ).length,
    normalPass: tests.filter((t) => t.pass && !t.reduced).length,
    reducedPass: tests.filter((t) => t.pass && t.reduced).length,
    forwardReverse: tests.filter((t) => t.checks?.forward && t.checks.reverse).length,
    zeroOverflow: tests.filter((t) => t.checks?.overflow).length,
    visuallyChanged: tests.filter((t) => t.checks?.visualChange).length,
    cleanConsole: tests.filter((t) => t.checks?.clean).length,
    lenisRuns: tests.filter((t) => t.before?.lenis).length,
    reducedWithoutLenis: tests.filter((t) => t.reduced && t.before?.lenis === false).length,
    reducedPendingRAF: tests.filter((t) => t.reduced && t.after?.pending > 0).length,
    webglScenes: new Set(cases.filter((c) => c.observation.before?.contexts).map((c) => c.id)).size,
    desktopWithScrollTriggers: tests.filter(
      (t) => t.width === 1440 && !t.reduced && t.before?.triggers > 0,
    ).length,
  };
}
async function audit(bundle) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const cases = ids.flatMap((id) =>
      [true, false].flatMap((original) => sizes.map((size) => ({ id, original, size }))),
    );
    const tasks = cases.slice();
    async function worker() {
      while (tasks.length) {
        const item = tasks.shift();
        item.observation = await run(browser, bundle, item.id, item.size, item.original);
        const { checks, errors } = item.observation;
        console.log(
          item.id,
          item.original ? "original" : "preview",
          item.size,
          Object.keys(checks || {}).filter((k) => !checks[k]),
          errors,
        );
      }
    }
    await Promise.all(Array.from({ length: 4 }, worker));
    const scenes = artifacts.map((artifact) => {
      const { id } = artifact;
      const observations = (variant) =>
        cases.filter((c) => c.id === id && c.original === variant).map((c) => c.observation);
      assert.deepEqual(snapshot(id), artifact);
      return {
        ...artifact,
        previewSHA256: sha(
          "FILE:CandidateScene.svelte\n" + variants.get(join(stage, id, "Preview.svelte")) + "\n",
        ),
        original: observations(true),
        preview: observations(false),
      };
    });
    const summary = {
      testedScenes: scenes.length,
      priorHashMismatch: scenes.filter((s) => s.currentSHA256 !== s.previousSHA256).length,
      original: summarize(cases.filter((c) => c.original)),
      preview: summarize(cases.filter((c) => !c.original)),
    };
    const report = {
      summary,
      versions,
      browser: browser.version(),
      date: new Date().toISOString(),
      scope:
        "Independent Vite+ production component build of original sources in projects/sakae-anime/inbox/02_scroll_choreography_pinned_cinema compared with a hash-guarded, in-memory reduced-motion fix for isolated documents. The sorted FILE:path source digest follows the original verification format. No bank verdicts or sources are replaced.",
      method:
        "Chrome in four concurrent workers on emulated viewports. Each page is fresh. The probes measure Lenis class, ScrollTrigger count, wheel forward/reverse travel, JPEG delta at 128x96, horizontal overflow, cumulative layout shifts without recent input through reversal, browser errors, active WebGL contexts and pending animation frame callbacks after unmount. If callbacks remain at 230ms, check again 2600ms later. The trace measures 900ms of animation frame intervals under concurrent load. It does not measure hardware FPS or physical devices.",
      scenes,
    };
    writeFileSync(resultPath, JSON.stringify(report, null, 2) + "\n");
    console.log(summary);
    if (summary.preview.allViewportsPass !== 20) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
let bundle;
try {
  bundle = await compile();
} finally {
  rmSync(stage, { force: true, recursive: true });
}
if (process.argv.includes("--preview")) preview(bundle);
else await audit(bundle);
