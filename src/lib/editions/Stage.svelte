<script lang="ts">
  import { onMount } from "svelte";
  import type { Entry, Factory, Renderer } from "./catalog";
  let {
    factory,
    e,
    world,
    position,
    quiet,
    level,
    card = false,
  }: {
    factory: Factory;
    e: Entry;
    world: number;
    position: number;
    quiet: boolean;
    level: number;
    card?: boolean;
  } = $props();
  let canvas: HTMLCanvasElement,
    ready = $state(false),
    failed = $state(false);
  let refresh = () => {};
  $effect(() => {
    void [world, position, level, quiet, e.id];
    refresh();
  });
  onMount(() => {
    let loop = 0,
      dead = false,
      visible = false,
      app: Renderer | undefined,
      starting = false,
      t = 0,
      last = 0,
      dirty = true,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0;
    function schedule() {
      if (visible && !document.hidden && !dead && !loop && !failed)
        loop = requestAnimationFrame(frame);
    }
    function update() {
      dirty = true;
      schedule();
    }
    function fail() {
      failed = true;
      ready = false;
    }
    function frame(now: number) {
      loop = 0;
      if (dead || !visible || document.hidden) return;
      if (!app) {
        if (!starting) {
          starting = true;
          factory(canvas)
            .then((value) => {
              if (dead) value.dispose();
              else {
                app = value;
                update();
              }
            })
            .catch(fail);
        }
        return;
      }
      const dt = now - last;
      if (dirty || dt >= 15) {
        dirty = false;
        last = now;
        const w = canvas.clientWidth,
          h = canvas.clientHeight;
        if (!w || !h) return;
        const d = card ? Math.min(1, 600 / w) : Math.min(devicePixelRatio, 1.6, 1750 / w, 1350 / h);
        if (!quiet) {
          t += Math.min(0.06, dt / 1000);
          x += (tx - x) * 0.065;
          y += (ty - y) * 0.065;
        }
        try {
          app.draw(Math.round(w * d), Math.round(h * d), {
            world,
            entry: e,
            level,
            position,
            time: t,
            pan: x,
            tilt: y,
          });
          ready = true;
          canvas.dataset.world = String(world);
          canvas.dataset.progress = String(position);
        } catch (err) {
          console.error(err);
          fail();
        }
      }
      if (!quiet) schedule();
    }
    function aim(evt: PointerEvent) {
      tx = (evt.clientX / innerWidth) * 2 - 1;
      ty = (evt.clientY / innerHeight) * 2 - 1;
    }
    const io = new IntersectionObserver(
      (items) => {
        visible = items[0].isIntersecting;
        update();
      },
      { rootMargin: "120px" },
    );
    io.observe(canvas);
    const resize = new ResizeObserver(update);
    resize.observe(canvas);
    if (!card) window.addEventListener("pointermove", aim);
    document.addEventListener("visibilitychange", update);
    canvas.addEventListener("webglcontextlost", fail);
    refresh = update;
    return () => {
      dead = true;
      cancelAnimationFrame(loop);
      io.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pointermove", aim);
      canvas.removeEventListener("webglcontextlost", fail);
      app?.dispose();
    };
  });
</script>

<canvas
  bind:this={canvas}
  data-rendered={ready}
  class={{ failed }}
  aria-label={e.collection + " artwork"}
></canvas>
{#if failed}
  <img
    class="ed-fallback"
    src={"/" + e.collection + "-art/" + world + "-" + e.ink + ".webp"}
    alt="Static study"
  />
{/if}
