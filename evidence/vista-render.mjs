import { Worker, workerData, parentPort, isMainThread } from "node:worker_threads";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { availableParallelism } from "node:os";
import assert from "node:assert/strict";

if (isMainThread) {
  const { build } = await import("vite");
  const { svelte } = await import("@sveltejs/vite-plugin-svelte");
  const outDir = fs.mkdtempSync(".svelte-kit/vista-");
  try {
    await build({
      configFile: false,
      publicDir: false,
      logLevel: "error",
      plugins: [svelte()],
      build: {
        ssr: "src/lib/vista/Scene.svelte",
        outDir,
        rollupOptions: { output: { entryFileNames: "scene.mjs" } },
      },
    });
    const { model } = await import("./vista-model.mjs");
    const workers = Math.min(6, availableParallelism());
    const limit = process.argv.includes("--sample") ? 140 : model.total;
    const hashes = new Set(),
      covers = new Set(),
      roles = {};
    let checked = 0;
    const reports = await Promise.all(
      Array.from(
        { length: workers },
        (_, n) =>
          new Promise((resolve, reject) => {
            const job = new Worker(new URL(import.meta.url), {
              workerData: { scene: pathToFileURL(outDir + "/scene.mjs").href, n, workers, limit },
            });
            job.on("message", (m) => {
              if (m.result) {
                resolve(m.result);
                return;
              }
              for (const [role, list] of Object.entries(m)) {
                roles[role] = (roles[role] ?? 0) + list.length;
                for (const key of list) {
                  hashes.add(key);
                  if (role === "cover") covers.add(key);
                }
                checked += list.length;
              }
            });
            job.once("error", reject);
            job.once("exit", (code) => {
              if (code !== 0) reject(Error("Renderer worker failed " + code));
            });
          }),
      ),
    );
    const counts = Object.fromEntries(Object.entries(roles).sort(([a], [b]) => a.localeCompare(b)));
    const report = {
      method:
        "Compile the real Svelte Scene for server rendering, render every chapter with its initial plan and validate role, body, footer, art paths and numeric values. Hash the scene HTML before navigation. Matching markup counts once, variations can reflect just one image or text change.",
      sites: limit,
      chapters: checked,
      uniqueCoverHtml: covers.size,
      uniqueSceneHtml: hashes.size,
      counts,
      renderSha256: createHash("sha256").update(reports.join("")).digest("hex"),
      workers,
    };
    assert.equal(roles.cover, limit);
    assert.equal(roles.footer, limit);
    console.log(report);
    if (limit === model.total) {
      const audit = JSON.parse(fs.readFileSync("evidence/vista-audit.json", "utf8"));
      assert.equal(checked, audit.added.sections);
      fs.writeFileSync("evidence/vista-render.json", JSON.stringify(report, null, 2) + "\n");
    }
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
} else {
  const { render } = await import("svelte/server");
  const { scene, n, workers, limit } = workerData;
  const { default: Scene } = await import(scene);
  const { model } = await import("./vista-model.mjs");
  const { project, score, fresh } = model;
  const digest = createHash("sha256"),
    art = new Set();
  let group = {},
    size = 0;
  for (let id = n; id < limit; id += workers) {
    const s = project(id),
      p = fresh(s);
    for (const [i, role] of score(s).entries()) {
      const out = render(Scene, { props: { s, p, role, i, go: () => {} } }).body;
      assert(
        out.length > 200 &&
          out.includes('data-role="' + role + '"') &&
          !/undefined|NaN|Infinity/.test(out),
        s.slug + " / " + role,
      );
      if (role === "cover") assert(out.includes(s.topic.name), s.name);
      if (role === "footer") assert(out.includes("<footer"));
      for (const [, path] of out.matchAll(/<img[^>]* src="([^"]+)"/g)) {
        if (!art.has(path)) {
          assert(path.startsWith("../") && fs.existsSync("static/" + path.slice(3)), path);
          art.add(path);
        }
      }
      const h = createHash("sha256").update(out).digest("base64");
      digest.update(h);
      (group[role] ??= []).push(h);
      size++;
    }
    if (size > 5000) {
      parentPort.postMessage(group);
      group = {};
      size = 0;
    }
  }
  parentPort.postMessage(group);
  parentPort.postMessage({ result: digest.digest("hex") });
}
