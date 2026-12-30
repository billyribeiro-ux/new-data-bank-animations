<script lang="ts">
  import { onMount } from "svelte";
  import { works, type Site } from "./catalog";
  import { paint } from "./art";
  import { defaultSettings, type Settings } from "./view";
  let {
    s,
    k,
    settings,
    still = false,
    thumb = false,
    look = 0,
  }: {
    s: Site;
    k: number;
    settings?: Settings;
    still?: boolean;
    thumb?: boolean;
    look?: number;
  } = $props();
  let canvas: HTMLCanvasElement,
    refresh = () => {};
  $effect(() => {
    void [
      k,
      s.id,
      settings?.zoom,
      settings?.color,
      settings?.camera,
      settings?.air,
      settings?.rate,
      still,
      look,
    ];
    refresh();
  });
  onMount(() => {
    const ctx = canvas.getContext("2d", { alpha: false })!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      hover = false,
      last = 0,
      t = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0;
    function draw(now: number) {
      const o = settings ?? defaultSettings(s);
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
      t += dt * o.rate;
      x += (tx - x) * dt * 5;
      y += (ty - y) * dt * 5;
      paint(ctx, s, k, o, t, canvas.clientWidth < canvas.clientHeight ? 0 : look, x, y);
      canvas.dataset.time = String(t);
      last = now;
    }
    function loop(now: number) {
      if (now - last >= 1000 / 40) draw(now);
      frame = requestAnimationFrame(loop);
    }
    function reset() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!visible || document.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
      const ratio = Math.min(
        2,
        devicePixelRatio,
        (thumb ? 580 : 2048) / canvas.clientWidth,
        1440 / canvas.clientHeight,
      );
      const w = Math.ceil(canvas.clientWidth * ratio),
        h = Math.ceil(canvas.clientHeight * ratio);
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
      draw(performance.now());
      if (!still && !mq.matches && (!thumb || hover)) frame = requestAnimationFrame(loop);
    }
    function move(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      tx = (e.clientX - box.left) / box.width - 0.5;
      ty = (e.clientY - box.top) / box.height - 0.5;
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
    const resize = new ResizeObserver(reset),
      observer = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        reset();
      });
    resize.observe(canvas);
    observer.observe(canvas);
    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", reset);
    mq.addEventListener("change", reset);
    refresh = reset;
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      canvas.removeEventListener("pointerenter", enter);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", reset);
      mq.removeEventListener("change", reset);
      refresh = () => {};
    };
  });
</script>

<canvas
  data-work={k}
  bind:this={canvas}
  aria-label={works[k].name + " — " + works[k].line}
></canvas>
