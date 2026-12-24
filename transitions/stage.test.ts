import { expect, test } from "vite-plus/test";
import { editions } from "../src/lib/catalog";
import { compose, glide } from "./stage";

for (const hz of [30, 60, 120]) {
  test("smooth single chapter at " + hz + "Hz", () => {
    let frame = { position: 0, velocity: 0 };
    let span = 0;
    for (let i = 0; i < 3 * hz; i++) {
      const prev = frame.position;
      frame = glide(prev, frame.velocity, 1, 1000 / hz);
      expect(frame.position - prev).toBeGreaterThanOrEqual(0);
      expect(frame.position - prev).toBeLessThan(0.65 / hz);
      if (frame.position >= 0.1 && frame.position <= 0.9) span += 1 / hz;
    }
    expect(span).toBeGreaterThan(1.2);
    expect(span).toBeLessThan(1.5);
    expect(frame).toEqual({ position: 1, velocity: 0 });
  });
}
test("a mid-flight reversal brakes and settles without crossing the boundary", () => {
  let frame = { position: 0.45, velocity: 0.64 };
  for (let i = 0; i < 150; i++) {
    frame = glide(frame.position, frame.velocity, 0, 1000 / 60);
    expect(frame.position).toBeGreaterThanOrEqual(0);
    expect(frame.position).toBeLessThan(0.48);
  }
  expect(frame).toEqual({ position: 0, velocity: 0 });
});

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
