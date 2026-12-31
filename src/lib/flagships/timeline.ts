import type { Site } from "./catalog";
export const clamp = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export function snap(p: number, rest: number) {
  const d = p - rest;
  return Math.abs(d) > 0.048 && Math.abs(d) < 0.5 ? rest + Math.sign(d) : Math.round(p);
}
export function pose(s: Site, p: number) {
  const i = Math.floor(p),
    f = p - i,
    u = f * f * (3 - 2 * f);
  function target(index: number) {
    const k = s.chapters[index]?.key;
    if (k === "z") return [0, 0, 1];
    if (k === "s") return [0, 0.18, 0.79];
    return [
      k === "d" ? 1 : k === "n" ? 0.52 : k === "j" ? 0.68 : 0,
      k === "b" ? 0 : (index + s.id) % 2 ? 1 : -1,
      k === "a" ? 1.16 : k === "d" ? 0.94 : k === "n" ? 1.22 : 1,
    ];
  }
  const a = target(i),
    b = target(i + 1);
  const mix = a.map((v, n) => v + (b[n] - v) * u);
  return {
    open: mix[0],
    side: mix[1],
    zoom: mix[2],
    opacity: clamp(1 - Math.min(f, 1 - f) * 2.05),
  };
}
export function follow(
  element: HTMLElement,
  s: { chapters: readonly unknown[] },
  solo: number,
  change: (p: number) => void,
  reduced: () => boolean,
  replaceUrl: (url: URL) => void = (url) => history.replaceState(history.state, "", url),
) {
  const limit = s.chapters.length - 1;
  let direction = 0;
  let distance = 1,
    timer = 0,
    raf = 0,
    travel = false,
    touch = false,
    rest = 0;
  function stop() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    travel = false;
  }
  function position() {
    return clamp(scrollY / distance, 0, limit);
  }
  function stamp(n: number) {
    const url = new URL(location.href);
    if (n) url.searchParams.set("chapter", String(n + 1));
    else url.searchParams.delete("chapter");
    if (location.href !== url.href) replaceUrl(url);
  }
  function seek(index: number, instant = false) {
    if (solo >= 0) return;
    stop();
    direction = 0;
    const target = clamp(index, 0, limit),
      start = position(),
      time = performance.now();
    const duration =
      instant || reduced() ? 0 : Math.min(1820, 560 + 670 * Math.abs(target - start));
    travel = true;
    function tick() {
      const x = duration ? Math.min(1, (performance.now() - time) / duration) : 1;
      const n = start + (target - start) * (x * x * (3 - 2 * x));
      scrollTo(0, n * distance);
      change(n);
      if (x < 1) raf = requestAnimationFrame(tick);
      else {
        rest = target;
        travel = false;
        stamp(target);
      }
    }
    tick();
  }
  function scroll() {
    if (travel || solo >= 0) return;
    const p = position();
    change(p);
    clearTimeout(timer);
    if (touch) return;
    if (Math.abs(rest - p) < 0.001) return;
    timer = window.setTimeout(
      () =>
        seek(direction * (position() - rest) < 0 ? Math.round(position()) : snap(position(), rest)),
      210,
    );
  }
  function resize() {
    if (solo >= 0) return;
    stop();
    distance = (element.offsetHeight - innerHeight) / limit;
    if (distance <= 0) distance = innerHeight;
    seek(rest, true);
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey) return;
    if ((e.target as Element)?.closest("dialog,.sf-scroll,textarea")) {
      const inner = (e.target as Element).closest("dialog,.sf-scroll,textarea")!;
      if (
        inner.closest("dialog") ||
        (e.deltaY > 0
          ? inner.scrollHeight - inner.scrollTop - inner.clientHeight > 2
          : inner.scrollTop > 1)
      )
        return;
    }
    direction = Math.sign(e.deltaY);
    stop();
  }
  function start() {
    touch = true;
    stop();
  }
  function end() {
    touch = false;
    scroll();
  }
  function key(e: KeyboardEvent) {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      document.querySelector("dialog[open]") ||
      (e.target as Element)?.closest("textarea,input,select,button,a,[contenteditable]")
    )
      return;
    const k = e.key;
    const n = Math.round(position());
    const next = ["ArrowRight", "PageDown", "ArrowDown", " "].includes(k)
      ? n + 1
      : ["ArrowLeft", "PageUp", "ArrowUp"].includes(k)
        ? n - 1
        : k === "Home"
          ? 0
          : k === "End"
            ? limit
            : -2;
    if (next === -2) return;
    e.preventDefault();
    seek(next);
  }
  if (solo < 0) {
    const param = Number(new URL(location.href).searchParams.get("chapter"));
    rest = Number.isInteger(param) && param > 0 && param <= s.chapters.length ? param - 1 : 0;
    resize();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("touchcancel", end, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", key);
  }
  return {
    seek,
    destroy() {
      stop();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", resize);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
      window.removeEventListener("keydown", key);
    },
  };
}
