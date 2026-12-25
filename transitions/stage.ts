import { collectionCut } from "./collectionCuts";
import { additionalCut } from "./collection";
import type { Cut } from "#lib/catalog.ts";
export const clamp = (p: number) => Math.max(0, Math.min(1, p));
const smooth = (x: number) => x * x * (3 - 2 * x);

// All rates are in chapters per second. Ease velocity toward a bounded
// cruise speed and start braking as the destination approaches.
export const cruise = 0.64;
export function glide(
  position: number,
  velocity: number,
  target: number,
  elapsedMs: number,
  limit = cruise,
) {
  const dt = Math.min(48, Math.max(0, elapsedMs)) / 1000;
  const gap = target - position;
  const desired = Math.sign(gap) * Math.min(limit, Math.abs(gap) / 0.255);
  const next = velocity + (desired - velocity) * -Math.expm1(-dt / 0.083);
  const step = (velocity + next) * 0.5 * dt;
  if (Math.abs(gap) < 0.0005 || (step * gap > 0 && Math.abs(step) >= Math.abs(gap))) {
    return { position: target, velocity: 0 };
  }
  return { position: position + step, velocity: next };
}

// Progress is continuous in both directions. Each incoming section covers the previous one.
export function compose(cut: Cut, offset: number, reduced: boolean) {
  const near = Math.abs(offset);
  if (reduced || near >= 1 || near < 0.0001)
    return offset > -0.5 && offset <= 0.5 ? "visibility:visible" : "visibility:hidden";
  const entering = offset > 0;
  const t = smooth(clamp(entering ? 1 - offset : -offset));
  const left = 1 - t;
  const travel = entering ? left : -t;
  const reveal = (shape: string) => "clip-path:" + shape;
  const move = (value: string) => "transform:" + value;
  switch (cut) {
    case "Aperture":
      return entering
        ? reveal("circle(" + 78 * t + "vmax at " + (72 - 22 * t) + "% 46%)")
        : "transform-origin:72% 46%;" + move("scale(" + (1 + t * 1.25) + ")");
    case "Overtake":
      return entering
        ? reveal(
            "polygon(" + (100 - 135 * t) + "% 0, 100% 0,100% 100%," + (135 - 135 * t) + "% 100%)",
          ) +
            ";" +
            move("translateX(" + left * 12 + "%)")
        : move(
            "translateX(" + -32 * t + "%) skewX(" + -7 * t + "deg) scale(" + (1 + 0.7 * t) + ")",
          );
    case "Dive":
      return entering
        ? reveal("ellipse(" + 125 * t + "% " + 112 * t + "% at 50% 100%)") +
            ";" +
            move("translateY(" + left * 14 + "%)")
        : move("translateY(" + -t * 24 + "%) scale(" + (1 + 0.65 * t) + ")");
    case "Traverse":
      return entering
        ? reveal("polygon(0 " + 122 * left + "%,100% " + (122 * left - 22) + "%,100% 100%,0 100%)")
        : move("scale(" + (1 + 0.28 * t) + ") translateY(" + -9 * t + "%)");
    case "Press":
      return move("translate3d(" + travel * 100 + "%,0,0)");
    case "Leaves":
      return entering
        ? "transform-origin:left center;" +
            move("perspective(160vw) rotateY(" + -90 * left + "deg)")
        : move("translateX(" + -32 * t + "%) scale(" + (1 + 0.15 * t) + ")");
    case "Orbit":
      return (
        move(
          "translateY(" +
            travel * 56 +
            "%) rotate(" +
            travel * 18 +
            "deg) scale(" +
            (1 - 0.4 * Math.abs(travel)) +
            ")",
        ) +
        ";opacity:" +
        (entering ? t : left)
      );
    case "Stack":
      return entering
        ? move("translateY(" + left * 100 + "%)") +
            ";border-radius:" +
            left * 64 +
            "px " +
            left * 64 +
            "px 0 0"
        : move("scale(" + (1 - 0.16 * t) + ")") + ";filter:brightness(" + (1 - 0.3 * t) + ")";
    default:
      return (
        collectionCut(cut, entering, t) ??
        additionalCut(cut as Parameters<typeof additionalCut>[0], entering, t)
      );
  }
}
