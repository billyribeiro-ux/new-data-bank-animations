import type { Site } from "./catalog";
// Target the marks inside their original coordinate systems to preserve group turns.
const moves = [
  ["circle", "50%{transform:scale(.48);opacity:.38}"],
  ["path", "0%,100%{transform:scaleY(.75)}42%{transform:scaleY(1.16)}"],
  ["path", "0%,100%{transform:scaleX(1)}50%{transform:scaleX(.55);opacity:.6}"],
  ["path", "to{transform:rotate(360deg)}"],
  ["path", "50%{transform:skewX(-6deg) translateX(-4px)}"],
  ["circle", "50%{transform:translate(9px,-12px) scale(.7)}"],
  ["path", "50%{transform:translateY(-6px) scale(1.1,.81)}"],
  ["circle", "50%{transform:translate(4px,-7px);opacity:.36}"],
  ["text", "50%{letter-spacing:4px;opacity:.18;translate:0 -5px}"],
  ["path", "25%{transform:translateY(11px)}75%{transform:translateY(-11px)}"],
  ["ellipse", "50%{transform:scaleX(.78)}"],
  ["path", "50%{transform:scaleY(.42);opacity:.45}"],
  ["path", "0%,100%{transform:skewX(-5deg)}50%{transform:skewX(5deg);opacity:.35}"],
  ["path", "50%{transform:scale(.87) rotate(4deg)}"],
];
export function kinetic(s: Site, svg: string) {
  const [kind, frames] = moves[s.m],
    name = "pulse" + s.id;
  let i = 0;
  const marks = svg.replace(
    new RegExp("<" + kind + " ", "g"),
    (tag) =>
      tag +
      'class="' +
      name +
      '" style="animation-delay:-' +
      ((i++ * (9 + s.d)) % 560) / 100 +
      's" ',
  );
  const css =
    "<style>@media (prefers-reduced-motion:no-preference){." +
    name +
    "{transform-box:fill-box;transform-origin:center;animation:" +
    name +
    " " +
    (4 + (s.d % 5)) +
    "s " +
    (s.m === 3 ? "linear" : "ease-in-out") +
    " infinite}@keyframes " +
    name +
    "{" +
    frames +
    "}}</style>";
  return marks.replace("</title>", "</title>" + css);
}
