import type { Edition, itinerary } from "./catalog";
import { swatches, serial, shot } from "./catalog";
import { renderer } from "./renderer";
export function save(canvas: HTMLCanvasElement, name: string) {
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = name + ".png";
  link.click();
}
export function poster(
  site: Edition,
  plan: ReturnType<typeof itinerary>,
  note: string,
  mark: number,
  grade: number,
) {
  const art = document.createElement("canvas");
  art.width = 1440;
  art.height = 940;
  const engine = renderer(art);
  const sheet = document.createElement("canvas");
  sheet.width = 1440;
  sheet.height = 2040;
  const c = sheet.getContext("2d")!;
  c.fillStyle = "#f4f0e7";
  c.fillRect(0, 0, 1440, 2040);
  try {
    engine.render({
      id: shot(site.id, mark + 3),
      seed: site.place.seed,
      phase: 0.42 * (mark + 4),
      grade,
    });
    c.drawImage(art, 0, 0);
  } finally {
    engine.destroy();
  }
  c.fillStyle = "#191b17";
  function text(s: string, y: number, x = 80, max = 1280, font = '30px "Space Mono"') {
    c.font = font;
    c.fillText(s, x, y, max);
  }
  text(
    "RELIEF   /   " +
      serial(site.id) +
      "      ✳      " +
      site.route.name +
      "   /   " +
      swatches[grade],
    1022,
  );
  text(site.place.name, 1195, 80, 1280, '170px "Instrument Serif"');
  text(
    site.studio.output.toUpperCase() + "    /    " + plan.choice + "    /    " + plan.total,
    1270,
  );
  plan.stops.forEach((item, i) => {
    const y = 1370 + i * 121;
    c.fillRect(80, y - 50, 1280, 2);
    text((mark === i ? "✳ " : "") + item.title, y, 80, 730, "bold 40px Manrope");
    text(item.label, y, 930, 430);
    text(item.cue + ".", y + 44);
  });
  const line = (note.trim() || site.route.brief).replace(/\s+/g, " ");
  const split =
    line.length <= 58
      ? line.length
      : Math.max(line.lastIndexOf(" ", 58), line.lastIndexOf(" ", 58) < 28 ? 55 : 0);
  text(line.slice(0, split), 1902, 80, 1280, 'italic 52px "Instrument Serif"');
  text(line.slice(split).trim(), 1962, 80, 1280, 'italic 52px "Instrument Serif"');
  save(sheet, site.slug);
}
