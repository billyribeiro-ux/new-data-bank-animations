// Optional loopback viewer for the review. Only serve this packet and its two fonts.
import { createServer } from "node:http";
import { createReadStream, readdirSync, statSync } from "node:fs";
import { resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../", import.meta.url));
const docs = "docs/motion/backstretch";
const evidence = "evidence/new-motion/backstretch-review";
const entry = "/" + docs + "/index.html";
const types = {
  ".html": "text/html; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".json": "application/json",
  ".csv": "text/csv",
  ".gz": "application/gzip",
};
const files = new Map();
for (const dir of [docs, evidence]) {
  for (const file of readdirSync(resolve(root, dir), { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !Object.hasOwn(types, extname(file.name))) continue;
    const path = resolve(file.parentPath, file.name);
    files.set("/" + path.slice(root.length), path);
  }
}
for (const font of [
  "barlow-condensed/files/barlow-condensed-latin-900-normal.woff2",
  "manrope/files/manrope-latin-500-normal.woff2",
]) {
  const key = "node_modules/@fontsource/" + font;
  files.set("/" + key, resolve(root, key));
}
const server = createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  if (path === "/") return res.writeHead(302, { location: entry }).end();
  const file = files.get(path);
  if (!file) return res.writeHead(404).end();
  const info = statSync(file, { throwIfNoEntry: false });
  if (!info?.isFile()) return res.writeHead(404).end();
  const { size } = info;
  let start = 0,
    end = size - 1;
  const range = req.headers.range;
  const headers = {
    "Content-Type": types[extname(file)],
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  };
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2]))
      return res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
    if (match[1]) {
      start = Number(match[1]);
      if (match[2]) end = Math.min(Number(match[2]), end);
    } else start = Math.max(0, size - Number(match[2]));
    if (start > end) return res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
    headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
  }
  headers["Content-Length"] = end - start + 1;
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(file, { start, end });
  stream.on("error", () => res.destroy());
  res.once("close", () => stream.destroy());
  stream.pipe(res);
});
server.listen(4525, "127.0.0.1", () => console.log("Backstretch review at http://127.0.0.1:4525/"));
