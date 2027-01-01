<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import Brand from "#lib/lens/Brand.svelte";
  import { sites } from "#lib/lens/editorial/index.ts";
  import { kinds, recipes, type Recipe } from "#lib/lens/catalog.ts";
  import { pad, url, sample, veil, typeTransform, timing, lag } from "#lib/lens/score.ts";
  import type { Art } from "#lib/lens/art/index";
  import "#lib/lens/style.css";
  let selected = $state.raw(recipes[0]),
    playing = $state(false),
    progress = $state(0.36),
    ready = $state(false),
    canvas: HTMLCanvasElement;
  const group = $derived(recipes.filter((r) => r.kind === selected.kind)),
    s = $derived(sites[selected.id]),
    n = $derived(group.findIndex((r) => r.key === selected.key)),
    a = $derived(selected.first),
    b = $derived(selected.second);
  const phase = $derived(selected.kind === "Scroll" ? timing(b, progress) : progress),
    pose = $derived(selected.kind === "Scroll" ? sample(a, phase, 0) : null);
  const wipe = $derived(
    selected.kind === "Transition" ? veil(a, b, 1 - Math.abs(progress * 2 - 1)) : null,
  );
  let reload = () => {};
  function choose(r: Recipe) {
    selected = r;
    progress = 0.36;
    void goto("/lens/studio/?sample=" + r.key, { shallow: true, replace: true });
    reload();
  }
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            {
              ...selected,
              example: s.name,
              solo: location.origin + url(s, 0, true),
              source:
                selected.kind === "Camera"
                  ? "art/camera.ts"
                  : selected.kind === "Shader"
                    ? "art/finish.ts"
                    : "score.ts",
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    link.download = selected.key + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  }
  onMount(() => {
    selected =
      recipes.find((r) => r.key === new URL(location.href).searchParams.get("sample")) ??
      recipes[0];
    playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false,
      art: Art | undefined,
      raf = 0,
      last = 0,
      drawn = "";
    import("#lib/lens/art/index").then((m) => {
      if (gone) return;
      reload = () => {
        art?.dispose();
        art = m.mountArt(canvas, s);
        drawn = "";
      };
      reload();
      function tick(t: number) {
        if (gone) return;
        if (playing) progress = (progress + Math.min(50, t - last) / 5400) % 1;
        last = t;
        const width = Math.max(1, canvas.clientWidth),
          height = Math.max(1, canvas.clientHeight);
        const key = [width, height, phase].join();
        if (drawn !== key) {
          art?.draw({
            width,
            height,
            p: phase * (selected.kind === "Camera" ? 14 : 1),
            x: 0,
            y: 0,
            t: 0,
            velocity: 0,
            quiet: true,
          });
          drawn = key;
          ready = true;
        }
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      art?.dispose();
    };
  });
</script>

<svelte:head>
  <title>Lens — Motion studies</title>
</svelte:head>
<div class="lens studies" data-ready={ready} data-sample={selected.key} style:--spot={s.colors[2]}>
  <header><Brand /><a href="/lens/lab/" data-sveltekit-reload>Lab ↗</a></header>
  <main>
    <section class="screen">
      <canvas
        bind:this={canvas}
        aria-label={s.name}
        style:transform={
          pose
            ? "translate(" +
              pose.dx +
              "%," +
              pose.dy +
              "%) scale(" +
              pose.z +
              ") rotate(" +
              pose.deg +
              "deg)"
            : ""
        }
        style:filter={pose ? "blur(" + pose.blur + "px)" : ""}
      ></canvas>
      {#if wipe}
        <div class="plate" style:clip-path={wipe.clip} style:transform={wipe.transform}>
          {s.name}
        </div>
      {/if}
      {#if selected.kind === "Type"}
        <h2 aria-label="Motion">
          {#each [..."Motion"] as ch, i}
            <span
              style:transform={typeTransform(
                a,
                Math.sign(progress - 0.5) *
                  Math.abs(2 * progress - 1) ** (1 + lag(b, i, 6, Math.floor(i / 2))),
              )}
            >
              {ch}
            </span>
          {/each}
        </h2>
      {/if}
      <div class="seek">
        <button aria-label="Play or pause" onclick={() => (playing = !playing)}>
          {playing ? "Ⅱ" : "▶"}
        </button>
        <input
          aria-label="Scrub"
          min="0"
          max="1"
          step=".001"
          type="range"
          bind:value={progress}
          oninput={() => (playing = false)}
        /><small>{Math.round(progress * 100)}%</small>
      </div>
    </section>
    <section class="desk">
      <small>Lens　/　600 studies</small>
      <h1>Motion studies</h1>
      <label>
        Collection<select
          aria-label="Collection"
          value={selected.kind}
          onchange={(e) => choose(recipes.find((r) => r.kind === e.currentTarget.value)!)}
        >
          {#each kinds as k}
            <option value={k}>{k} · {recipes.filter((r) => r.kind === k).length}</option>
          {/each}
        </select>
      </label>
      <label>
        Sample<select
          aria-label="Sample"
          value={selected.key}
          onchange={(e) => choose(group.find((r) => r.key === e.currentTarget.value)!)}
        >
          {#each group as item, i}
            <option value={item.key}>{pad(i + 1, 3)} · {item.label}</option>
          {/each}
        </select>
      </label>
      {#if selected.formula}<code>{selected.formula}</code>{/if}
      <nav>
        <button
          class="ln-round"
          aria-label="Previous sample"
          onclick={() => choose(group[(n + group.length - 1) % group.length])}
        >
          ←
        </button><button
          class="ln-round"
          aria-label="Next sample"
          onclick={() => choose(group[(n + 1) % group.length])}
        >
          →
        </button>
        <button class="ln-text" onclick={download}>Recipe ↓</button>
      </nav>
      <a href={url(s)} data-sveltekit-reload>Watch {s.name} ↗</a>
    </section>
  </main>
</div>

<style>
  .studies {
    --ink: #fff8e9;
    --matte: #101011;
    min-height: 100dvh;
  }
  main {
    display: grid;
    grid-template-columns: 1.85fr 1fr;
    gap: 4vw;
    margin-inline: var(--pad);
    padding-bottom: 6vh;
  }
  .screen {
    min-height: 75dvh;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    background: #080809;
    border-radius: 10px;
  }
  canvas,
  .plate,
  h2 {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font: 400 min(12vw, 18vh)/1 "Instrument Serif";
    letter-spacing: -0.055em;
  }
  .plate {
    background: var(--spot);
    color: #111;
    font-size: 6vw;
  }
  .desk {
    display: flex;
    flex-direction: column;
    gap: 20px;
    justify-content: center;
    min-width: 0;
  }
  h1 {
    font: 400 5vw/0.95 "Instrument Serif";
    letter-spacing: -0.05em;
  }
  label {
    display: grid;
    gap: 8px;
    grid-template-columns: minmax(0, 1fr);
  }
  label select {
    color: var(--ink);
    background: #202023;
    padding: 0.95em;
    border-radius: 6px;
    min-height: 48px;
  }
  code {
    overflow-wrap: anywhere;
    color: #ece1cf;
  }
  .desk a {
    align-self: flex-start;
  }
  .seek {
    display: flex;
    align-items: center;
    gap: 15px;
    position: absolute;
    bottom: 18px;
    left: 4%;
    right: 4%;
    padding: 2px 16px;
    background: #0009;
    border-radius: 10px;
  }
  .seek input {
    flex: 1;
    min-width: 0;
    accent-color: var(--spot);
  }
  .seek button {
    width: 32px;
  }
  @media (max-width: 790px) {
    main {
      grid-template-columns: 100%;
    }
    .screen {
      min-height: 39dvh;
    }
    .desk {
      gap: 12px;
    }
    h1 {
      font-size: 48px;
    }
    .plate {
      font-size: 10vw;
    }
  }
</style>
