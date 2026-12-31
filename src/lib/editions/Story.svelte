<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { follow } from "../flagships/timeline";
  import {
    route,
    entry,
    pad,
    link,
    total,
    motions,
    sections,
    save,
    csv,
    csvHeader,
    type Collection,
    type Factory,
  } from "./catalog";
  import Stage from "./Stage.svelte";
  import "./style.css";
  let { c, id, factory }: { c: Collection; id: number; factory: Factory } = $props();
  const e = $derived(route(c, id));
  let box: HTMLDivElement, index: HTMLDialogElement;
  let solo = $state(-1),
    progress = $state(0),
    invalid = $state(false),
    ready = $state(false),
    pause = $state(false),
    reduce = $state(false),
    seek = (i: number) => {
      void i;
    };
  let levels = $state(Array<number>(12).fill(50)),
    kept = $state<number[]>([]),
    message = $state("");
  const key = $derived(c.key + ":" + e.slug);
  const at = $derived(Math.round(progress)),
    part = $derived(e.chapters[at]),
    sub = $derived(c.subjects[part.world]),
    quiet = $derived(reduce || pause);
  const delta = $derived(quiet ? 0 : progress - at),
    cut = $derived(Math.abs(delta) * 2),
    show = $derived(
      Math.abs(delta) > 0.16 && ((part.beat === 3 && delta > 0) || (part.beat === 0 && delta < 0)),
    ),
    amount = $derived(show ? Math.max(0, (cut - 0.32) / 0.68) : 0);
  const gesture = $derived(e.motion);
  function keep(world: number) {
    kept = kept.includes(world) ? kept.filter((w) => w !== world) : [...kept, world];
  }
  function cache() {
    try {
      localStorage.setItem(key, JSON.stringify({ levels, kept }));
    } catch {
      /* private storage */
    }
  }
  $effect(() => {
    if (ready) {
      JSON.stringify([levels, kept]);
      const token = setTimeout(cache, 130);
      return () => clearTimeout(token);
    }
  });
  onMount(() => {
    const arg = new URL(location.href).searchParams.get("solo");
    if (arg !== null) {
      if (!/^\d\d$/.test(arg) || Number(arg) < 1 || Number(arg) > sections) {
        invalid = true;
        return;
      }
      progress = solo = Number(arg) - 1;
    }
    try {
      const draft = JSON.parse(localStorage.getItem(key) || "null");
      if (
        Array.isArray(draft?.levels) &&
        draft.levels.length === 12 &&
        draft.levels.every((n: number) => Number.isInteger(n) && n >= 0 && n <= 100)
      )
        levels = draft.levels;
      if (Array.isArray(draft?.kept))
        kept = [
          ...new Set<number>(
            draft.kept.filter((n: number) => Number.isInteger(n) && n >= 0 && n < 12),
          ),
        ];
    } catch {
      /* Corrupt state is ignored. */
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function motion() {
      reduce = mq.matches;
    }
    motion();
    mq.addEventListener("change", motion);
    const rail = follow(
      box,
      e,
      solo,
      (p) => {
        if (at !== Math.round(p)) {
          message = "";
          if (document.activeElement?.closest(".ed-panel"))
            (document.activeElement as HTMLElement).blur();
        }
        progress = reduce ? Math.round(p) : p;
      },
      () => quiet,
      (url) => void goto(url, { shallow: true, replace: true }),
    );
    seek = rail.seek;
    ready = true;
    window.addEventListener("pagehide", cache);
    return () => {
      cache();
      window.removeEventListener("pagehide", cache);
      mq.removeEventListener("change", motion);
      rail.destroy();
    };
  });
  function go(i: number) {
    index.close();
    if (i < 0 || i >= sections) return;
    if (solo >= 0) location.assign(link(e, i, false));
    else seek(i);
  }
  function frame() {
    const canvas = box.querySelector("canvas");
    if (canvas?.dataset.rendered !== "true") {
      message = "Live rendering unavailable";
      return;
    }
    const name = e.slug + "-" + pad(at + 1) + ".png";
    canvas.toBlob((blob) => {
      if (blob) {
        save(name, blob);
        message = "Saved " + name;
      } else message = "Unable to save this frame";
    });
  }
  function notebook() {
    save(
      e.slug + ".json",
      JSON.stringify(
        {
          edition: e.slug,
          medium: c.tag,
          palette: e.palette.name,
          transition: motions[e.motion],
          saved: kept.map((i) => ({
            title: c.subjects[i].name,
            setting: levels[i],
            scene: location.origin + link(e, e.order.indexOf(i) * 4 + 2),
          })),
        },
        null,
        2,
      ),
    );
  }
</script>

<svelte:head>
  <title>{e.subject.name} · {e.palette.name} · {c.title} {pad(id + 1, 6)}</title>
  <meta name="description" content={e.subject.note + " " + c.description} />
</svelte:head>
<div
  class={[
    "ed ed-story ed-" + c.key + " ed-font" + e.font,
    { "ed-solo": solo >= 0 || invalid, "ed-quiet": quiet },
  ]}
  bind:this={box}
  data-site={e.slug}
  data-ready={ready}
  data-chapter={at + 1}
  data-medium={c.tag}
  style:--accent={e.palette.colors[1]}
  style:--tone={e.palette.colors[4]}
  style:--count={sections}
>
  <div class="ed-pin">
    {#if invalid}
      <a data-sveltekit-reload href={link(e)}>Unknown section · View site ↗</a>
    {:else}
      <div class="ed-art">
        <Stage
          {factory}
          {e}
          world={part.world}
          position={progress - part.stop * 4}
          {quiet}
          level={levels[part.world] / 100}
        />
      </div>
      <div class="ed-shade"></div>
      <header>
        <a class="ed-logo" data-sveltekit-reload href={"/" + c.key + "/"}>
          <b>✳</b> {c.title}
        </a><small class="ed-wide">{c.tag}　 /　Edition {pad(id + 1, 6)}</small>
        <button
          disabled={reduce}
          aria-label={pause ? "Resume motion" : "Pause motion"}
          onclick={() => (pause = !pause)}
        >
          {quiet ? "▶" : "Ⅱ"}
        </button>
        <button
          onclick={() => {
            index.showModal();
            index.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
          }}
        >
          Scenes　☰
        </button>
      </header>
      <main>
        {#key at}
          <section
            class={"ed-panel sf-scroll ed-beat" + part.beat}
            style:--len={part.title.length}
            style:--delta={delta}
            style:opacity={Math.max(0, 1 - cut * 1.16)}
          >
            <small><i></i>{pad(part.stop + 1)}　/　12　　{sub.label}</small>
            {#if part.beat === 0}
              <h1>{sub.name}</h1>
              <button class="ed-solid" onclick={() => go(at + 1)}>
                {at === 0 ? "Begin" : "Explore"}　↓
              </button>
            {:else if part.beat === 1}
              <h2>{sub.name}</h2>
              <p>{sub.note}</p>
              <button onclick={() => go(at + 1)}>{sub.control}　↗</button>
            {:else if part.beat === 2}
              <h2>{sub.control}</h2>
              <p>{sub.detail}</p>
              <label>
                {levels[part.world]}%
                <input
                  type="range"
                  aria-label={sub.control}
                  min="0"
                  max="100"
                  bind:value={levels[part.world]}
                />
              </label>
              <div class="ed-row">
                <button onclick={() => (levels[part.world] = 50)}>Reset</button><button
                  onclick={() => go(at + 1)}
                >
                  View print →
                </button>
              </div>
            {:else}
              <h2>{sub.caption}</h2>
              <div class="ed-row">
                <button aria-pressed={kept.includes(part.world)} onclick={() => keep(part.world)}>
                  {kept.includes(part.world) ? "★ Saved" : "☆ Collect"}
                </button><button onclick={frame}>Save PNG ↓</button>
              </div>
              {#if message}<small role="status">{message}</small>{/if}
              {#if at === 47}
                <footer>
                  <button onclick={() => go(0)}>Replay</button><button
                    disabled={!kept.length}
                    onclick={notebook}
                  >
                    Collection ↓
                  </button><a href={link(entry(c, (id + 17311) % total))} data-sveltekit-reload>
                    Next site ↗
                  </a>
                </footer>
              {:else}
                <button class="ed-solid" onclick={() => go(at + 1)}>
                  Next · {e.chapters[at + 1].title} →
                </button>
              {/if}
            {/if}
          </section>
        {/key}
      </main>
      <nav aria-label="Sections">
        <button aria-label="Previous section" disabled={at === 0} onclick={() => go(at - 1)}>
          ←
        </button>
        <small aria-live="polite">
          {pad(at + 1)} / 48　<span class="ed-wide">{part.title}</span>
        </small>
        <div class="ed-ticks">
          {#each e.order as _, i}
            <i style:--fill={Math.max(0, Math.min(1, (progress + 1 - i * 4) / 4))}></i>
          {/each}
        </div>
        <a href={link(e, at, solo < 0)} data-sveltekit-reload>
          {solo >= 0 ? "Full site" : "Solo"} ↗
        </a>
        <button aria-label="Next section" disabled={at === 47} onclick={() => go(at + 1)}>→</button>
      </nav>
      {#if amount > 0}
        <div
          class={"ed-cut cut" + gesture}
          style:--reveal={Math.min(1, amount * 1.16)}
          aria-hidden="true"
        >
          {#each Array(12) as _, i}<i style:--n={i}></i>{/each}
        </div>
      {/if}
    {/if}
    <dialog bind:this={index} aria-label="Scene index">
      <div class="ed-bar">
        <button
          onclick={() => save(e.slug + ".csv", csvHeader + csv(c, e, location.origin), "text/csv")}
        >
          CSV ↓
        </button><button onclick={notebook} disabled={!kept.length}>
          Saved · {kept.length} ↓
        </button><button onclick={() => index.close()}>Close ×</button>
      </div>
      {#each e.chapters as ch}
        <div class="ed-item">
          <button aria-current={at === ch.index ? "step" : undefined} onclick={() => go(ch.index)}>
            {pad(ch.index + 1)}　{ch.title}
          </button><a data-sveltekit-reload href={link(e, ch.index)}>Solo ↗</a>
        </div>
      {/each}
    </dialog>
  </div>
</div>
