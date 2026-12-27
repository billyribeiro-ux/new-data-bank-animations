import { readFileSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";
import { createHash } from "node:crypto";
import { template } from "./src/lib/wildlight/book";
import { trail, trails, perPath, trackFields, index } from "./src/lib/wildlight/catalog";
import type { Connect } from "vite";

let cache: { path: number; data: Buffer } | undefined;
let files: { path: string; sha256: string }[] | undefined;
export function storedHTML(n: number, section = -1) {
  const pick = trail(n);
  if (!Number.isInteger(section) || section < -1 || section >= 42)
    throw RangeError("Unknown chapter");
  const path = Math.floor((n - 1) / perPath);
  if (cache?.path !== path) {
    files ??= JSON.parse(readFileSync("evidence/wildlight-ledger.json", "utf8")).files;
    const file = files![path],
      bytes = readFileSync(file.path);
    if (createHash("sha256").update(bytes).digest("hex") !== file.sha256)
      throw Error("Changed trail file");
    cache = { path, data: zstdDecompressSync(bytes) };
  }
  const { data } = cache,
    a = Array.from(data.subarray(2, 25));
  for (const [i, col] of trackFields.entries())
    a[col] = data[25 + i * perPath + ((n - 1) % perPath)];
  if (data[0] !== pick.r || data[1] !== pick.d || index(data[1], a) !== pick.id)
    throw Error("Trail record mismatch");
  return template(data[0], data[1], section)
    .join("T" + n)
    .replace('src="player.js"', 'src="/wildlight/player.js"')
    .replace("<main>", '<main data-edition="' + pick.id + '">');
}
export function installTrails({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((req, res, next) => {
    const path = req.url?.split("?")[0] ?? "";
    if (!path.startsWith("/wildlight/trail/")) return next();
    const m = /^\/wildlight\/trail\/([1-9]\d{0,9})\/(?:(\d{1,2})\/)?$/.exec(path);
    if (!m || +m[1] > trails || (m[2] && (m[2][0] === "0" || +m[2] > 42))) {
      res.statusCode = 404;
      res.end("Unknown trail or chapter");
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.statusCode = 405;
      res.end();
      return;
    }
    try {
      const html = storedHTML(+m[1], m[2] ? +m[2] - 1 : -1);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Content-Length", Buffer.byteLength(html));
      res.end(req.method === "HEAD" ? undefined : html);
    } catch (e) {
      next(e);
    }
  });
}
