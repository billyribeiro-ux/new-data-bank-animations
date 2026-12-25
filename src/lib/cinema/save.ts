import type { Edition, plan } from "./catalog";
import { labLink } from "./motion";
export function still(scene: HTMLCanvasElement, slug: string) {
  const a = document.createElement("a");
  a.href = scene.toDataURL("image/png");
  a.download = slug + ".png";
  a.click();
}
export function souvenir(
  frame: HTMLCanvasElement,
  site: Edition,
  ticket: ReturnType<typeof plan>,
  credit: string,
) {
  const sheet = document.createElement("canvas");
  sheet.width = 1440;
  sheet.height = 1920;
  const c = sheet.getContext("2d")!;
  const text = (label: string, x: number, y: number, w: number, font = '32px "Space Mono"') => {
    c.fillStyle = "#fdf7eb";
    c.font = font;
    c.fillText(label, x, y, w);
  };
  c.fillStyle = "#0c0c0e";
  c.fillRect(0, 0, 1440, 1920);
  const ratio = frame.width / frame.height,
    scale = Math.min(frame.width / 1440, frame.height / 880);
  const rw = scale * 1440,
    rh = scale * 880;
  if (ratio > 0)
    c.drawImage(frame, (frame.width - rw) / 2, (frame.height - rh) / 2, rw, rh, 0, 0, 1440, 880);
  text(site.format.name.toUpperCase() + "    /    " + site.view.name.toUpperCase(), 70, 975, 1300);
  text(site.story.title, 70, 1130, 1300, '154px "Instrument Serif"');
  text(ticket.choice + "   /   " + ticket.total + "   /   " + site.format.output, 70, 1220, 1300);
  ticket.lines.forEach((line, i) => {
    const y = 1320 + i * 132;
    c.fillStyle = "#777";
    c.fillRect(70, y - 50, 1300, 2);
    text(line.value, 70, y, 330);
    text(line.image + "    /    " + line.action, 440, y, 930, "700 36px Manrope");
    text(line.note, 440, y + 48, 930, "500 30px Manrope");
  });
  text(ticket.end, 70, 1760, 1300, 'italic 54px "Instrument Serif"');
  text(credit.trim() || "KINOSCOPE   /   " + site.story.genre.toUpperCase(), 70, 1860, 1300);
  still(sheet, site.slug);
}
export async function copyMotion(id: number, cut: number, world: number, color: number) {
  const url = new URL(labLink(id, cut, world, color), location.origin).href;
  try {
    await navigator.clipboard.writeText(url);
    return "Link copied";
  } catch {
    return url;
  }
}
