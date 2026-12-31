<script lang="ts">
  import { onMount } from "svelte";
  import { pair } from "./pair";
  import type { Project, Renderer } from "./catalog";
  import { expose } from "./optics";
  import type { Preferences } from "./preferences";
  let {
    s,
    p,
    settings,
    word,
    fx,
    quiet,
  }: { s: Project; p: number; settings: Preferences; word: string; fx: number; quiet: boolean } =
    $props();
  let screen: HTMLCanvasElement,
    failed = $state(false),
    started = $state(false);
  let refresh = () => {};
  $effect(() => {
    void [s.id, p, fx, word, quiet, ...Object.values(settings)];
    refresh();
  });
  onMount(() => {
    const source = document.createElement("canvas"),
      c = screen.getContext("2d")!,
      image = new Image();
    let engine: Renderer | undefined,
      dead = false,
      t = 0,
      last = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      raf = 0,
      dirty = true;
    const face = getComputedStyle(screen).getPropertyValue("--face");
    function schedule() {
      if (!dead && !document.hidden && !raf) raf = requestAnimationFrame(paint);
    }
    refresh = () => {
      dirty = true;
      schedule();
    };
    function fallback() {
      if (dead) return;
      failed = true;
      refresh();
    }
    function paint(now: number) {
      raf = 0;
      if (document.hidden || dead || (!engine && !failed)) return;
      const dt = now - last;
      if (dirty || dt > (s.medium === "3D" ? 29 : 15)) {
        const w = Math.min(1050, Math.round(screen.clientWidth * Math.min(1.5, devicePixelRatio)));
        if (!w) return;
        if (screen.width !== w) screen.width = screen.height = w;
        if (!quiet) {
          t += (Math.min(0.052, dt / 1000) * settings.speed) / 100;
          x += (tx - x) * 0.094;
          y += (ty - y) * 0.094;
        }
        const sample = {
          s,
          w,
          t,
          p,
          x,
          y,
          level: settings.level / 100,
          finish: settings.finish,
          balance: settings.balance / 100,
        };
        if (!failed)
          try {
            engine!.draw(sample);
          } catch {
            fallback();
          }
        if (failed && !image.naturalWidth) return;
        expose(c, failed ? image : source, sample, {
          word,
          face,
          fx,
          tracking: settings.tracking,
          back: s.colors[settings.tone],
          size: settings.size / 100,
          density: settings.density / 100,
          angle: 0,
          power: settings.power / 100,
        });
        last = now;
        dirty = false;
        started = true;
        screen.dataset.frame = String(p);
        screen.dataset.fx = String(fx);
        screen.dataset.time = String(t);
      }
      if (!quiet) schedule();
    }
    image.onload = refresh;
    image.src = "/duet/" + s.group + "/" + s.slug + ".webp";
    const init =
      s.medium === "2D"
        ? import("../festival/illustrate").then((m) => m.illustrate)
        : import("../festival/model").then((m) => m.model);
    init
      .then((make) => {
        if (dead) return;
        engine = pair(source, make);
        refresh();
      })
      .catch(fallback);
    function aim(e: PointerEvent) {
      tx = (2 * e.clientX) / innerWidth - 1;
      ty = (2 * e.clientY) / innerHeight - 1;
    }
    const ro = new ResizeObserver(refresh);
    ro.observe(screen);
    document.fonts.ready.then(refresh);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("pointermove", aim);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      image.onload = null;
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pointermove", aim);
      engine?.dispose();
    };
  });
</script>

<canvas
  bind:this={screen}
  data-live={started && !failed}
  data-fallback={failed}
  aria-label={s.lead.theme + " and " + s.partner.theme}
></canvas>
{#if failed}<small class="du-fallback">Still preview · Live models unavailable</small>{/if}
