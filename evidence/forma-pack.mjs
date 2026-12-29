import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { zipSync, unzipSync } from "fflate";
import { model, root } from "./forma-model.mjs";
const { obj } = await import("../src/lib/forma/geometry.ts");
const { featured, works, program, title, url } = model;
const hash = (data) => createHash("sha256").update(data).digest("hex");
const meshes = {},
  files = [],
  stats = [];
let csv = "Edition,Chapter,Title,Solo,Full\n";
for (const s of featured) {
  const text = obj(s, s.work, 0.13, 1);
  const name = works[s.work].name + ".obj";
  const points = [];
  let faces = 0;
  for (const line of text.trim().split("\n")) {
    const [type, ...values] = line.split(" ");
    if (type === "v") {
      assert.equal(values.length, 3);
      assert(values.every((v) => Number.isFinite(Number(v))));
      points.push(values.map(Number));
    }
    if (type === "f") {
      const [a, b, c] = values.map((i) => points[Number(i) - 1]);
      assert(a && b && c);
      const [x, y, z] = b.map((v, i) => v - a[i]),
        [u, v, w] = c.map((v, i) => v - a[i]);
      assert(
        Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) > 0,
        name + " degenerate " + line,
      );
      faces++;
    }
  }
  assert(points.length > 4000 && faces > 10000);
  meshes[name] = Buffer.from(text);
  stats.push({ name, edition: s.id, vertices: points.length, faces, sha256: hash(text) });
  program(s.id).forEach((k, i) => {
    csv +=
      [s.id, i + 1, title(s, k), root + url(s.id, i, true), root + url(s.id, i)]
        .map((x) => '"' + String(x).replaceAll('"', '""') + '"')
        .join(",") + "\n";
  });
}
assert.equal(Object.keys(meshes).length, 45);
mkdirSync("build/offline", { recursive: true });
function save(name, entries) {
  const zipped = zipSync(entries, { mtime: new Date(2000, 0, 1) });
  const unpacked = unzipSync(zipped);
  for (const [key, content] of Object.entries(entries))
    assert.equal(hash(unpacked[key]), hash(content));
  writeFileSync("build/offline/" + name, zipped);
  files.push({ name, bytes: zipped.length, sha256: hash(zipped) });
}
save("forma-meshes.zip", meshes);
save("forma.zip", {
  "forma.html": readFileSync("static/forma.html"),
  "featured.csv": Buffer.from(csv),
  "README.txt": Buffer.from(
    "Open forma.html in Chrome. Use Tour 45 or type an edition number into the index. The CSV contains local server URLs. For offline use append the part beginning with # to the file address.\n",
  ),
});
writeFileSync("evidence/forma-pack.json", JSON.stringify({ files, stats }, null, 2) + "\n");
console.log(files);
