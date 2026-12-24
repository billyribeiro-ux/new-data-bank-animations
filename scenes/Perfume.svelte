<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go }: { go: (n: number) => void; progress: number } = $props();
  const blends = [
    [
      "Soleil",
      "Bitter orange",
      "Pressed rind, orange blossom and a thread of green mandarin. The bright opening of a late afternoon.",
    ],
    [
      "Minuit",
      "Black iris",
      "Velvet iris, violet leaf and smoked cedar. A soft, powdery bloom that settles close to the skin.",
    ],
  ];
  let blend = $state(0);
  let size = $state(50);
  let qty = $state(1);
  const price = $derived((size === 50 ? 115 : 64) * qty);
  function choose(index: number) {
    blend = index;
    go(3);
  }
  function save() {
    saveFile(
      "vesper-selection.txt",
      [
        "VESPER / Eau de parfum",
        blends[blend][0],
        blends[blend][2],
        qty + " × " + size + " ml",
        "Total €" + price,
      ].join("\n"),
    );
  }
</script>

<Panel index={0} design="shade">
  <img class="backdrop" src="/images/scent0.webp" alt="A bottle of Vesper in amber light" />
  <div class="safe fragrance">
    <p class="eyebrow">Paris · Haute parfumerie</p>
    <h1>Vesper</h1>
    <button class="line" onclick={() => go(1)}>Discover the notes</button>
  </div>
</Panel>
{#each blends as scent, i (scent[0])}
  <Panel index={i + 1} design="note">
    <div class={["safe split", { reverse: i === 1 }]}>
      <img src={"/images/scent" + (i + 1) + ".webp"} alt={scent[1]} />
      <div class="description">
        <span class="eyebrow">{i === 0 ? "Top" : "Heart"} note / {scent[1]}</span>
        <h2>{scent[0]}</h2>
        <p>{scent[2]}</p>
        <button class="line" onclick={() => choose(i)}>Select {scent[0]}</button>
      </div>
    </div>
  </Panel>
{/each}
<Panel index={3} design="shade">
  <img class="backdrop" src="/images/scent3.webp" alt="Soleil and Minuit in the evening sun" />
  <div class="safe ritual">
    <span class="eyebrow">The ritual / Eau de parfum</span>
    <h2>{blends[blend][0]}</h2>
    <div class="tabs">
      {#each blends as item, i (item[0])}
        <button aria-pressed={i === blend} onclick={() => (blend = i)}>{item[0]}</button>
      {/each}
    </div>
    <div class="tabs">
      {#each [30, 50] as n (n)}
        <button aria-pressed={n === size} onclick={() => (size = n)}>{n} ml</button>
      {/each}
    </div>
    <button class="action" onclick={() => go(4)}>Review selection</button>
  </div>
</Panel>
<Panel index={4} design="order">
  <div class="safe split">
    <img src={"/images/scent" + (blend + 1) + ".webp"} alt={blends[blend][1]} />
    <div class="description">
      <span class="eyebrow">Your selection</span>
      <h2>{blends[blend][0]}</h2>
      <button class="line" onclick={() => go(3)}>Edit fragrance · {size} ml</button>
      <div class="quantity">
        <button aria-label="Remove one" disabled={qty === 1} onclick={() => qty--}>−</button>
        <span>{qty}</span><button aria-label="Add one" disabled={qty === 9} onclick={() => qty++}>
          +
        </button>
        <strong>€{price}</strong>
      </div>
      <button class="action" onclick={save}>Save selection</button>
    </div>
  </div>
</Panel>

<style>
  :global(.vesper) {
    --display: "Bodoni Moda", serif;
  }
  :global(.vesper .brand) {
    font: 400 18px var(--display);
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }
  .fragrance {
    align-items: center;
    text-align: center;
    justify-content: end;
    gap: 2vh;
    padding-bottom: 3vh;
  }
  h1 {
    font-size: min(21vw, 19vh);
    text-transform: uppercase;
    letter-spacing: -0.065em;
  }
  h2 {
    font-size: min(15vw, 11vh);
    font-weight: 400;
  }
  :global(.note) {
    background: #41171a;
    color: #fff1d6;
  }
  .description {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2.5vh;
  }
  .split img {
    width: 100%;
    height: 29vh;
    border-radius: 50% 50% 0 0/85% 85% 0 0;
    transform: scale(calc(1 - var(--distance) * 0.23));
  }
  .ritual {
    padding-left: 3vw;
    text-shadow: 0 2px 16px #180909;
    justify-content: end;
    padding-bottom: 3vh;
  }
  .ritual:before {
    content: "";
    position: absolute;
    inset: -14vh -10vw;
    z-index: -1;
    background: linear-gradient(90deg, #240d05bc, transparent);
  }
  .ritual .tabs button:not([aria-pressed="true"]) {
    background: #20100d99;
  }
  :global(.order) {
    background: #f7ecd8;
    color: #442016;
    --accent: #442016;
    --ink: #fff;
  }
  .quantity {
    display: flex;
    align-items: center;
    gap: 22px;
    font-size: 19px;
  }
  .quantity button {
    border-radius: 50%;
    border: 1px solid #44201650;
  }
  @media (min-width: 760px) {
    .split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      gap: 8vw;
      margin: 0 auto;
      width: 84vw;
    }
    .split img {
      height: 68vh;
    }
    .reverse img {
      grid-area: 1/2;
    }
    .ritual {
      justify-content: center;
    }
    .fragrance {
      padding-bottom: 1vh;
    }
  }
  @media (max-height: 560px) {
    .split {
      flex-direction: row;
      align-items: center;
    }
    .split img {
      width: 38%;
      height: 54vh;
    }
    .description {
      gap: 6px;
    }
    .ritual {
      padding: 0;
    }
  }
</style>
