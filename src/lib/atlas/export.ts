import { painter } from "./paint";
import { palettes } from "./score";
import { type Book, type plan } from "./books";

export function download(canvas: HTMLCanvasElement, file: string) {
  const link = document.createElement("a");
  link.download = file + ".png";
  link.href = canvas.toDataURL();
  link.click();
}

export function poster(
  book: Book,
  byline: string,
  design: ReturnType<typeof plan>,
  id: number,
  palette: number,
  frame: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 1920;
  const c = canvas.getContext("2d")!;
  const [paper, ink] = palettes[palette];
  c.fillStyle = paper;
  c.fillRect(0, 0, 1440, 1920);
  function text(str: string, y: number, font: string, x = 80, max = 1280) {
    c.fillStyle = ink;
    c.font = font;
    c.fillText(str, x, y, max);
  }
  const mono = '32px "Space Mono"';
  text(book.format.name.toUpperCase() + "   /   " + book.format.output.toUpperCase(), 106, mono);
  text(book.subject.title, 283, '164px "Instrument Serif"');
  const art = document.createElement("canvas");
  art.width = 1280;
  art.height = 760;
  painter(art.getContext("2d")!, id, design.lines[0].title, palette)(frame);
  c.drawImage(art, 80, 340);
  text(design.direction + "    /    " + design.total, 1195, mono);
  design.lines.forEach(({ span, text: description }, i) => {
    const y = 1270 + i * 145;
    c.fillStyle = ink;
    c.fillRect(80, y, 1280, 2);
    text(span, y + 86, mono, 80, 310);
    text(description, y + 86, "500 42px Manrope", 430, 925);
  });
  text(byline.trim() || book.title, 1820, mono);
  download(canvas, book.slug);
}
