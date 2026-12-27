import { build } from "vite";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const res = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    target: "es2022",
    minify: true,
    lib: { entry: "src/lib/wildlight/offline.ts", name: "Wildlight", formats: ["iife"] },
  },
});
const js = (Array.isArray(res) ? res[0] : res).output[0].code;
if (!js.includes("canvas") || js.includes("</script>")) throw Error("Invalid offline bundle");
fs.mkdirSync("static/wildlight", { recursive: true });
const temp = "static/wildlight/player.build.js";
fs.writeFileSync(temp, js, { flag: "wx" });
try {
  execFileSync("pnpm", ["exec", "vp", "fmt", temp]);
  fs.renameSync(temp, "static/wildlight/player.js");
} finally {
  fs.rmSync(temp, { force: true });
}
console.log(js.length);
