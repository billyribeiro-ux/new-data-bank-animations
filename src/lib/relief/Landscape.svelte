<script lang="ts">
  import { onMount } from "svelte";
  import { renderer } from "./renderer";
  import type { Frame } from "./motion";
  let {
    first,
    second,
    cut = 0,
    mix = 0,
  }: { first: Frame; second?: Frame; cut?: number; mix?: number } = $props();
  let canvas: HTMLCanvasElement;
  let draw = $state.raw<ReturnType<typeof renderer>>();
  let size = $state(0);
  onMount(() => {
    const screen = renderer(canvas);
    const resize = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const scale = Math.min(1.65, devicePixelRatio, Math.sqrt(1640000 / Math.max(1, w * h)));
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      size++;
    };
    resize();
    draw = screen;
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      screen.destroy();
    };
  });
  $effect(() => {
    if (draw && size) {
      draw.render(first, second, cut, mix);
      canvas.dataset.rendered = draw.mode;
    }
  });
</script>

<canvas aria-hidden="true" bind:this={canvas}></canvas>

<style>
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
  }
</style>
