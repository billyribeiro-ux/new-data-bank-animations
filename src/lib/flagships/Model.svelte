<script lang="ts">
  import { onMount } from "svelte";
  import { picture, type Site, type Plan } from "./catalog";
  import { pose } from "./timeline";
  let {
    s,
    p,
    plan,
    quiet,
    freeze = false,
  }: { s: Site; p: number; plan: Plan; quiet: boolean; freeze?: boolean } = $props();
  let canvas: HTMLCanvasElement,
    ready = $state(false),
    refresh = () => {};
  const frame = $derived(pose(s, p));
  $effect(() => {
    void [p, plan.level, plan.finish, plan.yaw, quiet, freeze];
    refresh();
  });
  onMount(() => {
    let dead = false,
      cleanup = () => {};
    async function setup() {
      if (!window.WebGL2RenderingContext) return;
      const { stage } = await import("./stage");
      if (dead) return;
      const app = stage(canvas, true),
        draw = app.load(s);
      let x = 0,
        y = 0,
        tx = 0,
        ty = 0,
        t = 0,
        raf = 0,
        last = 0,
        dirty = true,
        quality = 1,
        samples = 0,
        slow = 0;
      function loop(now: number) {
        raf = 0;
        if (dead || document.hidden) return;
        const dt = Math.min(0.067, Math.max(0, (now - last) / 1000));
        if (dirty || !last || dt >= 0.015 || quiet) {
          // Resize only on a sustained drop. Skip idle time when a tab or chapter resumes.
          if (last && !quiet && !freeze && now - last < 300) {
            samples++;
            if (dt > 0.038) slow++;
            if (samples >= 12) {
              if (slow >= 7) quality = Math.max(0.55, quality * 0.78);
              samples = slow = 0;
            }
          }
          dirty = false;
          if (!quiet) {
            x += (tx - x) * dt * 5;
            y += (ty - y) * dt * 5;
            t += dt;
          }
          last = now;
          const w = canvas.clientWidth,
            h = canvas.clientHeight;
          if (!w || !h) return;
          const ratio = Math.min(devicePixelRatio, 1.65, 1350 / w, 960 / h) * quality;
          draw(
            Math.round(w * ratio),
            Math.round(h * ratio),
            p,
            t,
            plan.level / 100,
            frame.open,
            (plan.yaw * Math.PI) / 180 + x,
            plan.finish,
            frame.zoom,
            y,
          );
          ready = true;
          canvas.dataset.position = p.toFixed(4);
          canvas.dataset.quality = quality.toFixed(2);
        }
        if (!quiet && !freeze) raf = requestAnimationFrame(loop);
      }
      function restart() {
        dirty = true;
        if (!raf) raf = requestAnimationFrame(loop);
      }
      function move(e: PointerEvent) {
        if (e.pointerType !== "touch") {
          tx = (e.clientX / innerWidth - 0.5) * 0.6;
          ty = (e.clientY / innerHeight - 0.5) * 0.31;
        }
      }
      function lost() {
        ready = false;
        cancelAnimationFrame(raf);
      }
      const ro = new ResizeObserver(restart);
      ro.observe(canvas);
      window.addEventListener("pointermove", move);
      document.addEventListener("visibilitychange", restart);
      canvas.addEventListener("webglcontextlost", lost);
      refresh = restart;
      restart();
      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        window.removeEventListener("pointermove", move);
        document.removeEventListener("visibilitychange", restart);
        canvas.removeEventListener("webglcontextlost", lost);
        app.destroy();
      };
    }
    setup().catch(() => (ready = false));
    return () => {
      dead = true;
      cleanup();
    };
  });
</script>

<div class="sf-model" style:--side={frame.side} style:--open={frame.open}>
  <div class="sf-shadow"></div>
  <img alt="" src={picture(s)} style:opacity={ready ? 0 : 1} />
  <canvas
    bind:this={canvas}
    style:opacity={ready ? 1 : 0}
    aria-label={s.subject + " — " + s.control}
  ></canvas>
</div>
