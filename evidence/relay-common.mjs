import { registerHooks } from "node:module";
import fs from "node:fs";
import { createHash } from "node:crypto";
const hooks = registerHooks({
  resolve: (name, context, next) =>
    next(
      context.parentURL?.endsWith(".ts") && name.startsWith(".") && !name.endsWith(".ts")
        ? name + ".ts"
        : name,
      context,
    ),
});
export const { banks, source, sectionFor } = await import("../src/lib/sections.ts");
export const { takes, camera, gate } = await import("../src/lib/relay/score.ts");
export const { volumes, paper, print, two } = await import("../src/lib/relay/volume.ts");
hooks.deregister();
export const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const read = (n) => JSON.parse(fs.readFileSync("evidence/" + n + ".json", "utf8"));
export const save = (n, data) =>
  fs.writeFileSync("evidence/" + n + ".json", JSON.stringify(data, null, 2) + "\n");
export function link(bank, id, section = 0) {
  return (
    "/relay/?bank=" + bank + "&edition=" + id + (section ? "&section=" + section : "") + "&take="
  );
}
