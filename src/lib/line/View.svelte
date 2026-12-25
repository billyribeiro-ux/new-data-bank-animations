<script lang="ts">
  import { onMount } from "svelte";
  import { paint, type Frame } from "./landscape";
  let { frame }: { frame: Frame } = $props();
  let canvas: HTMLCanvasElement,
    version = $state(0);
  onMount(() => {
    const ro = new ResizeObserver(() => {
      const ratio = Math.min(
        1.7,
        devicePixelRatio,
        1920 / Math.max(1, canvas.clientWidth, canvas.clientHeight),
      );
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      version++;
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  });
  $effect(() => {
    if (version) paint(canvas.getContext("2d")!, frame);
  });
</script>

<canvas aria-hidden="true" bind:this={canvas} style="display:block;width:100%;height:100%"></canvas>
