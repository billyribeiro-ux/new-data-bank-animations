import { sectors } from "../scenes/collection";
export function collectionCut(cut: string, entering: boolean, t: number) {
  const sector = sectors.findIndex((s) => cut.startsWith(s.name + " · "));
  if (sector < 0) return;
  const style = cut.split(" · ")[1];
  const v = 1 - t,
    s = Math.sin(Math.PI * t);
  if (!entering) {
    const pose = [
      "scale(" + (1 + 0.43 * t) + ")",
      "translateX(" + -19 * t + "%) scale(" + (1 + 0.48 * t) + ")",
      "skewY(" + t * 6 + "deg) scale(" + (1 + 0.28 * t) + ")",
      "rotate(" + -10 * t + "deg) scale(" + (1 + 0.35 * t) + ")",
      "translateY(" + -15 * t + "%) scale(" + (1 + 0.56 * t) + ")",
      "scale(" + (1 - 0.17 * t) + ")",
      "rotate(" + t * 11 + "deg) scale(" + (1 + 0.45 * t) + ")",
      "translateX(" + 18 * t + "%) scale(" + (1 + t * 0.55) + ")",
      "translateY(" + 9 * t + "%) scale(" + (1 + 0.21 * t) + ")",
      "perspective(160vw) rotateY(" + -22 * t + "deg)",
      "scale(" + (1 + t * 0.14) + ") skewX(" + 6 * t + "deg)",
      "translateX(" + -33 * t + "%)",
    ];
    return (
      "transform:" +
      pose[
        [
          "Billboard",
          "Inlay",
          "Split",
          "Monograph",
          "Vista",
          "Masthead",
          "Portal",
          "Ribbon",
          "Gallery",
          "Cover",
          "Folio",
          "Cutout",
        ].indexOf(style)
      ] +
      ";filter:brightness(" +
      (1 - 0.32 * t) +
      ")"
    );
  }
  const masks = [
    "inset(" + v * 48 + "% 0 " + v * 52 + "%)",
    "circle(" + t * 129 + "vmax at 5% 85%)",
    "polygon(0 " + v * 128 + "%,100% " + (v * 128 - 28) + "%,100% 100%,0 100%)",
    "ellipse(" + t * 96 + "% " + t * 94 + "% at 50% 50%)",
    "polygon(" + v * 132 + "% 0,100% 0,100% 100%," + (v * 132 - 32) + "% 100%)",
    "inset(0 " + v * 100 + "% 0 0 round " + s * 16 + "vw)",
    "inset(" + v * 100 + "% 0 0 0 round " + v * 12 + "vw)",
    "circle(" + t * 120 + "vmax at 76% 18%)",
    "polygon(50% " +
      (50 - 104 * t) +
      "%," +
      (50 + 104 * t) +
      "% 50%,50% " +
      (50 + 104 * t) +
      "%," +
      (50 - 104 * t) +
      "% 50%)",
    "inset(0 " + v * 60 + "% 0 " + v * 40 + "%)",
    "ellipse(" + t * 125 + "% " + t * 112 + "% at 0% 50%)",
    "inset(" + v * 50 + "% " + v * 50 + "% round " + v * 45 + "%)",
    "polygon(0 0,100% 0,100% " + t * 125 + "%,0 " + (t * 125 - 25) + "%)",
    "inset(0 0 0 " + v * 100 + "%)",
  ];
  return "clip-path:" + masks[sector] + ";transform:scale(" + (1 + 0.12 * v) + ")";
}
