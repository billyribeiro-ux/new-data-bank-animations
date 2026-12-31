<script lang="ts">
  import { onMount } from "svelte";
  import type { Art, Site } from "./catalog";
  import { project } from "./motion";
  let {
    site,
    p,
    fx,
    word,
    quiet,
    level,
    density,
    speed,
    back,
    finish,
    angle,
    phase,
    size,
    tracking,
  }: {
    site: Site;
    p: number;
    fx: number;
    word: string;
    quiet: boolean;
    level: number;
    density: number;
    speed: number;
    back: string;
    finish: number;
    angle: number;
    phase: number;
    size: number;
    tracking: number;
  } = $props();
  let screen: HTMLCanvasElement,
    ready = $state(false),
    fallback = $state(false);
  let dirty = () => {};
  $effect(() => {
    void [p, fx, word, quiet, level, density, speed, back, finish, angle, phase, size, tracking];
    dirty();
  });
  onMount(() => {
    const src = document.createElement("canvas"),
      c = screen.getContext("2d")!;
    const poster = new Image();
    poster.src = "/festival/" + site.slug + ".webp";
    let render: Art | undefined,
      dead = false,
      t = 0,
      last = 0,
      raf = 0,
      tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      urgent = true;
    const face = getComputedStyle(screen).getPropertyValue("--face");
    function schedule() {
      if (!dead && !raf && !document.hidden) raf = requestAnimationFrame(draw);
    }
    dirty = () => {
      urgent = true;
      schedule();
    };
    function fail() {
      fallback = true;
      dirty();
    }
    function draw(now: number) {
      raf = 0;
      if (dead || document.hidden || (!render && !fallback)) return;
      const step = now - last;
      if (urgent || step >= (site.medium === "3D" ? 22 : 15)) {
        const w = Math.min(1152, Math.round(screen.clientWidth * Math.min(1.5, devicePixelRatio)));
        if (!w) return;
        if (w !== screen.width || w !== screen.height) screen.width = screen.height = w;
        if (!quiet) {
          t += Math.min(0.05, step / 1000) * speed;
          x += (tx - x) * 0.086;
          y += (ty - y) * 0.086;
        }
        const f = { w, h: w, x: x + angle * 2, y, p, t: t + phase, site, level, finish };
        if (!fallback)
          try {
            render!.draw(f);
          } catch {
            fail();
          }
        if (fallback && !poster.naturalWidth) return;
        project(c, fallback ? poster : src, {
          ...f,
          word,
          face,
          fx,
          density,
          back,
          size,
          tracking,
          angle,
        });
        ready = true;
        screen.dataset.frame = String(p);
        screen.dataset.fx = String(fx);
        screen.dataset.time = String(t);
        urgent = false;
        last = now;
      }
      if (!quiet) schedule();
    }
    function pointer(e: PointerEvent) {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }
    poster.onload = dirty;
    src.addEventListener("webglcontextlost", fail);
    const init =
      site.medium === "2D"
        ? import("./illustrate").then((m) => m.illustrate(src))
        : import("./model").then((m) => m.model(src));
    init
      .then((app) => {
        if (dead) app.dispose();
        else {
          render = app;
          dirty();
        }
      })
      .catch(fail);
    const ro = new ResizeObserver(dirty);
    ro.observe(screen);
    document.fonts.ready.then(dirty);
    window.addEventListener("pointermove", pointer);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      dead = true;
      ro.disconnect();
      cancelAnimationFrame(raf);
      poster.onload = null;
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", schedule);
      src.removeEventListener("webglcontextlost", fail);
      render?.dispose();
    };
  });
</script>

<canvas
  bind:this={screen}
  aria-label={site.theme}
  data-live={ready && !fallback}
  data-fallback={fallback}
></canvas>
{#if fallback}<small class="ft-note">Preview mode · static subject</small>{/if}
