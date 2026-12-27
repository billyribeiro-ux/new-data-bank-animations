import { registerHooks } from "node:module";
registerHooks({
  resolve: (s, c, next) =>
    next(
      s.startsWith(".") && c.parentURL?.endsWith(".ts") && !s.endsWith(".ts") ? s + ".ts" : s,
      c,
    ),
});
export const model = await import("../src/lib/vista/catalog.ts");
export const { print } = await import("../src/lib/vista/print.ts");
