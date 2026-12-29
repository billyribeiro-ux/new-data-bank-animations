<script lang="ts">
  import { onMount } from "svelte";
  import { paint } from "./paint";
  import { type Edition, scores } from "./catalog";
  let {
    site,
    kind,
    tone = 0,
    speed = 1,
    gain = 1,
    freeze = false,
    thumb = false,
  }: {
    site: Edition;
    kind: number;
    tone?: number;
    speed?: number;
    gain?: number;
    freeze?: boolean;
    thumb?: boolean;
  } = $props();
  let canvas: HTMLCanvasElement;
  let refresh = () => {};
  $effect(() => {
    void [site, kind, tone, speed, gain, freeze];
    refresh();
  });
  onMount(() => {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let time = 0,
      x = 0,
      y = 0,
      mx = 0,
      my = 0,
      frame = 0,
      prev = 0,
      visible = false,
      over = false;
    function draw() {
      paint(context!, site, kind, time, tone, x, y, gain);
    }
    function start() {
      cancelAnimationFrame(frame);
      frame = 0;
      prev = 0;
      if (!visible || document.hidden) return;
      draw();
      if (!freeze && !reduce.matches && (!thumb || over)) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      if (!prev) prev = now;
      const dt = Math.min((now - prev) / 1000, 0.09);
      prev = now;
      time += (dt * speed) / 12;
      x += (mx - x) * Math.min(0.95, dt * 5);
      y += (my - y) * Math.min(0.95, dt * 5);
      draw();
      frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const dims = canvas.getBoundingClientRect(),
        pixel = Math.min(thumb ? 1.25 : 2, devicePixelRatio);
      const width = Math.round(
        Math.max(1, Math.min(thumb ? 600 : 1600, Math.max(canvas.clientWidth, dims.width) * pixel)),
      );
      if (width !== canvas.width || canvas.height !== width) {
        canvas.width = width;
        canvas.height = width;
      }
      start();
    });
    const seen = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      start();
    });
    resize.observe(canvas);
    seen.observe(canvas);
    function move(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    }
    const host = canvas.closest("a") ?? canvas;
    function enter() {
      over = true;
      start();
    }
    function leave() {
      over = false;
      mx = 0;
      my = 0;
      if (thumb) start();
    }
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    if (!thumb) window.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    refresh = start;
    return () => {
      refresh = () => {};
      resize.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  });
</script>

<canvas
  bind:this={canvas}
  data-piece={kind}
  aria-label={scores[kind].name + " — " + scores[kind].story}
></canvas>
