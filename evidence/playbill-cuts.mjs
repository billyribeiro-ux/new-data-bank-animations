import { chromium } from "playwright-core";
import { registerHooks } from "node:module";
import fs from "node:fs";
import assert from "node:assert/strict";
const hooks = registerHooks({
  resolve(key, context, next) {
    return next(key.startsWith(".") && !key.endsWith(".ts") ? key + ".ts" : key, context);
  },
});
const wild = process.argv.includes("--wildlight"),
  gem = wild || process.argv.includes("--vitrine"),
  race = gem || process.argv.includes("--overdrive"),
  town = race || process.argv.includes("--cutaway"),
  night = process.argv.includes("--nocturne"),
  bank = wild
    ? "wildlight"
    : gem
      ? "vitrine"
      : race
        ? "overdrive"
        : town
          ? "cutaway"
          : night
            ? "nocturne"
            : "playbill",
  examples = 120,
  stride =
    55296n *
    108n *
    108n *
    120n *
    120n *
    (wild ? 24883200000n : gem ? 207360000n : race ? 1728000n : town ? 14400n : night ? 120n : 1n);
const { travel, typeMove, gates, cuts, encode, decode } = await import(
  "../src/lib/" + bank + "/motion.ts"
);
hooks.deregister();
// The mask, exit transform, entrance transform and glyph run each depend on
// just one control plus the common timing control. Build each trace once.
const dictionary = new Map();
function fields(id, p) {
  const a = travel(id, p, false),
    b = travel(id, p, true);
  return [
    b.mask,
    a.art,
    b.art,
    [a, b].map((t) => Array.from({ length: 6 }, (_, j) => typeMove(t, j, 6)).join("/")).join("/"),
  ];
}
function trace(id) {
  const a = fields(id, 0.306),
    b = fields(id, 0.704);
  return a.map((s, k) => {
    const key = s + "/" + b[k];
    if (!dictionary.has(key)) dictionary.set(key, dictionary.size);
    return dictionary.get(key);
  });
}
const table = gates[4].map((_, timing) =>
  gates.slice(0, 4).map((axis, k) =>
    axis.map((_, j) => {
      const v = [0, 0, 0, 0, timing, ...gates.slice(5).map(() => 0)];
      v[k] = j;
      return trace(encode(v, gates))[k];
    }),
  ),
);
const signatures = new Set();
let direct = 0;
for (let i = 0n; i < cuts; i += stride) {
  const v = decode(i, gates),
    a = table[v[4]];
  const fields = [a[0][v[0]], a[1][v[1]], a[2][v[2]], a[3][v[3]]];
  if (i % 1777n === 0n || i === cuts - stride) {
    assert.deepEqual(trace(i), fields);
    direct++;
  }
  signatures.add(fields.reduce((n, x) => n * dictionary.size + x, 0));
}
assert.ok(dictionary.size ** 4 < Number.MAX_SAFE_INTEGER);
// Each screen layer reads only its own digit. Compare both sampled phases
// independently, then verify the composition at distributed full IDs.
const screens = [
  "pattern",
  "flare",
  "streak",
  "petals",
  "slats",
  "band",
  "rays",
  "slit",
  "hatch",
  "pulse",
  "prism",
  "ray",
].slice(0, gates.length - 5);
function overlay(id, key) {
  return [0.306, 0.704].map((p) => travel(id, p, true)[key]).join("/");
}
const layers = screens.map((key, j) => {
  const values = gates[j + 5].map((_, n) => {
    const digits = gates.map(() => 0);
    digits[j + 5] = n;
    return overlay(encode(digits, gates), key);
  });
  assert.equal(new Set(values).size, values.length);
  return values;
});
const patternCount = layers.reduce((n, l) => n * BigInt(l.length), 1n);
assert.equal(BigInt(patternCount), stride);
for (let i = 0; i <= 4096; i++) {
  const id = i === 4096 ? cuts - 1n : (cuts * BigInt(i)) / 4096n + BigInt(i * 9631);
  const digits = decode(id, gates);
  const stripped = id - (id % stride);
  assert.deepEqual(trace(id), trace(stripped));
  for (const [j, key] of screens.entries())
    assert.equal(overlay(id, key), layers[j][digits[j + 5]]);
}
assert.equal(BigInt(signatures.size) * BigInt(patternCount), cuts);
console.log(cuts, "distinct combinations", direct, "direct comparisons");
if (process.argv.includes("--numeric")) process.exit(0);
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  const p = await browser.newPage({
    viewport: { width: 1000, height: 664 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:4480/" + bank + "/lab/");
  await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
  await p.evaluate(() => document.fonts.ready);
  const images = new Set();
  const compare = await browser.newPage();
  const pixels = [];
  async function diff(a, b) {
    return compare.evaluate(
      async ([a, b]) => {
        const canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d", { willReadFrequently: true });
        async function read(b) {
          const im = new Image();
          im.src = "data:image/png;base64," + b;
          await im.decode();
          canvas.width = im.width;
          canvas.height = im.height;
          ctx.drawImage(im, 0, 0);
          return ctx.getImageData(0, 0, im.width, im.height).data;
        }
        const x = await read(a),
          y = await read(b);
        let total = 0,
          max = 0,
          changed = 0;
        for (let i = 0; i < x.length; i += 4) {
          const d = Math.max(
            Math.abs(x[i] - y[i]),
            Math.abs(x[i + 1] - y[i + 1]),
            Math.abs(x[i + 2] - y[i + 2]),
          );
          if (d > 0) changed++;
          max = Math.max(d, max);
          total += d;
        }
        return { changed, max, mean: (total * 4) / x.length };
      },
      [a, b],
    );
  }
  async function frame(phase) {
    await p
      .locator("input[type=range]")
      .last()
      .evaluate((el, v) => {
        el.value = String(v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, phase);
    await p.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0)))),
    );
    return {
      css: await p
        .locator(".stageview [style]")
        .evaluateAll((a) => a.map((el) => el.getAttribute("style"))),
      png: (await p.locator(".stageview").screenshot({ type: "png" })).toString("base64"),
    };
  }
  for (let i = 0; i < examples; i++) {
    for (let j = 0; j < gates.length; j++)
      await p
        .locator("select")
        .nth((wild ? 28 : gem ? 26 : race ? 24 : town ? 22 : night ? 20 : 18) + j)
        .selectOption({
          index:
            (i * [1, 7, 11, 7, 1, 1, 9, 5, 5, 7, 7, 11, 13, 17, 19, 23, 29][j] + j) %
            gates[j].length,
        });
    const a = await frame(0.306),
      b = await frame(0.704),
      c = await frame(0.306);
    assert.deepEqual(a.css, c.css);
    assert.ok(
      await p
        .locator(".film > div:last-child")
        .first()
        .evaluate(
          (e) =>
            getComputedStyle(e).backgroundImage !== "none" &&
            (!location.pathname.startsWith("/wildlight/") ||
              getComputedStyle(e).backgroundImage.startsWith("linear-gradient")) &&
            (!location.pathname.startsWith("/vitrine/") ||
              getComputedStyle(e).backgroundImage.startsWith("conic-gradient")) &&
            (!location.pathname.startsWith("/overdrive/") ||
              getComputedStyle(e).backgroundImage.startsWith("radial-gradient")) &&
            (!location.pathname.startsWith("/cutaway/") ||
              getComputedStyle(e).backgroundImage.startsWith("repeating-linear-gradient")) &&
            (!location.pathname.startsWith("/nocturne/") ||
              getComputedStyle(e).backgroundImage.startsWith("linear-gradient")) &&
            (!location.pathname.startsWith("/playbill/") ||
              getComputedStyle(e).backgroundImage.includes("repeating-linear-gradient")) &&
            (!location.pathname.startsWith("/florica/") ||
              getComputedStyle(e).backgroundImage.includes("repeating-conic-gradient")) &&
            (!location.pathname.startsWith("/sidera/") ||
              getComputedStyle(e).backgroundImage.includes("linear-gradient")) &&
            (!location.pathname.startsWith("/hadal/") ||
              getComputedStyle(e).backgroundImage.includes("radial-gradient")),
        ),
    );
    const forward = await diff(a.png, b.png),
      back = await diff(a.png, c.png);
    if (back.changed) console.log("cut", i, forward, back);
    assert.ok(forward.mean > 1, "stationary " + i);
    assert.ok(back.mean < forward.mean * 0.01, "Return error exceeds 1% of forward change at " + i);
    pixels.push({ forward, back });
    images.add(a.png + b.png);
  }
  assert.equal(images.size, examples);
  assert.deepEqual(errors, []);
  const report = {
    method:
      "Compare two-phase signatures of the mask, two art transforms and twelve glyph transforms. Cache by each control and the shared timing axis. Enumerate every combination of the five shared axes and verify each screen digit independently and compare 4097 composite settings, cross-check direct calculations on a stride of 1777 plus the last ID. Chrome lab screenshots at the two phases and a reverse pass for " +
      examples +
      " cuts covering every individual option. Require identical inline styles on return. Compare decoded PNGs by the largest RGB channel difference at each pixel, then average over the frame. Require the return error below one percent of forward change.",
    browser: browser.version(),
    baseSignatures: signatures.size,
    screenPatterns: town ? String(patternCount) : Number(patternCount),
    screenAxes: layers.map((l) => l.length),
    distinctCss: String(BigInt(signatures.size) * BigInt(patternCount)),
    nonIdenticalReturns: pixels.filter((x) => x.back.changed > 0).length,
    maxReturnMean: Math.max(...pixels.map((x) => x.back.mean)),
    maxReturnRatio: Math.max(...pixels.map((x) => x.back.mean / x.forward.mean)),
    direct,
    distinctBrowserPairs: images.size,
    pixels,
    errors,
  };
  console.log(report);
  fs.writeFileSync("evidence/" + bank + "-cuts.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
