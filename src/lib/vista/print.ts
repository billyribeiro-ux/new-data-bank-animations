import type { Site, Plan } from "./catalog";
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const r = (n: number) => Math.round(n * 10) / 10;
const xy = (x: number, y: number) => r(x) + "," + r(y);
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
function draw(s: Site, values: number[], ink: string, spot: string, bg: string) {
  const [a, b, c] = values,
    h = (s.seed % 628) / 100;
  const line = (d: string, w = 2, color = ink, fill = "none") =>
    '<path d="' + d + '" stroke="' + color + '" stroke-width="' + w + '" fill="' + fill + '"/>';
  const dot = (x: number, y: number, size: number, fill = spot) =>
    '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + size + '" fill="' + fill + '"/>';
  const turn = (deg: number, el: string) => '<g transform="rotate(' + r(deg) + ')">' + el + "</g>";
  const curve = (n: number, fn: (t: number) => string) =>
    "M" + Array.from({ length: n + 1 }, (_, i) => fn(i / n)).join("L");
  const square = (x: number, y: number, w: number, d: number) =>
    "M" + xy(x, y) + "h" + r(w) + "v" + r(d) + "h" + r(-w) + "Z";
  function contour(i: number, n: number, noise: number, drift: number) {
    const t = (i + 1) / n;
    return line(
      curve(144, (u) => {
        const z = u * tau,
          rad =
            t *
            (167 +
              noise *
                (0.48 * cos(5 * z + h) + 0.23 * sin(9 * z + t * 3) + 0.27 * cos(3 * z + t * 2)));
        return xy(rad * cos(z) + drift * (1 - t), rad * sin(z) * 0.9 - drift * (1 - t) * 0.65);
      }) + "Z",
      i % 5 ? 1.6 : 4,
      i % 5 ? ink : spot,
    );
  }
  switch (s.m) {
    case 0: {
      const trail = (t: number) =>
        [1.32 * b * sin(t * PI * a + h) * (0.82 + 0.16 * cos(7 * t)), 155 - 310 * t] as const;
      return (
        '<g opacity=".3">' +
        repeat(13, (i) => contour(i, 13, 39, 51)) +
        "</g>" +
        line(
          curve(200, (t) => xy(...trail(t))),
          11,
          bg,
        ) +
        line(
          curve(200, (t) => xy(...trail(t))),
          5,
        ) +
        repeat(c, (i) => {
          const p = trail(i / (c - 1));
          return dot(...p, 11, ink) + dot(...p, 7);
        })
      );
    }
    case 1:
      return repeat(a, (i) => {
        const x = (i * 300) / a - 150 - b / 2;
        return line(
          "M" + xy(x, 148) + "l" + xy(b, -296) + "h" + r((3 * c) / a) + "l" + xy(-b, 296) + "Z",
          0,
          ink,
          i === Math.floor(a / 2) ? spot : ink,
        );
      });
    case 2:
      return (
        line(square(-163, -1.6 * b, 326, 3.2 * b), 6) +
        repeat(a + 1, (i) => {
          const x = -163 + (326 * i) / a;
          return (
            line("M" + xy(x, -173) + "V173", 1) +
            line(square(x - 4, -1.6 * b - 4, 8, 8) + square(x - 4, 1.6 * b - 4, 8, 8), 1, ink, ink)
          );
        }) +
        line(square(-c, -b * 0.75, c * 2, b * 1.5), 3, ink, bg) +
        line("M-160 0H-" + c + "M" + c + " 0H160", 6, spot) +
        dot(0, 0, Math.min(b / 2, c * 0.7))
      );
    case 3:
      return (
        line(
          curve(a * 72, (t) => {
            const q = t * tau * a + (c * PI) / 180,
              d = 22 + 138 * t + b * cos(q * 4 + h + t * 5) * t;
            return xy(d * cos(q), d * sin(q));
          }),
          2.6,
        ) +
        dot(0, 0, 16) +
        dot(0, 0, 4, bg)
      );
    case 4:
      return repeat(a, (i) => {
        const x = -130 + (260 * i) / a;
        return line(
          "M" +
            xy(x, -151) +
            "c" +
            xy(b, 84) +
            " " +
            xy(-b, 206) +
            " " +
            xy(0, 302) +
            "h" +
            r((2.6 * c) / a) +
            "C" +
            xy(x - b, -30) +
            " " +
            xy(x + b, -80) +
            " " +
            xy(x, -151),
          1,
          ink,
          i % 4 ? ink : spot,
        );
      });
    case 5:
      return (
        repeat(a, (i) => {
          const d = 44 + (132 * (i + 1)) / a,
            z = i * 2.4 + h;
          return turn(
            i * b,
            '<ellipse rx="' +
              r(d) +
              '" ry="' +
              r(d * (1 - c / 100)) +
              '" stroke="' +
              ink +
              '" fill="none" stroke-width="1.4"/>' +
              dot(d * cos(z), d * (1 - c / 100) * sin(z), 7),
          );
        }) + dot(0, 0, 16, ink)
      );
    case 6:
      return (
        repeat(a, (i) =>
          turn(
            (i * 360) / a + h * 40,
            line(
              "M0 0Q" + xy(-c, -b) + " 0 " + r(-1.85 * b) + "Q" + xy(c, -b) + " 0 0",
              1.5,
              bg,
              i % 3 ? ink : spot,
            ),
          ),
        ) +
        dot(0, 0, 19, bg) +
        dot(0, 0, 12)
      );
    case 7:
      return repeat(a, (i) => {
        const w = a > 4 ? 110 : 152,
          z = Math.ceil(Math.sqrt(a)),
          x = w * ((i % z) - z / 2),
          y = w * (Math.floor(i / z) - Math.ceil(a / z) / 2) * 0.8;
        return (
          line(square(x, y, w - 5, w * 0.8 - 5), 1, ink, ink) +
          line("M" + xy(x, y + w * 0.007 * b) + "h" + (w - 5), 1.6, bg) +
          dot(x + w * (0.5 + (c / 250) * sin(h + (i * 4) / a)), y + w * 0.32, 10)
        );
      });
    case 8:
      return repeat(
        a,
        (i) =>
          '<text x="0" y="' +
          r(((i + 1) * 318) / a - 165) +
          '" font-size="' +
          r(360 / a) +
          '" font-family="sans-serif" font-weight="900" text-anchor="middle" fill="' +
          (i % 3 ? ink : spot) +
          '" transform="skewX(-' +
          b +
          ") scale(" +
          r((c * a) / 110) +
          ' 1)">' +
          s.topic.name[0] +
          "</text>",
      );
    case 9:
      return repeat(a, (i) =>
        line(
          curve(118, (t) =>
            xy(
              t * 340 - 170,
              (210 * i) / (a - 1) -
                105 +
                b * 0.85 * sin((t * 400) / c + h + i * 0.32) * sin(t * PI),
            ),
          ),
          i % 4 ? 2 : 5,
          i % 4 ? ink : spot,
        ),
      );
    case 10: {
      const profile = (t: number) => a * (1 - t) + c * t + b * sin(PI * t * t) * 0.99;
      return repeat(43, (i) => {
        const t = i / 42;
        return (
          '<ellipse fill="none" stroke="' +
          (i % 6 ? ink : spot) +
          '" stroke-width="2" cy="' +
          r(140 - 280 * t) +
          '" rx="' +
          r(profile(t)) +
          '" ry="' +
          r(profile(t) * 0.2) +
          '"/>'
        );
      });
    }
    case 11:
      return (
        repeat(a, (i) =>
          turn((i * 360) / a, line("M0 -174V" + (-174 - b * (i % 3 ? 0.55 : 1)), i % 3 ? 2 : 5)),
        ) +
        turn(c * 0.5, line("M0 16V-79", 11)) +
        turn(c * 6, line("M0 22V-121", 6, spot)) +
        dot(0, 0, 10)
      );
    case 12:
      return repeat(a, (i) => {
        const x = -149 + (298 * i) / (a - 1),
          z = x * (1 - b / 50);
        return (
          '<g opacity=".62">' +
          line(
            "M" + xy(x, -155) + "L" + xy(z - c / 2, 148) + "h" + c + "Z",
            0,
            ink,
            i % 2 ? ink : spot,
          ) +
          "</g>" +
          dot(x, -155, 7, ink)
        );
      });
    default:
      return repeat(a, (i) => contour(i, a, b, c));
  }
}
// SVG content uses only field initials, fixed colours and validated numbers.
export function print(s: Site, p: Plan) {
  const { paper, ink, accent } = s.theme;
  const [bg, fg, spot] = [
    [paper, ink, accent],
    [ink, paper, accent],
    [accent, ink, paper],
  ][p.tone];
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
    s.name +
    '" viewBox="-200 -200 400 400" width="1600" height="1600"><title>' +
    s.name +
    " — " +
    s.studio.product +
    '</title><rect x="-200" y="-200" width="400" height="400" fill="' +
    bg +
    '"/><g transform="rotate(' +
    p.rotation +
    ')">' +
    draw(s, p.values, fg, spot, bg) +
    "</g></svg>"
  );
}
