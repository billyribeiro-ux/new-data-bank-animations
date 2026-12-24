<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile, number } from "#lib/catalog";
  import type { Addition } from "./editions";
  import { stories } from "./editorial";
  let { site, go, progress }: { site: Addition; go: (i: number) => void; progress: number } =
    $props();
  const story = $derived(stories[site.slug]);
  let picked = $state([0, 0, 0]);
  const values = $derived(story.options.map((list, i) => list[picked[i]]));
  const summary = $derived.by(() => {
    const [a, b, c] = picked;
    switch (site.slug) {
      case "kiri":
        return (
          "¥" +
          ((8800 + [650, 850, 0][a]) * (b + 1)).toLocaleString("en-US") +
          " · Two courses & drinks"
        );
      case "dune":
        return "€" + (a ? 340 : 220) * [1, 2, 3, 5][b] + " · Breakfast included";
      case "rivet":
        return "€" + (3750 + a * 160 + c * 220) + " · R/01 · 46 / 33";
      case "breakers":
        return ["Fri 19:00", "Sat 20:00", "Sun 18:30"][a] + " · €" + (b + 1) * (c === 2 ? 8 : 12);
      case "clay":
        return "€" + ([165, 88, 125][a] * (b + 1) + [8, 3, 0][c]) + " · Made to order";
      case "loom":
        return ["Pleated coat", "Single-button suit", "Gathered dress"][a] + " · Vol. IV";
      case "leaf":
        return (
          [70, 90, 55][a] +
          " °C · " +
          [3, 3, 5][a] * (b + 1) +
          " g · " +
          ([60, 30, 105][a] + (c - 1) * 15) +
          " seconds"
        );
      default:
        return [
          "Map a fallen log",
          "Draw the gaps between branches",
          "Mark the bends in the channel",
        ][a];
    }
  });
  function download() {
    const lines = story.order.map((step, j) => site.chapters[step] + " — " + values[j]);
    saveFile(
      site.slug + ".txt",
      [
        site.name,
        story.location,
        ...lines,
        summary,
        "Personal plan only · No order or reservation placed.",
      ].join("\n"),
    );
  }
</script>

<div class="editorial" style:--display={story.family} style:--paper={story.paper}>
  {#each story.spreads.split(" ") as layout, i (i)}
    <Panel
      index={i}
      design={[
        "spread",
        layout,
        ["window", "strip", "split", "object", "count", "ticket"].includes(layout) ? "paper" : "",
      ].join(" ")}
    >
      <figure class="plate">
        <img src={"/images/" + site.slug + story.photos[i] + ".webp"} alt={site.chapters[i]} />
        {#if layout === "strip"}
          <img
            class="echo"
            src={"/images/" + site.slug + ((story.photos[i] + 1) % 4) + ".webp"}
            alt=""
          />
        {/if}
      </figure>
      {#if site.slug === "rivet" && i === 1}
        <div class="gear" aria-hidden="true" style:rotate={progress * 135 + "deg"}></div>
      {/if}
      {#if layout === "count"}
        <b class="counting" aria-hidden="true">{values[1].split(" ")[0]}</b>
      {/if}
      <div class="word">
        <div class="eyebrow">{i ? "0" + i + "  /  " + site.chapters[i] : story.location}</div>
        {#if !i}
          <h1>{story.title}</h1>
          <button class="line" onclick={() => go(1)}>{story.invitation}</button>
        {:else}
          <h2>{story.copy[i - 1][0]}</h2>
          <p>{story.copy[i - 1][1]}</p>
          {#each story.order as step, j (step)}
            {#if i === step}
              <div class="tabs">
                {#each story.options[j] as opt, k (opt)}
                  <button aria-pressed={picked[j] === k} onclick={() => (picked[j] = k)}>
                    {opt}
                  </button>
                {/each}
              </div>
            {/if}
          {/each}
          <button class="line" onclick={() => go(i + 1)}>{site.chapters[i + 1]}</button>
        {/if}
      </div>
    </Panel>
  {/each}
  <Panel index={7} design="paper receipt">
    <div class="sheet">
      <img
        src={
          "/images/" +
          site.slug +
          story.photos[site.slug === "clay" ? picked[0] + 1 : story.order[0]] +
          ".webp"
        }
        alt=""
      />
      <div class="bill">
        <div class="eyebrow">{site.name} / {story.location}</div>
        <h2>{site.chapters[7]}</h2>
        {#each story.order as n, j (n)}
          <button class="row" onclick={() => go(n)}>
            <span>{number(j)} &nbsp; {site.chapters[n]}</span><strong>{values[j]} ↗</strong>
          </button>
        {/each}
        <p>{summary}</p>
        <button class="action" onclick={download}>{story.action}</button>
        <small>Personal copy only</small>
      </div>
    </div>
  </Panel>
</div>

<style>
  .editorial {
    display: contents;
  }
  :global(.panel.spread),
  :global(.panel.receipt) {
    background: var(--ink);
    color: #fff;
  }
  :global(.editorial .panel.paper) {
    background: var(--paper);
    color: #181714;
  }
  :global(.editorial .paper .tabs button[aria-pressed="true"]),
  :global(.editorial .action) {
    background: var(--ink);
    color: var(--accent);
  }
  .plate {
    position: absolute;
    inset: 0;
    overflow: hidden;
    translate: 0 calc(var(--offset) * -6vh);
  }
  .plate img {
    width: 100%;
    height: 100%;
    transform: scale(calc(1.05 + var(--distance) * 0.23))
      translate(calc(var(--mx) * 2%), calc(var(--my) * 2%));
  }
  .plate:after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(#0008, transparent 25%, transparent 35%, #000c);
  }
  .word {
    position: absolute;
    bottom: calc(var(--foot) + 4dvh);
    left: var(--g);
    right: var(--g);
    display: grid;
    justify-items: start;
    align-content: center;
    gap: clamp(10px, 1.9dvh, 26px);
    transform: translateY(calc(var(--offset) * 12dvh));
    opacity: clamp(0, 1.5 - var(--distance) * 1.8, 1);
  }
  .word p {
    max-width: 36ch;
    translate: 0 calc(var(--offset) * 7vh);
  }
  h1 {
    font-size: clamp(72px, min(24vw, 31dvh), 420px);
    line-height: 0.9;
    letter-spacing: -0.068em;
  }
  h2 {
    font-size: clamp(36px, min(12vw, 8dvh), 130px);
    line-height: 0.98;
  }
  :global(.rivet) h1,
  :global(.rivet) h2 {
    font-style: italic;
    text-transform: uppercase;
  }
  :global(.kiri) h1 {
    font-style: italic;
    color: #ffc899;
    font-size: min(45vw, 42vh);
  }
  :global(.leaf) h1 {
    font-style: italic;
  }
  :global(.poster) .word,
  :global(.arch) .word {
    text-align: center;
    justify-items: center;
  }
  :global(.poster) h1 {
    color: var(--accent);
    font-size: 26vw;
    letter-spacing: -0.1em;
    rotate: calc(var(--offset) * -8deg);
  }
  :global(.fashion) h1 {
    font-size: 27vw;
    letter-spacing: -0.09em;
  }
  :global(.machine) h1 {
    font-size: min(30vw, 32vh);
    color: var(--accent);
  }
  :global(.canopy) .word {
    top: var(--head);
    bottom: auto;
    text-shadow: 0 0 26px #111;
  }
  :global(.arch) h1 {
    font-size: min(20vw, 28vh);
  }
  :global(.arch) .plate {
    inset: var(--head) 8% 8%;
    border-radius: 50vw 50vw 0 0;
  }
  :global(.canopy) .plate img {
    transform-origin: center top;
  }
  :global(.full) .word {
    justify-items: end;
    text-align: right;
  }
  :global(.object) .plate,
  :global(.split) .plate,
  :global(.disc) .plate,
  :global(.window) .plate,
  :global(.duo) .plate,
  :global(.strip) .plate,
  :global(.swatch) .plate,
  :global(.count) .plate,
  :global(.ticket) .plate {
    inset: var(--head) var(--g) auto;
    height: 34dvh;
  }
  :global(.object) .plate,
  :global(.split) .plate {
    inset-inline: 0;
  }
  :global(.object) .plate {
    height: 49dvh;
  }
  :global(:is(.object, .window, .split, .duo, .disc, .strip, .swatch, .count, .ticket))
    .plate:after {
    display: none;
  }
  :global(.disc) .plate {
    width: 32dvh;
    height: 32dvh;
    left: 50%;
    translate: -50% 0;
    border-radius: 50%;
    rotate: calc(var(--offset) * -70deg);
  }
  :global(.ticket) .plate {
    clip-path: polygon(0% 0%, 100% 0%, 92% 100%, 8% 100%);
    height: 26dvh;
  }
  :global(.window) .plate {
    border-radius: 55% 55% 0 0;
  }
  :global(.duo) .plate {
    rotate: calc(-4deg + var(--offset) * 16deg);
    height: 29dvh;
  }
  :global(.swatch) .plate {
    height: 27dvh;
    clip-path: inset(0 0 0 calc(var(--distance) * 95%));
  }
  :global(.strip) .plate {
    display: flex;
    gap: 4%;
    rotate: calc(var(--offset) * 7deg);
    height: 29dvh;
  }
  :global(.strip) .plate img {
    width: 48%;
    min-width: 0;
  }
  :global(.strip) .echo {
    translate: 0 calc(var(--offset) * 26vh);
  }
  .counting {
    position: absolute;
    top: var(--head);
    left: var(--g);
    font: normal 30dvh/0.95 var(--display);
    color: white;
    letter-spacing: -0.08em;
    transform: translateX(calc(var(--offset) * -15vw));
  }
  .gear {
    position: absolute;
    top: var(--head);
    left: 50%;
    translate: -50% 0;
    width: 32dvh;
    aspect-ratio: 1;
    border: 5px dashed var(--accent);
    border-radius: 50%;
  }
  .sheet {
    position: absolute;
    inset: var(--head) var(--g) var(--foot);
    display: grid;
    align-content: center;
    gap: 3vh;
  }
  .sheet img {
    width: 100%;
    height: 20vh;
    border-radius: 50% 50% 0 0;
  }
  .bill {
    display: grid;
    align-content: center;
    gap: 1.4dvh;
    justify-items: start;
  }
  .row {
    width: 100%;
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #1116;
    font-size: clamp(13px, 1.3vw, 20px);
  }
  .bill small {
    font: 10px var(--mono);
  }
  @media (min-width: 760px) {
    :global(.leaf .count) .counting {
      font-size: 21vw;
    }
    :global(.rivet .machine) .plate img {
      object-position: 65% center;
    }

    .word {
      bottom: calc(var(--foot) + 5vh);
    }
    h2 {
      font-size: clamp(50px, min(7.4vw, 13vh), 170px);
    }
    :global(:is(.object, .window, .split, .duo, .disc, .strip, .swatch, .count, .ticket)) .word {
      inset: var(--head) 55% var(--foot) 6%;
    }
    :global(:is(.object, .window, .split, .duo, .disc, .strip, .swatch, .count, .ticket)) .plate {
      inset: var(--head) var(--g) var(--foot) 51%;
      width: auto;
      height: auto;
      translate: 0 calc(var(--offset) * -9vh);
    }
    :global(.split) .plate,
    :global(.object) .plate {
      inset: 0 0 0 52%;
    }
    :global(.object) .word h1 {
      font-size: 20vw;
    }
    :global(.disc) .plate,
    .gear {
      width: min(43vw, 69vh);
      height: min(43vw, 69vh);
      inset: 50% auto auto 74%;
      translate: -50% -50%;
    }
    :global(.window) .plate {
      inset: 15% 9% 15% 53%;
    }
    :global(.swatch) .plate,
    :global(.count) .plate {
      inset: 20% 0 20% 50%;
    }
    .counting {
      font-size: min(29vw, 59vh);
      left: 52%;
      top: 50%;
      translate: 0 -50%;
    }
    :global(.duo) .plate {
      inset: 18% 56% 18% 8%;
    }
    :global(.duo) .word {
      left: 56%;
      right: 7%;
    }
    :global(.poster) h1 {
      font-size: min(26vw, 36vh);
    }
    :global(.fashion) h1 {
      font-size: min(27vw, 37vh);
    }
    :global(.arch) .plate {
      inset: 14% 22% 0;
    }
    .sheet {
      grid-template-columns: 43% 45%;
      align-content: center;
      justify-content: space-around;
    }
    .sheet img {
      height: 64vh;
    }
    .bill {
      gap: 1.9dvh;
    }
  }
  @media (max-width: 759px) {
    :global(.loom .fashion) .plate img {
      object-position: 78% center;
    }
    :global(.kiri .field) .plate img {
      object-position: 81% center;
    }
    :global(.rivet .machine) .plate {
      inset: var(--head) 0 auto;
      height: 58dvh;
    }
    :global(.rivet .machine) .plate img {
      object-position: 58% center;
    }
    :global(.rivet .machine) .plate:after {
      background: linear-gradient(transparent 55%, var(--ink));
    }
    :global(.poster) .plate img {
      object-position: 33% center;
    }
    :global(.count) .counting {
      font-size: min(29dvh, 33vw);
      left: 8vw;
      top: 14dvh;
    }
    :global(.canopy) .word {
      top: auto;
      bottom: calc(var(--foot) + 5dvh);
    }
  }
  @media (max-height: 660px) {
    .word {
      gap: 8px;
      bottom: var(--foot);
    }
    .word p {
      font-size: 13px;
    }
    .sheet img {
      display: none;
    }
    .sheet {
      grid-template-columns: 1fr;
    }
    .bill {
      gap: 5px;
    }
  }
</style>
