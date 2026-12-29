<script lang="ts">
  import { onMount } from "svelte";
  import { type Form, works } from "./catalog";
  import { draw, defaultSettings, type Settings } from "./view";
  let {
    s,
    k,
    options,
    still = false,
    thumb = false,
  }: { s: Form; k: number; options?: Settings; still?: boolean; thumb?: boolean } = $props();
  let canvas: HTMLCanvasElement;
  let refresh = () => {};
  $effect(() => {
    void [s.id, k, JSON.stringify(options), still];
    refresh();
  });
  onMount(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      previous = 0,
      elapsed = 0,
      phase = -1,
      shown = false,
      hover = false,
      tx = 0,
      ty = 0,
      rx = 0,
      ry = 0;
    function paint(now: number) {
      const opts = options ?? defaultSettings(s);
      if (phase !== opts.phase) {
        phase = opts.phase;
        elapsed = 0;
      }
      const dt = previous ? Math.min(0.08, (now - previous) / 1000) : 0;
      previous = now;
      if (!still && !mq.matches) {
        elapsed += (opts.rate * dt) / 16;
        rx += (tx - rx) * dt * 5;
        ry += (ty - ry) * dt * 5;
      }
      draw(canvas, s, k, opts, phase + elapsed, rx, ry, thumb);
    }
    function loop(now: number) {
      if (now - previous >= 1000 / 40) paint(now);
      frame = requestAnimationFrame(loop);
    }
    function reset() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!shown || document.hidden) return;
      const size = Math.round(
        Math.min(thumb ? 540 : 1350, (window.devicePixelRatio || 1) * canvas.clientWidth),
      );
      if (!size) return;
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      paint(performance.now());
      if (!still && !mq.matches && (!thumb || hover)) frame = requestAnimationFrame(loop);
    }
    const seen = new IntersectionObserver(([v]) => {
      shown = v.isIntersecting;
      reset();
    });
    const resized = new ResizeObserver(reset);
    seen.observe(canvas);
    resized.observe(canvas);
    function move(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const b = canvas.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width - 0.5;
      ty = 0.7 * ((e.clientY - b.top) / b.height - 0.5);
    }
    function enter() {
      hover = true;
      reset();
    }
    function leave() {
      hover = false;
      tx = ty = 0;
      reset();
    }
    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    mq.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    refresh = reset;
    return () => {
      refresh = () => {};
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerenter", enter);
      canvas.removeEventListener("pointerleave", leave);
      mq.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  });
</script>

<canvas
  bind:this={canvas}
  data-work={k}
  aria-label={works[k].name + " — " + works[k].story}
></canvas>
