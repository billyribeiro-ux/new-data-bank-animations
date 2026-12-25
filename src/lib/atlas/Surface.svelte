<script lang="ts">
  import { painter } from "./paint";
  let {
    id,
    word,
    palette,
    time = 0.19,
    quality = 1.5,
  }: { id: number; word: string; palette: number; time?: number; quality?: number } = $props();
  function mount(canvas: HTMLCanvasElement) {
    const c = canvas.getContext("2d");
    if (!c) return;
    const draw = painter(c, id, word, palette);
    function resize() {
      const k = Math.min(devicePixelRatio, quality);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * k));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * k));
      draw(time);
      canvas.dataset.ready = "true";
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    let mounted = true;
    document.fonts.ready.then(() => {
      if (mounted) draw(time);
    });
    $effect(() => draw(time));
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }
</script>

<canvas aria-hidden="true" {@attach mount}></canvas>

<style>
  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
</style>
