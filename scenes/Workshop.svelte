<script lang="ts">
  import { getContext, onMount, untrack } from "svelte";
  import { saveFile } from "#lib/catalog";
  import Panel from "#lib/Panel.svelte";
  import type { Addition } from "./editions";
  import Board from "./Board.svelte";
  import { plans, outcome, duration } from "./plans";
  let { site, go, progress }: { site: Addition; go: (i: number) => void; progress: number } =
    $props();
  const stage = getContext<{ reduced: boolean }>("stage");
  const plan = $derived(plans[site.slug]);
  let selected = $state(untrack(() => [...plan.initial]));
  let book = $state("Solstice"),
    running = $state(false),
    elapsed = $state(0);
  const values = $derived(
    plan.settings.map(
      (choices, i) => choices[selected[i]] ?? (i === 0 ? book.trim() || "Untitled" : "Preview"),
    ),
  );
  const result = $derived(outcome(site.slug, values, selected));
  const total = $derived(site.slug === "tempo" ? duration(values.map(parseFloat)) : 1);
  const light = $derived(["garden", "pressroom", "desk", "parcel"].includes(site.slug));
  const swapped = $derived(["metro", "courts", "pressroom"].includes(site.slug));
  function flipSide(i: number) {
    return [2, 3, 6].includes(i) !== swapped;
  }
  const slide = $derived.by(() => {
    const k = Math.floor(progress),
      t = progress - k;
    return (
      (flipSide(k) ? -1 : 1) * Math.cos((flipSide(k) !== flipSide(k + 1) ? 1 : 0) * t * Math.PI)
    );
  });
  function toggle() {
    if (elapsed >= total) elapsed = 0;
    running = !running;
  }
  onMount(() => {
    let old = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      if (running) {
        elapsed = Math.min(total, elapsed + (now - old) / (site.slug === "tempo" ? 1000 : 2100));
        if (elapsed >= total) running = false;
      }
      old = now;
    }, 40);
    return () => clearInterval(interval);
  });
  function download() {
    const lines = values.flatMap((val, i) =>
      plan.settings[i].length || i === 0 ? [site.chapters[i + 1] + " — " + val] : [],
    );
    if (site.slug === "garden") {
      const cols = Number(values[1]);
      for (let j = 0; j < Number(values[0]); j++)
        lines.push(
          Array.from({ length: cols }, (_, k) => values[2 + ([j, k, j + k][selected[4]] % 2)]).join(
            " / ",
          ),
        );
    }
    saveFile(
      site.slug + ".txt",
      [site.name, site.chapters[7], ...lines, result, "Illustrative local plan"].join("\n"),
    );
  }
</script>

<div
  class={["workshop", { swapped, light, compact: [2, 3, 5, 6, 7].includes(Math.round(progress)) }]}
  style:--paper={plan.paper}
  style:--display={plan.font}
>
  {#each site.chapters.slice(0, 8) as label, i (label)}
    <Panel index={i} design={"tool " + (light ? "paper" : "")}>
      <div class={["word", { opposite: flipSide(i), review: i === 7 }]}>
        <div class="eyebrow">
          {site.subject} · {i === 0 ? "Intro" : i === 7 ? "Summary" : "Step 0" + i + " / 06"}
        </div>
        {#if i === 0}
          <h1>{plan.title}</h1>
          <p>{plan.intro}</p>
          <button class="action" onclick={() => go(1)}>{plan.verb}</button>
        {:else if i < 7}
          <h2>{label}</h2>
          {#if plan.settings[i - 1].length}
            <div class={["tabs", { list: i === 3 || i === 5, blocks: i === 2 || i === 6 }]}>
              {#each plan.settings[i - 1] as opt, k (opt)}
                <button
                  aria-pressed={selected[i - 1] === k}
                  onclick={() => {
                    selected[i - 1] = k;
                    running = false;
                    elapsed = 0;
                  }}
                >
                  {#if i === 3 || i === 5}<small>0{k + 1}</small>{/if}
                  {opt}
                  {#if i === 3 || i === 5}<span>{k === selected[i - 1] ? "●" : "○"}</span>{/if}
                </button>
              {/each}
            </div>
          {:else if site.slug === "pressroom"}
            <input type="text" maxlength="12" aria-label="Book title" bind:value={book} />
          {:else}
            <div class="tabs">
              <button onclick={toggle}>
                {running ? "Pause" : elapsed >= total ? "Replay" : elapsed ? "Resume" : "Start"}
              </button>
              <button
                onclick={() => {
                  running = false;
                  elapsed = 0;
                }}
              >
                Reset
              </button>
            </div>
          {/if}
          <p>{result}</p>
          <button class="line" onclick={() => go(i + 1)}>{site.chapters[i + 1]}</button>
        {:else}
          <h2>{label}</h2>
          <div class="ledger">
            {#each values as val, j (j)}
              {#if plan.settings[j].length || j === 0}
                <button onclick={() => go(j + 1)}>
                  <span>{site.chapters[j + 1]}</span>{val} ↗
                </button>
              {/if}
            {/each}
          </div>
          <strong>{result}</strong>
          <div class="tabs">
            <button class="action" onclick={download}>Save plan</button><button
              onclick={() => go(1)}
            >
              Edit
            </button>
          </div>
        {/if}
      </div>
    </Panel>
  {/each}
  <div
    class="visual"
    style:--side={slide}
    style:--alpha={stage.reduced ? 1 : 1 - 0.52 * Math.sin(progress * Math.PI) ** 8}
    style:opacity={"calc(var(--alpha) * " + Math.min(1, 8 - progress) + ")"}
  >
    <Board id={site.slug} {values} {selected} {progress} {elapsed} quiet={stage.reduced} />
  </div>
</div>

<style>
  .workshop {
    position: absolute;
    inset: 0;
    background: var(--ink);
    color: white;
  }
  .workshop.light {
    background: var(--paper);
    color: var(--ink);
  }
  :global(.panel.tool) {
    background: none;
  }
  .word {
    position: absolute;
    inset: auto var(--g) calc(var(--foot) + 2dvh);
    display: grid;
    gap: 1.75dvh;
    justify-items: start;
    align-content: center;
    opacity: clamp(0, 1 - var(--distance) * 2.2, 1);
    translate: 0 calc(var(--offset) * 9vh);
  }
  .visual {
    container-type: inline-size;
    position: absolute;
    top: var(--head);
    left: 50%;
    transform: translate(-50%, 0);
    width: min(88vw, 40dvh);
    aspect-ratio: 1;
    color: var(--accent);
    display: grid;
    place-items: center;
    perspective: 1200px;
    pointer-events: none;
  }
  h1,
  h2 {
    font-size: clamp(37px, min(13vw, 6.5dvh), 125px);
    line-height: 1;
    letter-spacing: -0.055em;
  }
  strong {
    font-size: clamp(16px, 2vw, 25px);
  }
  .eyebrow {
    color: var(--accent);
  }
  .tabs.list {
    display: grid;
    gap: 0;
    width: 100%;
  }
  .tabs.list button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 3vw;
    justify-content: space-between;
    text-align: left;
    border-width: 1px 0 0;
    border-radius: 0;
    border-color: color-mix(in srgb, currentColor 35%, transparent);
  }
  .tabs.list small {
    font: 11px var(--mono);
  }
  .tabs.blocks {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    width: 100%;
  }
  .tabs.blocks button {
    border-radius: 6px;
    min-height: clamp(44px, 7dvh, 80px);
    font-size: clamp(14px, 1.52vw, 25px);
  }
  .ledger {
    width: 100%;
    display: grid;
    gap: 0 3vw;
  }
  .ledger button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid color-mix(in srgb, currentColor 45%, transparent);
    font-size: 14px;
    overflow-wrap: anywhere;
    gap: 4px;
  }
  @media (max-width: 759px) {
    .word.review {
      gap: 1.15dvh;
    }
    .review h2 {
      font-size: min(10vw, 5.5dvh);
    }
    .ledger {
      grid-template-columns: 1fr 1fr;
    }
    .ledger button {
      font-size: 12px;
    }
    .workshop.compact .visual {
      width: 31dvh;
    }
    .word:has(.list) {
      gap: 1dvh;
    }
  }

  .light .eyebrow {
    color: inherit;
  }
  .light .action,
  .light .tabs button[aria-pressed="true"] {
    color: var(--accent);
    background: var(--ink);
  }
  :global(.garden) .visual {
    background: #2d4d2e;
    border-radius: 5%;
  }
  :global(.tempo) h1,
  :global(.courts) h1 {
    text-transform: uppercase;
    font-size: clamp(52px, min(20vw, 10vh), 168px);
    font-style: italic;
    line-height: 0.85;
  }
  :global(.garden) h1 {
    font-style: italic;
  }
  @media (min-width: 760px) {
    .visual {
      inset: 50% auto auto 71%;
      width: min(46vw, 70dvh);
      transform: translate(-50%, -50%);
    }
    .word {
      inset: var(--head) 56% var(--foot) 6vw;
      gap: 3.1vh;
    }
    .workshop .visual {
      left: calc(50% + 21vw * var(--side));
    }
    .word.opposite {
      inset-inline: 54% 6%;
    }
    .tabs.list button {
      font-size: clamp(17px, 2vw, 32px);
      height: 7vh;
    }
    .word.review {
      gap: 1.7dvh;
    }
    .ledger button {
      font-size: clamp(13px, 1.23vw, 21px);
    }
    .review h2 {
      font-size: min(6vw, 10vh);
    }
    h1,
    h2 {
      font-size: min(7.9vw, 13vh);
    }
    :global(.metro) h2,
    :global(.pressroom) h2 {
      font-size: min(5.6vw, 10vh);
    }
    :global(.tempo) h1,
    :global(.courts) h1 {
      font-size: min(12vw, 20vh);
    }
  }
  @media (max-height: 680px) and (max-width: 759px) {
    .visual {
      width: 31dvh;
    }
    .word {
      gap: 7px;
      bottom: var(--foot);
    }
    .word p {
      font-size: 13px;
    }
  }
</style>
