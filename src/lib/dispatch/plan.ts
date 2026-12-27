import { group, duration, walk, type Site } from "./catalog";
export const paper = ["Cotton rag", "Gloss baryta", "Japanese tissue"],
  frame = ["Unframed", "Natural oak", "Black ash"],
  scale = ["30 × 40 cm", "50 × 70 cm", "70 × 100 cm"],
  pass = ["Day access", "Day + aftershow", "Supporter"];
export function fresh() {
  return {
    selected: [0],
    stock: 0,
    frame: 0,
    size: 0,
    count: 1,
    date: "",
    nights: 2,
    guests: 1,
    minutes: 15,
    pass: 0,
    note: "",
    margin: "",
    exercise: "",
    answer: -1,
    favorites: [] as number[],
    pace: 2,
    highlight: 0,
    zoomImage: 1,
  };
}
export type Plan = ReturnType<typeof fresh>;
export const localKey = (s: Site) => "dispatch:v1:" + s.slug;
export function loadPlan(s: Site) {
  const p = fresh();
  if (s.m !== 2) p.selected = [];
  try {
    const data = JSON.parse(localStorage.getItem(localKey(s)) || "null");
    if (
      data &&
      Object.keys(p).every((k) => typeof data[k] === typeof p[k as keyof Plan]) &&
      Array.isArray(data.selected) &&
      data.selected.every((i: number) => [0, 1, 2].includes(i)) &&
      Array.isArray(data.favorites) &&
      data.favorites.every((i: number) => s.chapters[i])
    )
      return data as Plan;
  } catch {
    /* Memory stays available in private browsing. */
  }
  return p;
}
export function sum(site: Site, p: Plan) {
  const items = group(site),
    a = p.selected;
  const amount = a.reduce((n, i) => n + items[i].price, 0);
  const price = (n: number) => "$" + n.toLocaleString("en-US");
  switch (site.m) {
    case 0:
      return a.reduce((n, i) => n + duration(site, i), 0) + " min read";
    case 1:
      return price((amount + a.length * (p.frame * 32 + p.stock * 6 + p.size * 18)) * p.count);
    case 2:
      return price((88 + amount + Math.max(0, p.guests - 2) * 25) * p.nights);
    case 3:
      return p.minutes * a.length + " min visit";
    case 4:
      return a.length + " / 3 complete";
    default:
      return price(a.length ? (site.price + 25 * p.pass) * p.guests : 0);
  }
}
export function summary(site: Site, p: Plan) {
  const items = group(site);
  return (
    [
      p.margin || "Add a marginal note in the reading desk.",
      [paper[p.stock], frame[p.frame], scale[p.size], p.count + " per print"].join(" · "),
      [p.date || "Date open", p.nights + " nights", p.guests + " guests"].join(" · "),
      p.minutes + " minutes per work",
      p.pace + " sessions per week",
      pass[p.pass] + " · " + p.guests + " attending",
    ][site.m] +
    "\n" +
    (p.selected.map((i) => items[i].title).join(" → ") || "No selections yet")
  );
}
export function writePlan(site: Site, p: Plan) {
  return [
    site.name + " — " + site.format.file,
    ...walk(site),
    summary(site, p),
    sum(site, p),
    p.exercise,
    p.note,
    ...p.favorites.map((i) => "★ " + site.chapters[i].label),
    "Illustrative project. No payment or reservation.",
  ]
    .filter(Boolean)
    .join("\n\n");
}
export function savePlan(site: Site, p: Plan) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([writePlan(site, p)], { type: "text/plain" }));
  a.download = site.slug + "-plan.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
