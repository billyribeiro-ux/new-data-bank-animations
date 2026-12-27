import { registerHooks } from "node:module";
import fs from "node:fs";
import { createHash } from "node:crypto";
const hooks = registerHooks({
  resolve: (s, c, f) =>
    f(s.startsWith(".") && c.parentURL?.endsWith(".ts") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
export const { sites, bySlug, subjects, formats, address, image, group, pad } =
  await import("../src/lib/dispatch/catalog.ts");
export const { editions, address: legacy } = await import("../src/lib/catalog.ts");
export const { sum, fresh, summary, writePlan } = await import("../src/lib/dispatch/plan.ts");
hooks.deregister();
export const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const save = (name, value) =>
  fs.writeFileSync("evidence/dispatch-" + name + ".json", JSON.stringify(value, null, 2) + "\n");
export const root = "http://127.0.0.1:4480";
export const featured = [0, 61, 122, 183, 244, 305];
export const images = [
  ...new Set(sites.flatMap((s) => Array.from({ length: 8 }, (_, k) => image(s, k)))),
];
