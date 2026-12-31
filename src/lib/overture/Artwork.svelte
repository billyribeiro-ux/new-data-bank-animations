<script lang="ts">
  import { onMount } from "svelte";
  import { type Exhibition as Edition, defaultDials } from "./catalog";
  import { paint } from "./art";
  let {
    s,
    p = 0,
    quiet = true,
    dials = defaultDials,
    thumbnail = false,
  }: { s: Edition; p?: number; quiet?: boolean; dials?: number[]; thumbnail?: boolean } = $props();
  let canvas: HTMLCanvasElement;
  let redraw = () => {};
  $effect(() => {
    void [s.id, p, quiet, ...dials];
    redraw();
  });
  onMount(() => {
    let frame = 0,
      last = 0,
      t = 0,
      visible = false,
      pan = 0,
      target = 0,
      dirty = true;
    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      dirty = true;
      schedule();
    }
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = now - last;
      if (dirty || dt >= 1000 / 50) {
        last = now;
        if (!quiet) {
          t += Math.min(0.06, dt / 1000);
          pan += (target - pan) * 0.085;
        }
        paint(canvas, s, p, quiet ? 0 : t, dials, quiet ? 0 : pan);
        dirty = false;
      }
      if (!quiet) schedule();
    }
    function resize() {
      const size = thumbnail
        ? 370
        : Math.max(
            260,
            Math.min(1350, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.7))),
          );
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = canvas.height = size;
        dirty = true;
        if (visible) paint(canvas, s, p, quiet ? 0 : t, dials, quiet ? 0 : pan);
      }
      refresh();
    }
    function pointer(e: PointerEvent) {
      target = (e.clientX / innerWidth) * 2 - 1;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        refresh();
      },
      { rootMargin: "100px" },
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    if (!thumbnail) window.addEventListener("pointermove", pointer);
    document.addEventListener("visibilitychange", refresh);
    redraw = refresh;
    resize();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pointermove", pointer);
    };
  });
</script>

<canvas bind:this={canvas} aria-label={s.look.motion + " · " + s.topic.title}></canvas>
