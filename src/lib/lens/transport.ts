import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clamp, count } from "./score";
export function transport(
  root: HTMLElement,
  index: number,
  solo: boolean,
  id: number,
  notify: (v: number, vel: number, time: number, reduce: boolean, jump?: number) => void,
  save: (index: number) => void,
) {
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  gsap.registerPlugin(ScrollTrigger);
  // Read the preference on change so the ticker and engine switch together.
  let reduced = mq.matches,
    span = 1,
    at = index,
    speed = 0,
    elapsed = 0,
    heldY = 0,
    locked = false,
    gesture = false,
    target = -1,
    rest = index,
    dir = 0,
    timer = 0;
  let engine: Lenis | undefined, trigger: ScrollTrigger | undefined;
  let jump: { from: number; chapter: number; direction: number } | undefined;
  const limit = count - 1;
  // The scrollbar travels the full distance. For an explicit jump the film
  // only plays the outgoing and incoming halves of a single transition.
  function visible() {
    if (!jump) return at;
    const { from, chapter, direction } = jump;
    const progress = clamp((at - from) / (target - from));
    const offset = (from - chapter) * (1 - progress) + direction * progress;
    return Math.round(offset) === 0 ? chapter + offset : target + offset - direction;
  }
  function paint() {
    notify(visible(), speed, elapsed / 1000, reduced, jump?.chapter);
  }
  function update() {
    if (solo) return;
    at = clamp((engine?.animatedScroll ?? scrollY) / span, 0, limit);
    if (Math.abs(at - Math.round(at)) < 0.001) at = Math.round(at);
  }
  function begin() {
    engine = undefined;
    if (!solo && !reduced) {
      engine = new Lenis({
        autoRaf: false,
        lerp: 0.067 + (id % 5) * 0.008,
        smoothWheel: true,
        smoothKeyboard: false,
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
  function place(pos: number) {
    jump = undefined;
    const y = pos * span;
    if (engine) {
      engine.reset();
      engine.scrollTo(y, { immediate: true, force: true });
    } else scrollTo(0, y);
    at = pos;
    heldY = scrollY;
  }
  function interrupt() {
    if (jump) place(visible());
    else engine?.reset();
    rest = Math.round(at);
    target = -1;
  }
  function done(n: number) {
    jump = undefined;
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
    if (target === n && !instant) return;
    if (target !== -1 || engine?.isScrolling === "smooth") interrupt();
    if (!engine || instant || Math.abs(at - n) < 0.001) {
      place(n);
      done(n);
      speed = 0;
      if (locked) paint();
      return;
    }
    target = n;
    const chapter = Math.round(at);
    if (Math.abs(n - chapter) > 1) jump = { from: at, chapter, direction: Math.sign(n - chapter) };
    engine.scrollTo(n * span, {
      duration: jump ? 1.6 : 0.67 + Math.abs(at - n) * 0.76,
      easing: (u) => u * u * (3 - 2 * u),
      onComplete: () => done(n),
    });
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
      if (next !== rest || Math.abs(at - rest) > 0.001 || Math.abs(desired - rest) > 0.001)
        go(next);
      else done(rest);
    }, 190);
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || locked || solo || !e.deltaY) return;
    const direction = Math.sign(e.deltaY);
    // Drop the old destination before Lenis adds the first reversed delta.
    if (target !== -1 || (dir && dir !== direction)) interrupt();
    dir = direction;
    schedule();
  }
  function start() {
    if (!locked && !gesture) {
      gesture = true;
      if (target !== -1 || engine?.isScrolling === "smooth") interrupt();
      clearTimeout(timer);
    }
  }
  function end() {
    if (locked || !gesture) return;
    gesture = false;
    dir = Math.sign(at - rest);
    schedule();
  }
  function onScroll() {
    if (locked) {
      if (scrollY !== heldY) scrollTo(0, heldY);
      return;
    }
    update();
    if (engine?.isScrolling !== "smooth") schedule();
  }
  function sync() {
    const pos = visible(),
      destination = target;
    span = Math.max(1, (root.offsetHeight - innerHeight) / limit);
    engine?.resize();
    trigger?.refresh();
    place(pos);
    target = -1;
    if (destination !== -1) go(destination);
    else schedule();
  }
  function change() {
    reduced = mq.matches;
    const n = Math.round(visible());
    engine?.destroy();
    begin();
    if (!solo) go(n, true);
    if (locked) {
      engine?.lock();
      paint();
    }
  }
  function tick(_time: number, ms: number) {
    if (document.hidden || locked) return;
    // Advancing a local clock preserves an in-flight tween across pauses.
    elapsed += ms;
    engine?.raf(elapsed);
    update();
    const v = engine?.velocity ?? 0;
    speed += (clamp(v / Math.max(ms, 8) / 3, -1, 1) - speed) * 0.22;
    if (Math.abs(speed) < 0.001) speed = 0;
    paint();
  }
  function key(e: KeyboardEvent) {
    if (
      solo ||
      locked ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.defaultPrevented ||
      e.isComposing ||
      (e.target instanceof Element &&
        (e.target.closest("dialog,input,select,textarea,[contenteditable]") ||
          (e.key === " " && e.target.closest("button,a"))))
    )
      return;
    const delta =
      e.key === " "
        ? e.shiftKey
          ? -1
          : 1
        : ["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)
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
    window.addEventListener("wheel", wheel, { passive: true, capture: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchmove", start, { passive: true, capture: true });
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
      if (locked === state) return;
      locked = state;
      clearTimeout(timer);
      gesture = false;
      document.documentElement.classList.toggle("ln-held", state);
      if (state) {
        heldY = scrollY;
        engine?.lock();
      } else {
        engine?.unlock();
        schedule();
      }
    },
    destroy() {
      document.documentElement.classList.remove("ln-held");
      clearTimeout(timer);
      mq.removeEventListener("change", change);
      gsap.ticker.remove(tick);
      trigger?.kill();
      engine?.destroy();
      window.removeEventListener("wheel", wheel, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", start, true);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", sync);
    },
  };
}
