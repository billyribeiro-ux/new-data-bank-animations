import { test, expect } from "vite-plus/test";
import { banks } from "./sections";
import { railPosition } from "./rail";
import { glide } from "../../transitions/stage";
test("scroll positions preserve whole chapters and fractional progress", () => {
  expect(railPosition(7, 25)).toBe(7);
  expect(railPosition(14, 25)).toBe(14);
  expect(railPosition(7.125, 25)).toBe(7.125);
  expect(railPosition(-0.5, 25)).toBe(0);
  expect(railPosition(25.2, 25)).toBe(25);
});
test("every adjacent chapter settles on exactly one section in both directions", () => {
  for (const { size } of banks) {
    for (let target = 0; target < size; target++)
      for (const dir of [-1, 1]) {
        if (target + dir < 0 || target + dir >= size) continue;
        let pos = target + dir,
          speed = 0;
        for (let i = 0; i < 240 && pos !== target; i++) {
          const next = glide(
            pos,
            speed,
            target,
            1000 / 60,
            Math.max(0.61, Math.abs(target - pos) * 1.1),
          );
          pos = railPosition(next.position, size - 1);
          speed = next.velocity;
        }
        expect(pos).toBe(target);
        expect(speed).toBe(0);
      }
  }
});
