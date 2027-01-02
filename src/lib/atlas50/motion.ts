import Lenis from "lenis";
import { draw } from "./paint";
import type { Site } from "./book";
export function run(root: HTMLElement, s: Site, update: (n: number) => void) {
  const img = new Image();
  if (s.image) img.src = "/atlas50/" + s.image + ".webp";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const spans = Array.from(root.querySelectorAll("section")).map((el) => {
    const canvas = el.querySelector("canvas")!,
      range = el.querySelector("input"),
      n = Number(el.id.slice(1)) - 1;
    const state = { x: -1, y: 0.5, history: [] as number[][], dirty: true };
    function steer(e: PointerEvent) {
      if (e.pointerType === "touch" && e.type === "pointermove" && !e.buttons) return;
      const b = canvas.getBoundingClientRect();
      state.x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
      state.y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
      if (range) range.value = String(Math.round(state.x * 100));
      if (e.buttons || e.type === "pointerdown") {
        state.history.push([state.x * 720, state.y * 720]);
        if (state.history.length > 48) state.history.shift();
      }
      state.dirty = true;
    }
    canvas.onpointerdown = steer;
    canvas.onpointermove = steer;
    if (range)
      range.oninput = () => {
        state.x = Number(range.value) / 100;
        state.y = 0.2 + 0.6 * state.x;
        state.dirty = true;
      };
    return { el, canvas, n, state, range, top: 0, height: 0 };
  });
  const measure = () => {
    for (const o of spans) {
      o.top = o.el.offsetTop;
      o.height = o.el.offsetHeight;
      o.state.dirty = true;
    }
  };
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  measure();
  const lenis = reduced.matches ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.88 });
  let raf = 0,
    prev = -100,
    active = -1,
    scroll = -1;
  function frame(time: number) {
    raf = requestAnimationFrame(frame);
    lenis?.raf(time);
    if (document.hidden || (time - prev < 30 && scroll === window.scrollY)) return;
    prev = time;
    const y = window.scrollY,
      H = innerHeight;
    for (const { el, n, canvas, state, range, top, height } of spans) {
      if (top > y + H || top + height < y) continue;
      if (top <= y + H * 0.5 && top + height > y + H * 0.5 && active !== n) {
        active = n;
        update(n + 1);
      }
      if (reduced.matches && scroll === y && !state.dirty) continue;
      let p = reduced.matches ? 0.5 : Math.max(0, Math.min(1, (y - top) / Math.max(1, height - H)));
      let u = p * p * (3 - 2 * p);
      el.style.setProperty("--p", String(u));
      const k = Math.floor(n / 4),
        x = state.x < 0 ? Math.min(1, 0.25 + k * 0.06 + (n % 4) * 0.065 + 0.4 * u) : state.x;
      if (range && state.x < 0) range.value = String(Math.round(x * 100));
      if (!canvas.width) {
        canvas.width = 720;
        canvas.height = 720;
      }
      draw(
        canvas.getContext("2d")!,
        s,
        img,
        x,
        state.y,
        reduced.matches ? n : time * 0.001 + n * 1.72 + u * 3,
        k,
        state.history,
      );
      state.dirty = false;
    }
    scroll = y;
  }
  img.onload = measure;
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    lenis?.destroy();
    img.onload = null;
  };
}
