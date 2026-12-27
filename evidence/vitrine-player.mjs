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
    lib: { entry: "src/lib/vitrine/offline.ts", name: "Vitrine", formats: ["iife"] },
  },
});
const js = (Array.isArray(res) ? res[0] : res).output[0].code;
if (!js.includes("canvas") || js.includes("</script>")) throw Error("Invalid offline bundle");
fs.mkdirSync("static/vitrine", { recursive: true });
const temp = "static/vitrine/player.build.js";
fs.writeFileSync(temp, js, { flag: "wx" });
try {
  execFileSync("pnpm", ["exec", "vp", "fmt", temp]);
  fs.renameSync(temp, "static/vitrine/player.js");
} finally {
  fs.rmSync(temp, { force: true });
}
console.log(js.length);
