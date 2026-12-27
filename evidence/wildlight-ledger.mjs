import fs from "node:fs";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import { zstdCompressSync, zstdDecompressSync } from "node:zlib";
import assert from "node:assert/strict";
const hooks = registerHooks({
  resolve: (s, c, f) =>
    f(
      s.startsWith(".") && c.parentURL?.includes("/src/lib/") && !s.endsWith(".ts") ? s + ".ts" : s,
      c,
    ),
});
export const cat = await import("../src/lib/wildlight/catalog.ts");
hooks.deregister();
const { worlds, trackFields, trackSizes, perPath, sample, address, index, trail, link } = cat;
const dir = "evidence/wildlight-ledger";
export const digest = (b) => createHash("sha256").update(b).digest("hex");
export function decodeTrack(data, j) {
  const a = [...data.subarray(2, 25)];
  for (const [col, i] of trackFields.entries()) a[i] = data[25 + col * perPath + j];
  return { r: data[0], d: data[1], id: index(data[1], a) };
}
if (import.meta.main) {
  const files = [];
  let records = 0,
    bytes = 0;
  for (const { r, key, works } of worlds) {
    fs.mkdirSync(dir + "/" + key, { recursive: true });
    for (const [d, w] of works.entries()) {
      const base = address(sample(r, d));
      const raw = Buffer.alloc(25 + perPath * 5);
      raw.set([r, d, ...base]);
      let stride = 1;
      for (let k = 4; k >= 0; k--) {
        const column = raw.subarray(25 + k * perPath, 25 + (k + 1) * perPath);
        for (let j = 0; j < trackSizes[k]; j++) column.fill(j, j * stride, (j + 1) * stride);
        stride *= trackSizes[k];
        if (stride < perPath) column.fill(column.subarray(0, stride), stride);
      }
      assert.equal(stride, perPath);
      const path = dir + "/" + key + "/" + w.slug + ".bin.zst";
      if (!process.argv.includes("--verify")) fs.writeFileSync(path, zstdCompressSync(raw));
      const bytesOnDisk = fs.readFileSync(path),
        data = zstdDecompressSync(bytesOnDisk);
      assert(raw.equals(data));
      const c = Array.from({ length: 5 }, (_, i) =>
        data.subarray(25 + i * perPath, 25 + (i + 1) * perPath),
      );
      for (let j = 0; j < perPath; j++) {
        const rank = (((c[0][j] * 20 + c[1][j]) * 16 + c[2][j]) * 16 + c[3][j]) * 18 + c[4][j];
        if (
          rank !== j ||
          c[0][j] >= 20 ||
          c[1][j] >= 20 ||
          c[2][j] >= 16 ||
          c[3][j] >= 16 ||
          c[4][j] >= 18
        )
          throw Error(path + " row " + j);
      }
      for (const j of [0, 17, 18, 287, 288, 4607, 4608, 92159, 92160, perPath - 1]) {
        const t = decodeTrack(data, j);
        assert.deepEqual(t, trail(records + 1 + j));
        assert(link(r, t.id, 41).endsWith("&section=42"));
      }
      files.push({
        path,
        first: records + 1,
        last: records + perPath,
        bytes: bytesOnDisk.length,
        sha256: digest(bytesOnDisk),
      });
      records += perPath;
      bytes += bytesOnDisk.length;
    }
    console.log(key, records, bytes);
  }
  const report = {
    method:
      "Each file contains collection and path bytes, 23 default controls and five columns of 1,843,200 one-byte terrain settings. Read every saved row back, check its five bounds and reconstruct its ordinal. Check ten rows per file against the site catalog. Chapter positions are calculated. Rows are presets and share the player.",
    trackFields,
    trackSizes,
    records,
    bytes,
    sections: records * 42,
    files,
  };
  assert.equal(records, cat.trails);
  fs.writeFileSync(dir + ".json", JSON.stringify(report, null, 2) + "\n");
}
