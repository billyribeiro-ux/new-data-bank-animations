<script lang="ts">
  import { onMount } from "svelte";
  import { renderer, type Frame } from "./renderer";
  let { frame }: { frame: Frame } = $props();
  let canvas: HTMLCanvasElement;
  let device = $state.raw<ReturnType<typeof renderer>>(),
    revision = $state(0);
  onMount(() => {
    const r = renderer(canvas);
    device = r;
    const observer = new ResizeObserver(() => {
      const ratio = Math.min(
        devicePixelRatio,
        1.65,
        1450 / Math.max(1, canvas.clientWidth, canvas.clientHeight),
      );
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      revision++;
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      r.destroy();
    };
  });
  $effect(() => {
    if (revision) device?.draw(frame);
  });
</script>

<canvas bind:this={canvas} aria-hidden="true" style="display:block;width:100%;height:100%"></canvas>
