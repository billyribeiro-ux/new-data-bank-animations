import { type Exhibition as Edition, type Plan, path } from "./catalog.ts";
import { paint } from "./art.ts";
export function download(name: string, data: Blob | string, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(typeof data === "string" ? new Blob([data], { type }) : data);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6000);
}
export function csvRow(s: Edition, i: number, host: string) {
  const c = s.chapters[i];
  return (
    [
      s.slug,
      s.topic.field.name,
      i + 1,
      c.title,
      host + path(s, i),
      host + path(s) + "?chapter=" + (i + 1),
    ]
      .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
      .join(",") + "\n"
  );
}
export const csvHeader = "Site,Field,Chapter,Title,Solo,Full\n";
export function sheet(s: Edition) {
  download(
    s.slug + ".csv",
    csvHeader + s.chapters.map((c) => csvRow(s, c.index, location.origin)).join(""),
    "text/csv",
  );
}
export function poster(s: Edition, p: Plan) {
  const canvas = document.createElement("canvas"),
    art = document.createElement("canvas");
  canvas.width = art.width = art.height = 1500;
  canvas.height = 1900;
  const c = canvas.getContext("2d")!;
  c.fillStyle = s.look.bg;
  c.fillRect(0, 0, 1500, 1900);
  paint(
    art,
    s,
    s.chapters.findIndex((c) => c.key === "poster"),
    0,
    p.dials,
  );
  c.drawImage(art, 0, 160);
  c.fillStyle = s.look.fg;
  c.font = "40px monospace";
  c.fillText(s.topic.field.name.toUpperCase() + "   /   " + s.program.name.toUpperCase(), 86, 106);
  c.font = "italic 172px Georgia";
  c.fillText(s.topic.title, 75, 1750, 1330);
  c.font = "36px monospace";
  c.fillText(
    s.look.motion.toUpperCase() +
      "   /   " +
      (s.collection ?? "overture").toUpperCase() +
      " " +
      String(s.id + 1).padStart(5, "0"),
    86,
    1845,
  );
  c.strokeStyle = s.look.fg;
  c.lineWidth = 9;
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const stroke of p.strokes) {
    c.beginPath();
    for (const pair of stroke.split(" ")) {
      const [x, y] = pair.split(",").map(Number);
      c.lineTo(50 + x * 1.75, 620 + y * 1.75);
    }
    c.stroke();
  }
  canvas.toBlob((blob) => {
    if (blob) download(s.slug + ".png", blob);
  });
}
