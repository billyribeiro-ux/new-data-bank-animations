import { onMount } from "svelte";
import { glide } from "../../transitions/stage";

// Preserve exact chapter boundaries so a settled scene unmounts its neighbour.
export function railPosition(n: number, last: number) {
  return Math.max(0, Math.min(last, n));
}
export function railMotion(options: {
  rail: () => HTMLDivElement;
  pin: () => number;
  last: number;
  paused: () => boolean;
  rate: number;
  frame: (position: number, delta: number, tilt: number, quiet: boolean) => void;
}) {
  let go: (i: number) => void = () => {};

  onMount(() => {
    const rail = options.rail(),
      pin = options.pin(),
      last = options.last;
    let quiet = false,
      lean = 0,
      pos = 0;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function pref() {
      quiet = media.matches;
    }
    pref();
    media.addEventListener("change", pref);
    let speed = 0,
      previous = performance.now(),
      timer = 0,
      raf = 0;
    const bound = (n: number) => railPosition(n, last),
      unit = () => Math.max(1, (rail.clientHeight - innerHeight) / last);
    let target = pin >= 0 ? pin : bound(Math.round(scrollY / unit())),
      origin = target;
    pos = target;
    options.frame(pos, 0, lean, quiet);
    go = (i) => {
      if (pin >= 0) return;
      clearTimeout(timer);
      target = origin = bound(i);
      window.scrollTo({ top: Math.round(target * unit()), behavior: "instant" });
      if (quiet) pos = target;
    };
    function scroll() {
      if (pin >= 0) return;
      clearTimeout(timer);
      const n = bound(scrollY / unit());
      target = n;
      if (Math.abs(n - Math.round(n)) < 0.002) {
        origin = target = Math.round(n);
        return;
      }
      timer = window.setTimeout(() => {
        const d = target - origin;
        go(Math.abs(d) > 0.048 && Math.abs(d) < 1 ? origin + Math.sign(d) : Math.round(target));
      }, 210);
    }
    function key(e: KeyboardEvent) {
      if (
        pin >= 0 ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      const steps: Record<string, number> = {
        ArrowUp: -1,
        ArrowDown: 1,
        PageDown: 1,
        PageUp: -1,
        ArrowLeft: -1,
        ArrowRight: 1,
        Home: -last,
        End: last,
      };
      if (Object.hasOwn(steps, e.key)) {
        e.preventDefault();
        go(Math.round(target) + steps[e.key]);
      }
    }
    function move(e: PointerEvent) {
      if (!quiet && !options.paused() && e.pointerType === "mouse")
        lean = (e.clientX / innerWidth - 0.5) * 0.65;
    }
    function size() {
      go(Math.round(pos));
    }
    function tick(now: number) {
      const dt = Math.min(60, now - previous);
      previous = now;
      const delta = !options.paused() && !quiet ? dt * options.rate : 0;
      if (pos !== target || speed) {
        const v = glide(pos, speed, target, dt, Math.max(0.61, Math.abs(target - pos) * 1.1));
        pos = quiet ? Math.round(target) : bound(v.position);
        speed = quiet ? 0 : v.velocity;
      }
      options.frame(pos, delta, lean, quiet);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      media.removeEventListener("change", pref);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
    };
  });

  return (i: number) => go(i);
}
