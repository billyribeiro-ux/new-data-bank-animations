import { writeFileSync } from "node:fs";
import { format } from "vite-plus/fmt";

export async function writeLensReport(path, report) {
  const { code, errors } = await format(path, JSON.stringify(report, null, 2));
  if (errors.length) throw new Error(`Cannot format ${path}: ${JSON.stringify(errors)}`);
  writeFileSync(path, code);
}
