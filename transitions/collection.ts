import type { Addition } from "../scenes/editions";
export function additionalCut(cut: Addition["cut"], entering: boolean, t: number) {
  const u = 1 - t,
    q = entering ? u : -t;
  const transform = (s: string) => "transform:" + s;
  const scale = (v: number) => transform("scale(" + v + ")");
  const clip = (s: string) => "clip-path:" + s;
  const polygon = (s: string) => clip("polygon(" + s + ")");
  const inset = (a: number, b: number, c = a, d = b) =>
    clip("inset(" + [a, b, c, d].map((p) => p + "%").join(" ") + ")");
  const point = (x: number, y: number) => x + "% " + y + "%";
  const alternate = (n: number, fn: (i: number) => string) =>
    Array.from({ length: n + 1 }, (_, i) => fn(i)).join(",");
  switch (cut) {
    case "Ember":
      return entering
        ? "opacity:" +
            t +
            ";filter:brightness(" +
            (1 + 1.8 * u) +
            ") saturate(" +
            (1 + 2 * u) +
            ");" +
            scale(1 + 0.18 * u)
        : scale(1 - 0.06 * t);
    case "Portico":
      return entering
        ? clip(
            "inset(" +
              65 * u +
              "% " +
              47 * u +
              "% 0 round " +
              55 * u +
              "vmax " +
              55 * u +
              "vmax 0 0)",
          )
        : scale(1 + 0.3 * t);
    case "Torque":
      return entering
        ? transform("translateX(" + 110 * u + "%) skewX(" + 12 * u + "deg)") +
            ";filter:blur(" +
            u * 9 +
            "px)"
        : transform("scale(" + (1 + t * 0.36) + ") translateX(" + -8 * t + "%)");
    case "Swell":
      return entering
        ? polygon(
            alternate(24, (i) =>
              point(
                (i * 100) / 24,
                100 * u + Math.sin(i * 0.36 + 6 * t) * 14 * Math.sin(t * Math.PI),
              ),
            ) + ",100% 100%,0% 100%",
          )
        : scale(1 + t * 0.22);
    case "Kiln":
      return entering
        ? clip("circle(" + 75 * t + "vmax at 50% 50%)") +
            ";" +
            transform("rotate(" + u * 40 + "deg) scale(" + (1 + u * 0.6) + ")")
        : scale(1 + 0.12 * t);
    case "Pleat":
      return entering
        ? polygon(
            "0 0," +
              alternate(14, (i) =>
                point(100 * t + ((i % 2) * 2 - 1) * Math.sin(t * Math.PI) * 9, (i * 100) / 14),
              ) +
              ",0 100%",
          )
        : transform("scaleX(" + (1 + 0.24 * t) + ")");
    case "Steep":
      return entering
        ? clip("ellipse(" + t * 100 + "% " + t * 76 + "% at 32% 50%)") +
            ";filter:blur(" +
            u * 10 +
            "px)"
        : scale(1 + 0.18 * t);
    case "Canopy":
      return entering
        ? polygon(
            "0 0,100% 0," +
              alternate(20, (i) =>
                point(100 - i * 5, 100 * t + Math.sin(3.45 * i) * 16 * Math.sin(t * Math.PI)),
              ),
          )
        : transform("translateY(" + 9 * t + "%) scale(" + (1 + 0.22 * t) + ")");
    case "Eclipse":
      return entering
        ? clip("circle(" + 115 * t + "vmax at 100% 50%)") + ";" + scale(1 + 0.3 * u)
        : scale(1 - t * 0.28) + ";opacity:" + u;
    case "Strata":
      return entering
        ? polygon(
            "0 100%," +
              alternate(30, (i) =>
                point(
                  (i * 100) / 30,
                  100 * u +
                    Math.floor(i / 5) * 4 * Math.sin(Math.PI * t) -
                    12 * Math.sin(Math.PI * t),
                ),
              ) +
              ",100% 100%",
          )
        : scale(1 + t * 0.22);
    case "Stamp":
      return entering
        ? scale(1 + u * 1.35) + ";opacity:" + Math.min(1, 1.4 * t) + ";filter:blur(" + u * 6 + "px)"
        : scale(1 - 0.14 * t);
    case "Bounce":
      return entering
        ? transform(
            "translateY(" + -104 * u + "%) scaleY(" + (1 + Math.sin(t * Math.PI) * 0.2) + ")",
          ) +
            ";border-radius:0 0 " +
            u * 65 +
            "% " +
            u * 65 +
            "%"
        : scale(1 - 0.16 * t);
    case "Prism":
      return entering
        ? polygon(
            [
              point(50, 50 - 101 * t),
              point(50 + 101 * t, 50),
              point(50, 50 + 101 * t),
              point(50 - 101 * t, 50),
            ].join(","),
          )
        : scale(1 + 0.4 * t);
    case "Bloom":
      return entering
        ? polygon(
            alternate(72, (i) => {
              const a = (i * Math.PI) / 36,
                r = t * (79 + 8 * Math.cos(8 * a));
              return point(50 + r * Math.cos(a), 50 + r * Math.sin(a));
            }),
          )
        : scale(1 + t * 0.1);
    case "Weave":
      return entering
        ? inset(0, 50 * u) + ";" + transform("skewY(" + u * 23 + "deg)")
        : scale(1 + 0.16 * t);
    case "Scan":
      return entering
        ? inset(50 * u, 0) + ";filter:contrast(" + (1 + 4 * u) + ")"
        : scale(1 + 0.08 * t);
    case "Meter":
      return entering
        ? polygon(
            "0 100%," +
              alternate(15, (i) =>
                point((100 * i) / 15, 100 * u - 12 * Math.sin(i * 1.81) * Math.sin(Math.PI * t)),
              ) +
              ",100% 100%",
          )
        : scale(1 + 0.15 * t);
    case "Tunnel":
      return entering
        ? clip("inset(" + u * 50 + "% " + 50 * u + "% round " + u * 12 + "vmin)") +
            ";" +
            scale(1 + 0.6 * u)
        : scale(1 + t * 0.8);
    case "Unpack":
      return entering
        ? "transform-origin:center bottom;" +
            transform("perspective(170vh) rotateX(" + u * 90 + "deg)")
        : scale(1 - 0.05 * t);
    case "Lap":
      return entering
        ? clip("circle(" + 116 * t + "vmax at 50% 0%)")
        : transform("rotate(" + t * 8 + "deg) scale(" + (1 + 0.4 * t) + ")");
    case "Shuffle":
      return transform(
        "translateX(" +
          q * 115 +
          "%) rotate(" +
          q * 13 +
          "deg) scale(" +
          (1 - 0.18 * Math.abs(q)) +
          ")",
      );
    case "Baseline":
      return transform("translateY(" + q * 100 + "%)");
    case "Seed":
      return entering
        ? clip(
            "inset(" +
              u * 45 +
              "% " +
              u * 49 +
              "% " +
              u * 45 +
              "% " +
              u * 49 +
              "% round " +
              u * 48 +
              "%)",
          ) +
            ";" +
            transform("rotate(" + u * -28 + "deg)")
        : scale(1 + 0.28 * t);
    case "Binding":
      return entering
        ? "transform-origin:right center;" +
            transform("perspective(165vw) rotateY(" + 90 * u + "deg)")
        : "transform-origin:left center;" +
            transform("perspective(165vw) rotateY(" + -38 * t + "deg)");
  }
}
