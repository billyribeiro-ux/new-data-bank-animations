export const attr = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function sectionHTML(item: { title: string; label: string; url: string }) {
  const title = attr(item.title + " — " + item.label);
  const html =
    '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    title +
    '</title><style>body{margin:0;background:#050910}iframe{display:block;width:100%;height:100dvh;border:0}</style></head><body><iframe title="' +
    title +
    '" src="' +
    attr(item.url) +
    '"></iframe></body></html>\n';
  return html;
}
