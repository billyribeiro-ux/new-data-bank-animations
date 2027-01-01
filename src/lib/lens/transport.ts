import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clamp, count } from "./score";
export function transport(
  root: HTMLElement,
  index: number,
  solo: boolean,
  id: number,
  notify: (v: number, vel: number, time: number, reduce: boolean) => void,
  save: (index: number) => void,
) {
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  gsap.registerPlugin(ScrollTrigger);
  let span = 1,
    at = index,
    speed = 0,
    locked = false,
    gesture = false,
    target = -1,
    rest = index,
    dir = 0,
    timer = 0;
  let engine: Lenis | undefined, trigger: ScrollTrigger | undefined;
  const limit = count - 1;
  function update() {
    if (solo) return;
    at = clamp((engine?.animatedScroll ?? scrollY) / span, 0, limit);
    if (Math.abs(at - Math.round(at)) < 0.001) at = Math.round(at);
  }
  function begin() {
    engine = undefined;
    if (!solo && !mq.matches) {
      engine = new Lenis({
        autoRaf: false,
        lerp: 0.067 + (id % 5) * 0.008,
        smoothWheel: true,
        gestureOrientation: "vertical",
        wheelMultiplier: 0.89,
        autoResize: false,
        anchors: false,
      });
      engine.on("scroll", () => {
        ScrollTrigger.update();
        update();
      });
    }
    root.dataset.engine = solo ? "solo" : engine ? "lenis" : "native";
  }
  function done(n: number) {
    target = -1;
    rest = n;
    dir = 0;
    at = n;
    save(n);
  }
  function go(n: number, instant = false) {
    if (solo) return;
    clearTimeout(timer);
    n = clamp(Math.round(n), 0, limit);
    target = n;
    const y = n * span;
    if (!engine || instant || Math.abs(at - n) < 0.001) {
      if (engine) engine.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
      done(n);
    } else {
      engine.scrollTo(y, {
        duration: Math.min(2.65, 0.67 + Math.abs(at - n) * 0.76),
        easing: (u) => u * u * (3 - 2 * u),
        onComplete: () => done(n),
      });
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (solo || locked || target !== -1 || gesture) return;
    timer = window.setTimeout(() => {
      if (locked || gesture || target !== -1) return;
      update();
      const desired = clamp((engine?.targetScroll ?? scrollY) / span, 0, limit);
      const delta = desired - rest;
      const next =
        Math.abs(delta) > 0.065 && Math.abs(delta) < 0.5 && Math.sign(delta) === dir
          ? rest + dir
          : Math.round(desired);
      if (next !== rest || Math.abs(at - rest) > 0.001) go(next);
    }, 190);
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || locked || solo || !e.deltaY) return;
    dir = Math.sign(e.deltaY);
    target = -1;
    schedule();
  }
  function start() {
    if (!locked) {
      gesture = true;
      target = -1;
      clearTimeout(timer);
    }
  }
  function end() {
    gesture = false;
    dir = Math.sign(at - rest);
    schedule();
  }
  function onScroll() {
    if (!locked) {
      update();
      if (!engine || !engine.isScrolling || !dir) schedule();
    }
  }
  function sync() {
    const n = Math.round(at);
    span = Math.max(1, (root.offsetHeight - innerHeight) / limit);
    engine?.resize();
    trigger?.refresh();
    go(n, true);
  }
  function change() {
    engine?.destroy();
    begin();
    sync();
    if (locked) engine?.stop();
  }
  function tick(t: number, ms: number) {
    if (document.hidden || locked) return;
    engine?.raf(t * 1000);
    update();
    const v = engine?.velocity ?? 0;
    speed += (clamp(v / Math.max(ms, 8) / 3, -1, 1) - speed) * 0.22;
    if (Math.abs(speed) < 0.001) speed = 0;
    notify(at, speed, t, mq.matches);
  }
  function key(e: KeyboardEvent) {
    if (
      solo ||
      locked ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (e.target as Element).closest("button,a,input,select,textarea,[contenteditable]")
    )
      return;
    const delta = ["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)
      ? 1
      : ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)
        ? -1
        : 0;
    if (!delta && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    go(delta ? (target < 0 ? Math.round(at) : target) + delta : e.key === "End" ? limit : 0);
  }
  begin();
  if (!solo) {
    trigger = ScrollTrigger.create({
      trigger: root,
      start: 0,
      end: () => Math.max(1, root.offsetHeight - innerHeight),
      onUpdate: (self) => {
        root.style.setProperty("--timeline", String(self.progress));
      },
    });
    span = Math.max(1, (root.offsetHeight - innerHeight) / limit);
    engine?.resize();
    go(index, true);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("touchcancel", end, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("resize", sync);
  }
  mq.addEventListener("change", change);
  gsap.ticker.add(tick);
  return {
    go,
    lock(state: boolean) {
      locked = state;
      clearTimeout(timer);
      if (state) {
        target = -1;
        engine?.stop();
      } else {
        engine?.start();
        schedule();
      }
    },
    destroy() {
      clearTimeout(timer);
      mq.removeEventListener("change", change);
      gsap.ticker.remove(tick);
      trigger?.kill();
      engine?.destroy();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", sync);
    },
  };
}
