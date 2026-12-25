// One-based section permalinks work in the static export and inside an iframe.
export function selected(q: URLSearchParams, length: number) {
  const n = Number(q.get("section"));
  return Number.isInteger(n) && n > 0 && n <= length ? n - 1 : -1;
}
export function isolate(length: number) {
  const section = selected(new URLSearchParams(location.search), length);
  if (section >= 0) document.documentElement.dataset.isolated = String(section + 1);
  return section;
}
export function releaseSection() {
  delete document.documentElement.dataset.isolated;
}
export function followSection(i: number) {
  const url = new URL(location.href);
  url.searchParams.set("section", String(i + 1));
  location.assign(url);
}
