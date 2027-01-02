// Original letterpress artwork. These maps are printed onto the geometry once, never used as a scene renderer.
import * as T from "three";
import { destinations } from "./route";

export type Pen = CanvasRenderingContext2D;
export function print(w: number, h: number, draw: (c: Pen) => void) {
  const card = document.createElement("canvas");
  card.width = w;
  card.height = h;
  draw(card.getContext("2d")!);
  const map = new T.CanvasTexture(card);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function seeded(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function tooth(c: Pen, strength = 12) {
  const r = seeded(338);
  const { width: w, height: h } = c.canvas;
  const data = c.getImageData(0, 0, w, h);
  const p = data.data;
  for (let i = 0; i < p.length; i += 4) {
    const v = (r() + r() - 1) * strength;
    p[i] += v;
    p[i + 1] += v;
    p[i + 2] += v;
  }
  c.putImageData(data, 0, 0);
}
export function grain() {
  const t = print(512, 512, (c) => {
    const r = seeded(57);
    c.fillStyle = "#e6e5df";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 10000; i++) {
      c.fillStyle = r() < 0.55 ? "#59331e13" : "#ffffff45";
      c.fillRect(r() * 512, r() * 512, r() * 16 + 1, r() * 1.1 + 0.05);
    }
    for (let i = 0; i < 70; i++) {
      c.fillStyle = "#50220029";
      c.fillRect(r() * 512, r() * 512, r() * 2, r() * 2);
    }
    tooth(c, 26);
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
export function sign(text: string, ground: string, ink: string, wide = 3) {
  return print(Math.round(180 * wide), 180, (c) => {
    const w = c.canvas.width;
    c.fillStyle = ground;
    c.fillRect(0, 0, w, 180);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(8, 8, w - 16, 164);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = ink;
    c.font = "900 126px 'Barlow Condensed',sans-serif";
    c.fillText(text, w / 2, 98, w - 45);
    for (const x of [20, w - 20])
      for (const y of [20, 160]) {
        c.beginPath();
        c.arc(x, y, 4, 0, 7);
        c.fill();
      }
    tooth(c, 15);
  });
}
export function letter(route: number, returned: boolean) {
  const d = destinations[route];
  return print(1152, 648, (c) => {
    const w = c.canvas.width,
      h = c.canvas.height;
    const red = "#b63921",
      blue = "#143c60",
      ivory = "#fbf0d7";
    c.fillStyle = ivory;
    c.fillRect(0, 0, w, h);
    for (let i = -12; i < 22; i++) {
      c.fillStyle = i % 2 === 0 ? red : blue;
      c.beginPath();
      c.moveTo(i * 74, 0);
      c.lineTo(i * 74 + 44, 0);
      c.lineTo(i * 74 + 430, h);
      c.lineTo(i * 74 + 386, h);
      c.fill();
    }
    c.fillStyle = ivory;
    c.fillRect(19, 19, w - 38, h - 38);
    const tint = c.createLinearGradient(0, 0, w * 0.4, h);
    tint.addColorStop(0, "#83450024");
    tint.addColorStop(0.42, "#ffffff35");
    tint.addColorStop(1, "#884b1719");
    c.fillStyle = tint;
    c.fillRect(19, 19, w - 38, h - 38);
    c.fillStyle = blue;
    c.textAlign = "left";
    c.font = "bold 24px 'Space Mono',monospace";
    c.fillText("M. VALE   /   " + d.code, 58, 84);
    c.font = "18px 'Space Mono',monospace";
    c.fillText(d.street.toUpperCase(), 58, 116);
    c.fillText(d.name.toUpperCase(), 58, 144);
    c.save();
    c.translate(968, 152);
    c.rotate(0.056);
    const dark = route ? "#194c62" : "#1e5145";
    c.fillStyle = "#fffdf3";
    c.shadowColor = "#54250760";
    c.shadowBlur = 6;
    c.fillRect(-96, -110, 192, 220);
    c.shadowBlur = 0;
    c.fillStyle = dark;
    c.fillRect(-88, -102, 176, 204);
    c.fillStyle = ivory;
    c.font = "900 25px 'Barlow Condensed',sans-serif";
    c.textAlign = "center";
    c.fillText("NIGHT MAIL", 0, 91, 152);
    c.fillStyle = "#c54c26";
    c.beginPath();
    c.arc(12, -30, 49, 0, 7);
    c.fill();
    c.fillStyle = ivory;
    if (route) {
      for (const [x, y] of [
        [-24, -24],
        [20, -22],
        [0, -47],
      ]) {
        c.beginPath();
        c.arc(x, y, 26, 0, 7);
        c.fill();
      }
      c.fillRect(-4, 0, 8, 38);
    } else {
      c.beginPath();
      c.moveTo(-35, 33);
      c.lineTo(-25, -35);
      c.lineTo(-5, -35);
      c.lineTo(4, 33);
      c.fill();
      c.fillRect(-34, -46, 37, 6);
      c.fillRect(-29, -66, 27, 22);
      c.fillRect(-33, -70, 36, 6);
      c.fillStyle = dark;
      c.fillRect(-23, -61, 16, 12);
      c.fillRect(-18, -20, 6, 10);
    }
    c.strokeStyle = ivory;
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-72, 28 + i * 8);
      c.bezierCurveTo(-27, 11 + i * 8, 24, 37 + i * 7, 72, 19 + i * 9);
      c.stroke();
    }
    c.fillStyle = ivory;
    c.font = "700 24px Georgia";
    c.fillText("15", -57, -69);
    c.restore();
    c.save();
    c.translate(833, 173);
    c.rotate(-0.18);
    c.strokeStyle = "#15232bcc";
    c.fillStyle = "#15232bcc";
    c.lineWidth = 4;
    for (const r of [77, 66]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.stroke();
    }
    c.font = "21px 'Space Mono',monospace";
    c.textAlign = "center";
    c.fillText("POST", 0, -30);
    c.fillText("18 JUN", 0, 8);
    c.fillText("04", 0, 45);
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(68, i * 15);
      c.bezierCurveTo(130, i * 15 - 31, 175, i * 15 + 31, 253, i * 15);
      c.stroke();
    }
    c.restore();
    c.save();
    c.translate(575, 332);
    c.rotate(-0.035);
    c.textAlign = "center";
    c.fillStyle = blue;
    c.font = "italic 400 94px 'Instrument Serif',Georgia,serif";
    c.fillText(returned ? "Mara Vale" : "Mr. Linus Bell", 0, 0);
    c.font = "italic 400 68px 'Instrument Serif',Georgia,serif";
    c.fillText(returned ? d.street : "6, Sparrow Lane", 0, 94);
    c.fillText(returned ? d.name : "Westhaven", 0, 181);
    c.restore();
    c.fillStyle = blue;
    c.fillRect(60, 505, 214, 86);
    c.fillStyle = ivory;
    c.font = "900 50px 'Barlow Condensed',sans-serif";
    c.textAlign = "center";
    c.fillText("AIR MAIL", 167, 554, 180);
    c.font = "15px 'Space Mono',monospace";
    c.fillText("P A R   A V I O N", 167, 579, 177);
    const r = seeded(82);
    c.fillStyle = blue;
    for (let x = 832; x < 1095; x += 5 + r() * 6) c.fillRect(x, 575, r() * 3 + 2, -18 - r() * 25);
    if (returned) {
      c.save();
      c.translate(230, 338);
      c.rotate(-0.37);
      c.strokeStyle = "#b62217ce";
      c.fillStyle = c.strokeStyle;
      c.lineWidth = 7;
      c.strokeRect(-151, -51, 302, 102);
      c.lineWidth = 2;
      c.strokeRect(-143, -43, 286, 86);
      c.font = "900 49px 'Barlow Condensed',sans-serif";
      c.textAlign = "center";
      c.fillText("RETURN", 0, 5);
      c.font = "18px 'Space Mono',monospace";
      c.fillText("TO SENDER   /   015", 0, 32);
      c.restore();
    }
    tooth(c, 19);
  });
}
export function dial() {
  return print(512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = "#ffe7bb";
    c.fillRect(-256, -256, 512, 512);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#252224";
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((i * Math.PI) / 30);
      c.fillRect(i % 5 ? -2 : -5, -244, i % 5 ? 4 : 10, i % 5 ? 14 : 32);
      c.restore();
      if (i % 5 === 0) {
        c.font = "900 58px 'Barlow Condensed',sans-serif";
        c.fillText(
          String(i / 5 || 12),
          Math.sin((i * Math.PI) / 30) * 171,
          -Math.cos((i * Math.PI) / 30) * 171,
        );
      }
    }
    c.font = "19px 'Space Mono',monospace";
    c.fillText("NIGHT  MAIL", 0, -65);
    tooth(c);
  });
}
