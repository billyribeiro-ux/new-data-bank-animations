import { paint } from "./render";
import { shot, cut, travel } from "./motion";
import { folio, trail, plan, edition, two } from "./catalog";
import { headline } from "./book";
const code = document.title.split(" / ").at(-1)!;
const pick = code.startsWith("T")
  ? trail(+code.slice(1))
  : code.startsWith("F")
    ? folio(+code.slice(1))
    : plan(+code.slice(1));
const site = edition(pick.r, pick.id);
const quiet = matchMedia("(prefers-reduced-motion:reduce)");
const nodes = Array.from(document.querySelectorAll("section"));
const solo = nodes.length === 1;
const css = document.createElement("style");
css.textContent = `*{box-sizing:border-box}body{margin:0;background:#eee9de;color:#fffae9;text-shadow:0 1px 9px #05121a;font:16px/1.45 system-ui}canvas,section{position:fixed;inset:0;width:100%;height:100%;overflow:hidden}section{padding-left:5vw;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}h2{font:italic 400 min(11vw,17vh)/1 Georgia,serif;letter-spacing:-.06em;margin:.17em 0}p{max-width:min(35vw,38ch);margin:0;font-size:clamp(15px,1.4vw,22px)}small,button,select{font:14px monospace}nav{position:fixed;inset:3vh 4vw auto;display:flex;gap:.65em;align-items:center;justify-content:space-between}button,select{border:1px solid #19162060;color:inherit;background:#fffc;padding:10px;cursor:pointer;border-radius:1.5em}select{max-width:45vw}button{min-width:42px}nav button:last-child{margin-left:auto}section[hidden]{display:none}@media(max-aspect-ratio:1/1){section{padding:53vh 5vw 0}h2{font-size:min(14vw,10vh)}p{max-width:88vw;font-size:15px}nav{gap:3px}select,button{font-size:12px;padding:8px}}`;
css.textContent += `section{background:linear-gradient(90deg,#081a2bdd,transparent 76%)}nav{background:#091c2a80;padding:.4rem;border-radius:2rem}button,select{color:#162634}@media(max-aspect-ratio:1/1){section{background:linear-gradient(0deg,#081a2bf5,transparent 83%)}}`;
document.head.append(css);
const cv = document.createElement("canvas");
document.body.prepend(cv);
const ctx = cv.getContext("2d")!;
const chapter = (j: number) => Number(nodes[j].id.slice(1)) - 1;
const nav = document.createElement("nav"),
  select = document.createElement("select");
select.setAttribute("aria-label", "Chapter");
const ids = nodes.map((el, j) => {
  const i = chapter(j),
    title = headline(site.r, site.d, site.a, i);
  el.hidden = true;
  const h = el.querySelector("h2")!;
  h.textContent = title;
  h.style.fontSize = "min(" + 71 / Math.max(4, title.length) + "vw,17vh)";
  const label = two(i + 1) + " / " + site.room.labels[i];
  const caption = document.createElement("small");
  caption.textContent = site.work.title + "   ·   " + label;
  el.prepend(caption);
  select.add(new Option(label, String(j)));
  return shot(site.r, site.id, i);
});
let current = solo
    ? 0
    : Math.max(
        0,
        nodes.findIndex((x) => "#" + x.id === location.hash),
      ),
  last = performance.now(),
  time = 0.46,
  tilt = 0,
  paused = false,
  start = -2000,
  prior = current;
function fit() {
  const ratio = Math.min(1.4, devicePixelRatio, 1600 / Math.max(innerWidth, innerHeight));
  cv.width = Math.round(innerWidth * ratio);
  cv.height = Math.round(innerHeight * ratio);
  nodes.forEach((el) => {
    const h = el.querySelector("h2")!;
    h.style.fontSize =
      "min(" +
      (innerHeight > innerWidth ? 135 : 71) / Math.max(4, h.textContent!.length) +
      "vw," +
      (innerHeight > innerWidth ? 10 : 17) +
      "vh)";
  });
}
fit();
addEventListener("resize", fit);
function go(i: number) {
  if (solo || i < 0 || i >= nodes.length || i === current) return;
  nodes[prior].hidden = true;
  prior = current;
  current = i;
  start = performance.now();
  select.value = String(i);
  location.hash = nodes[i].id;
}
if (!solo) {
  document.body.append(nav);
  const button = (text: string, fn: () => void) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    nav.append(b);
    return b;
  };
  button("←", () => go(current - 1));
  nav.append(select);
  select.value = String(current);
  select.onchange = () => go(+select.value);
  button("→", () => go(current + 1));
  const freeze = button("Pause", () => {
    paused = !paused;
    freeze.textContent = paused ? "Play" : "Pause";
  });
  let accum = 0,
    stamp = 0,
    y = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.target === select || performance.now() - start < 670) return;
      const now = performance.now();
      if (now - stamp > 180) accum = 0;
      stamp = now;
      accum += e.deltaY * (e.deltaMode === 1 ? 18 : 1);
      if (Math.abs(accum) > 36) {
        go(current + Math.sign(accum));
        accum = 0;
      }
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (e.target === select) return;
    const sign = ["ArrowDown", "PageDown", "ArrowRight"].includes(e.key)
      ? 1
      : ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)
        ? -1
        : 0;
    if (sign) go(current + sign);
  });
  addEventListener(
    "touchstart",
    (e) => {
      y = e.touches[0].clientY;
    },
    { passive: true },
  );
  addEventListener("touchend", (e) => {
    const dy = y - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 35) go(current + Math.sign(dy));
  });
  addEventListener("hashchange", () => {
    const i = nodes.findIndex((x) => "#" + x.id === location.hash);
    if (i >= 0) go(i);
  });
}
addEventListener("pointermove", (e) => {
  if (!quiet.matches && !paused) tilt = (e.clientX / innerWidth - 0.5) * 0.65;
});
const old = document.createElement("canvas");
if (!solo) cv.after(old);
function tick(now: number) {
  if (!paused && !quiet.matches) time += Math.min(50, now - last) * 0.00049;
  last = now;
  const progress = quiet.matches ? 1 : Math.min(1, (now - start) / 1750);
  const p = progress * progress * (3 - 2 * progress);
  const draw = (target: CanvasRenderingContext2D, j: number) =>
    paint(target, { id: ids[j], time, tilt, seed: site.work.v, chapter: chapter(j) });
  draw(ctx, current);
  const el = nodes[current];
  el.hidden = false;
  el.style.opacity = String(p);
  el.style.transform = "translateY(" + (1 - p) * 7 + "vh)";
  if (p < 1) {
    if (old.width !== cv.width || old.height !== cv.height) {
      old.width = cv.width;
      old.height = cv.height;
    }
    draw(old.getContext("2d")!, prior);
    old.hidden = false;
    old.style.clipPath = travel(cut(site.r, site.id, Math.min(current, prior)), p, false).mask;
    nodes[prior].style.opacity = String(1 - p);
    nodes[prior].style.transform = "translateY(" + -p * 7 + "vh)";
  } else {
    old.hidden = true;
    if (prior !== current) nodes[prior].hidden = true;
  }
  document.body.dataset.chapter = String(chapter(current) + 1);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
