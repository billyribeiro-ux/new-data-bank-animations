<script lang="ts">
  import { getContext } from "svelte";
  import { studies } from "#lib/motion/catalog";
  import { limitText } from "#lib/motion/editions";
  let {
    id,
    word,
    position = 0,
    playing = true,
    preview = false,
    photos,
  }: {
    id: number;
    word: string;
    position?: number;
    playing?: boolean;
    preview?: boolean;
    photos?: string[];
  } = $props();
  const stage = getContext<{ reduced: boolean }>("stage");
  function mount(el: HTMLCanvasElement) {
    let frame = 0,
      dead = false,
      shown = false,
      elapsed = 0,
      previous = 0;
    let engine: typeof import("#lib/motion/render") | undefined;
    const study = studies[id];
    let media: HTMLImageElement[] | undefined;
    const phrase = word.slice(0, limitText(study.group));
    function resize() {
      const ratio = preview ? 1 : Math.min(devicePixelRatio, 1.7);
      el.width = Math.max(1, Math.round(el.clientWidth * ratio));
      el.height = Math.max(1, Math.round(el.clientHeight * ratio));
      previous = 0;
      request();
    }
    function request() {
      if (!dead && shown && engine && !frame && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      frame = 0;
      if (!shown || dead || !engine) return;
      const live = !preview && playing && !stage.reduced && Math.abs(position) < 1;
      if (previous && live) elapsed += Math.min(60, now - previous);
      previous = now;
      const t =
        stage.reduced || preview
          ? 0.41
          : 0.5 + 0.43 * Math.sin(elapsed * 0.00039 + position * 1.7 - 0.2);
      engine.draw(el, study, t, phrase, -1, media);
      el.dataset.painted = "yes";
      if (live) request();
    }
    const ro = new ResizeObserver(resize);
    async function start() {
      const api = await import("#lib/motion/render");
      if (dead) return;
      if (photos && (study.group === 29 || study.group === 30)) {
        media = await Promise.all(
          photos.slice(0, 2).map(async (key) => {
            const img = new Image();
            img.src = "/images/" + key + ".webp";
            await img.decode();
            return img;
          }),
        );
      } else await Promise.all([api.prepare(id), document.fonts.ready]);
      if (dead) return;
      engine = api;
      resize();
    }
    let started = false;
    const io = new IntersectionObserver((entries) => {
      shown = entries.some((e) => e.isIntersecting);
      if (shown && !started) {
        started = true;
        void start();
      } else request();
    });
    io.observe(el);
    ro.observe(el);
    document.addEventListener("visibilitychange", request);
    $effect(() => {
      void stage.reduced;
      void playing;
      void position;
      request();
    });
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", request);
    };
  }
</script>

{#key id + ":" + word}
  <canvas {@attach mount} aria-label={studies[id].title + " · " + word}></canvas>
{/key}

<style>
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
  }
</style>
