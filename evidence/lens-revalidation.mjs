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
    verdict = json(join(folder, "verdict.json"));
  return {
    id,
    currentSHA256: digest.digest("hex"),
    verdictSHA256: verdict.source_sha256,
    verdictPass: verdict.pass,
    visualWorld: verdict.visual_world,
    ogl: source.includes("from 'ogl'"),
    velocity: source.includes(".velocity"),
    verdictWebGL: verdict.requires_webgl,
  };
}
const artifacts = ids.map(snapshot);
const pinned = {
  "SFT-02-N001": "f0dc4c546ea95a86fa6af700f283ccb009df8ea59efb03713b29b292b6925b68",
  "SFT-02-N002": "36564525444dabe81379db830e6d7e769edd14f3d514f97e92e13279443278a2",
  "SFT-02-N003": "1666cb1058d5f11714ef5d47d8011a4b06d835fef8c451e324045877b168d1cf",
  "SFT-02-N004": "32671898615a46ddd115d3daf41b14e1cb65f846b3b97edb5828dc01f85dc2a9",
  "SFT-02-N005": "be9610b91bacae5d1440ac2aa0509f737a790ca51207105aee9c1768827d6044",
  "SFT-02-N006": "a26bbb3c41e03687e8c172d6ad4eed47ed758f1addfcdcfd7ed03fc87fadc95a",
  "SFT-02-N007": "86e99880e6c28a90253b3c5b0a9ac03e133c310aa757b34ae64318b25ce2a29b",
  "SFT-02-N008": "fc31deecffda7f86acf0030ef0733c0651fd216036151a99f850bfb0f3147990",
  "SFT-02-N009": "2b2c61a442f9fe099be7f90066ea64362d3a184f2c772e1a53e9a8e8248b9ecc",
  "SFT-02-N010": "6403658d8f3dbc76e2f5e08ac2e31c6641d70ce52ae7fc267b67e73e1839f756",
  "SFT-02-N011": "93f1d75cdd4aeca9f4127c8e22c7ce364e1da4b360203e40629781bec75cec14",
  "SFT-02-N012": "93f1258a212bd5b8d2a2a64187c3167f8d1b347ee73314b0059884f399a734ad",
  "SFT-02-N013": "3fa7535e4d082994f62f834fb45753ffc91cf069d78e6dd32ff8f8e8b6e0870c",
  "SFT-02-N014": "b5cce391598a7a9a4db963fd6ed9af7812267cadb04349f25339a3518dc0b955",
  "SFT-02-N015": "61a588d07dec109f11385535cf274e8eb7e29d253ad897f90aee44b03f3c9194",
  "SFT-02-N016": "abe4e34a609de2b070d237786431917ab589468553e7887ab33a86f010c4261b",
  "SFT-02-N017": "053106345e78bdb16dd4fa366a48403e0296a91bbd989f830b141f85481ce2da",
  "SFT-02-N018": "025435cdd77821b0ad1a35203e34db6469c028ae4c6ac35145f6ad076f99b880",
  "SFT-02-N019": "451c20d95de2710725c3b684ad44c23bc4563555eb3648eeae86216ace92816a",
  "SFT-02-N020": "0e6f8b4cea0c541f5b51d33f0b46c301e9cd33d4636ea900d2b48942a90c22c8",
};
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
    assert.equal(
      sha("FILE:CandidateScene.svelte\n" + raw + "\n"),
      pinned[id],
      "Changed candidate " + id + " needs a new review",
    );
    writeFileSync(join(folder, "CandidateScene.svelte"), raw);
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
 const {default:Component}=await sources['./'+name+'/CandidateScene.svelte']();
 let component;
 window.mountScene=async()=>{
   component=mount(Component,{target:document.querySelector('#app')});
   await tick();
 };
 // Importing this module just to count triggers can itself start a permanent frame loop.
 const { default: gsap } = await import("gsap");
 window.plugin=()=>gsap.core.globals().ScrollTrigger;
 window.triggerCount=()=>window.plugin()?.getAll().length ?? 0;
 window.teardown=()=>{
   const live=component;
   component=null;
   if (live) return unmount(live);
 };
 window.startHost=async()=>{
   const {ScrollTrigger}=await import("gsap/ScrollTrigger");
   gsap.registerPlugin(ScrollTrigger);
   const hostTrigger=ScrollTrigger.create({start:0,end:100});
   const tween=gsap.to({x:0},{x:100,duration:30});
   window.hostStatus=()=>({
     enabled:hostTrigger.enabled && ScrollTrigger.getAll().includes(hostTrigger),
     time:tween.time(),
   });
 };
 await window.mountScene();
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
    pluginLoaded: !!window.plugin(),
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
// After the isolated reduced-motion run, mount again alongside an existing
// ScrollTrigger and tween. Both must survive preference changes and teardown.
async function sharedPage(page, ogl) {
  await page.evaluate(async () => {
    await window.startHost();
    await window.mountScene();
  });
  const initial = await page.evaluate(() => window.hostStatus());
  const transitions = [];
  for (const reducedMotion of ["no-preference", "reduce", "no-preference"]) {
    await page.emulateMedia({ reducedMotion });
    await page.waitForFunction((reduced) => {
      const m = window.measure();
      return reduced
        ? !m.lenis && m.triggers === 1 && !m.activeContexts
        : m.lenis && m.triggers > 1;
    }, reducedMotion === "reduce");
    const pose = await page.evaluate(() => {
      const { lenis, triggers, activeContexts, errors } = window.measure();
      return { lenis, triggers, activeContexts, errors };
    });
    transitions.push(pose);
  }
  await page.evaluate(() => window.teardown());
  const closed = await page.evaluate(() => window.hostStatus());
  await page.waitForTimeout(200);
  const end = await page.evaluate(() => ({ ...window.hostStatus(), ...window.measure() }));
  return {
    initial,
    transitions,
    closed,
    end,
    pass:
      transitions.every((m) => !m.errors.length) &&
      transitions[0].activeContexts === Number(ogl) &&
      transitions[2].activeContexts === Number(ogl) &&
      initial.enabled &&
      closed.enabled &&
      end.enabled &&
      end.time > closed.time &&
      end.triggers === 1 &&
      !end.lenis &&
      !end.text &&
      !end.activeContexts,
  };
}

async function run(browser, bundle, { id, ogl }, [width, height, reduced = false], posters) {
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
    await page.goto(origin + "/index.html?scene=" + id);
    await page.waitForFunction(() => window.ready);
    if (!reduced) await page.waitForFunction(() => window.measure().lenis);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(230);
    const before = await page.evaluate(() => window.measure());
    const first = await page.screenshot({ type: "jpeg", quality: 75 });
    if (width === 1440 && !reduced) posters.set(id, first);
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
    if (reduced) result.shared = await sharedPage(page, ogl);
    result.checks = {
      plugin: reduced
        ? !before.pluginLoaded && !after.pluginLoaded && early.pending === 0
        : before.pluginLoaded,
      graphics: before.activeContexts === Number(ogl && !reduced),
      sharedHost: !reduced || result.shared.pass,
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
 <p>Explore 20 scenes with Lenis and GSAP. Each runs directly from its verified bank source. Scroll to play in either direction. Use your browser’s Back button to return.</p>
 <nav aria-label="Cinema tests">${cards}</nav></main></body></html>`;
  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    const body = url.pathname === "/" ? front : bundle.get(url.pathname);
    if (
      body == null ||
      (url.pathname === "/index.html" && !ids.includes(url.searchParams.get("scene")))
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
    sharedPagePass: tests.filter((t) => t.shared?.pass).length,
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
    const posters = new Map();
    const cases = artifacts.flatMap(({ id, ogl }) => sizes.map((size) => ({ id, ogl, size })));
    const tasks = cases.slice();
    async function worker() {
      while (tasks.length) {
        const item = tasks.shift();
        item.observation = await run(browser, bundle, item, item.size, posters);
        const { checks, errors } = item.observation;
        console.log(
          item.id,
          item.size,
          Object.keys(checks || {}).filter((k) => !checks[k]),
          errors,
        );
      }
    }
    await Promise.all(Array.from({ length: 4 }, worker));
    if (posters.size === ids.length) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1125 } });
      const tiles = ids.map(
        (id) =>
          '<img width="360" height="225" src="data:image/jpeg;base64,' +
          posters.get(id).toString("base64") +
          '">',
      );
      await page.setContent(
        "<style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr)}</style>" +
          tiles.join(""),
      );
      await page.screenshot({
        path: resolve("evidence/lens-revalidation.jpg"),
        type: "jpeg",
        quality: 90,
      });
      await page.close();
    }
    const scenes = artifacts.map((artifact) => {
      const { id } = artifact;
      assert.deepEqual(snapshot(id), artifact);
      return {
        ...artifact,
        original: cases.filter((c) => c.id === id).map((c) => c.observation),
      };
    });
    const summary = {
      testedScenes: scenes.length,
      bankVerdictsMatched: scenes.filter(
        (s) => s.currentSHA256 === s.verdictSHA256 && s.verdictPass,
      ).length,
      original: summarize(cases),
    };
    const report = {
      summary,
      versions,
      browser: browser.version(),
      date: new Date().toISOString(),
      scope:
        "Vite+ production build of the 20 hash-pinned bank sources, each checked against its canonical verdict. No in-memory scene edits.",
      method:
        "Chrome in four concurrent workers on emulated viewports. Each page is fresh. The probes measure Lenis class, ScrollTrigger count, wheel forward/reverse travel, JPEG delta at 128x96, horizontal overflow, cumulative layout shifts without recent input through reversal, browser errors, active WebGL contexts and pending animation frame callbacks after unmount. If callbacks remain at 230ms, check again 2600ms later. On reduced-motion pages a second mount tests preference changes and teardown alongside an existing ScrollTrigger and GSAP tween. The trace measures 900ms of animation frame intervals under concurrent load. It does not measure hardware FPS or physical devices.",
      scenes,
    };
    writeFileSync(resultPath, JSON.stringify(report, null, 2) + "\n");
    console.log(summary);
    if (
      summary.original.allViewportsPass !== ids.length ||
      summary.bankVerdictsMatched !== ids.length
    )
      process.exitCode = 1;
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
