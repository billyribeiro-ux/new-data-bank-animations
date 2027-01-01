import { createServer } from "node:http";
import { createReadStream, statSync, realpathSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
const base = realpathSync("build/offline/lens-dist");
const mime = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".mp4": "video/mp4",
  ".json": "application/json",
  ".html": "text/html; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".zip": "application/zip",
};
createServer((req, res) => {
  try {
    let path = new URL(req.url, "http://localhost").pathname;
    if (path.endsWith("/")) path += "index.html";
    const file = realpathSync(resolve(base, "." + decodeURIComponent(path)));
    if (!file.startsWith(base + sep) || !statSync(file).isFile()) throw Error("Missing");
    const size = statSync(file).size;
    const part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    const start = part ? +part[1] : 0,
      end = part?.[2] ? Math.min(+part[2], size - 1) : size - 1;
    if (start > end) {
      res.writeHead(416, { "Content-Range": "bytes */" + size });
      res.end();
      return;
    }
    res.setHeader("Accept-Ranges", "bytes");
    if (part) res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    res.writeHead(part ? 206 : 200, {
      "Content-Type": mime[extname(file)] || "application/octet-stream",
      "Content-Length": end - start + 1,
    });
    if (req.method === "HEAD") return res.end();
    const input = createReadStream(file, { start, end });
    input.on("error", () => res.destroy());
    res.on("close", () => input.destroy());
    input.pipe(res);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(4520, "127.0.0.1", () => console.log("http://127.0.0.1:4520/lens/"));
