import { expect, test } from "vite-plus/test";
import { editions } from "../src/lib/catalog";
import { compose } from "./stage";

for (const { cut } of editions) {
  test(cut + " leaves one active section at every chapter boundary", () => {
    expect(compose(cut, 0, false)).toBe("visibility:visible");
    for (const offset of [-2, -1, 1, 2])
      expect(compose(cut, offset, false)).toBe("visibility:hidden");
    for (const offset of [-0.9, -0.5, -0.1, 0.1, 0.5, 0.9]) {
      const style = compose(cut, offset, false);
      expect(style).toMatch(/transform:|clip-path:/);
      expect(style).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  test(cut + " follows the active chapter at reduced motion, including a 50% scrub", () => {
    for (const position of [0, 0.01, 0.499, 0.5, 0.501, 0.99, 1]) {
      const styles = [0, 1].map((i) => compose(cut, i - position, true));
      expect(styles[Math.round(position)]).toBe("visibility:visible");
      expect(styles[1 - Math.round(position)]).toBe("visibility:hidden");
    }
  });
}
