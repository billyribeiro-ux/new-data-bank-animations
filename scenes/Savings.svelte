<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go, progress }: { go: (n: number) => void; progress: number } = $props();
  const trips = [
    ["The Alps", "snow0"],
    ["Madeira", "coast"],
    ["The Atlantic", "tide0"],
  ];
  const steps = [
    "Somewhere new.",
    "Pick a place.",
    "Set your goal.",
    "Find a rhythm.",
    "You have a plan.",
  ];
  const sub = [
    "Turn a dream trip into small weekly steps.",
    "Choose a cover for your travel fund.",
    "How much do you want to put aside?",
    "Adjust the amount to see how many weeks it takes.",
    "Save a personal schedule to follow at your own pace.",
  ];
  let trip = $state(0);
  let goal = $state(1800);
  let amount = $state(75);
  const weeks = $derived(Math.ceil(goal / amount));
  const step = $derived(Math.round(progress));
  function save() {
    const plan = Array.from({ length: weeks }, (_, i) =>
      [i + 1, Math.min(amount, goal - amount * i), Math.min(goal, (i + 1) * amount)].join(","),
    );
    saveFile(
      "pace-" + trips[trip][0] + ".csv",
      ["Week,Save EUR,Total EUR", ...plan].join("\r\n"),
      "text/csv",
    );
  }
</script>

{#each steps as title, i (title)}
  <Panel index={i} design={"budget budget" + i}>
    <div class="safe copy">
      <p class="eyebrow">Pace / Travel planner</p>
      {#if i === 0}<h1>{title}</h1>{:else}<h2>{title}</h2>{/if}
      <p>{sub[i]}</p>
      {#if i === 1}
        <div class="tabs">
          {#each trips as item, n (item[0])}
            <button aria-pressed={trip === n} onclick={() => (trip = n)}>{item[0]}</button>
          {/each}
        </div>
      {:else if i === 2}
        <label>
          Target · €{goal}<input type="range" min="500" max="5000" step="50" bind:value={goal} />
        </label>
      {:else if i === 3}
        <label>
          Weekly · €{amount}<input type="range" min="10" max="250" step="5" bind:value={amount} />
        </label>
      {/if}
      {#if i < 4}
        <button class="action" onclick={() => go(i + 1)}>
          {i === 0 ? "Plan my trip" : i === 3 ? "See schedule" : "Continue"}
        </button>
      {:else}
        <div class="tabs">
          <button class="action" onclick={save}>Save CSV</button><button onclick={() => go(1)}>
            Edit plan
          </button>
        </div>
      {/if}
    </div>
  </Panel>
{/each}
<div
  class="product"
  style:--yaw={Math.sin(progress * 1.9) * 32}
  style:--tilt={Math.cos(progress * 2.2) * 9}
>
  <div class="phone">
    <div class="statusbar">9:41 <b></b> ▰</div>
    <strong>Pace ✳</strong>
    <img alt={trips[trip][0]} src={"/images/" + trips[trip][1] + ".webp"} />
    <span>{trips[trip][0]}</span>
    <h3>€{goal}</h3>
    <div class="chart">
      {#each Array(18) as _, i (i)}
        <i
          style:height={((i + 1) / 18) * 100 + "%"}
          style:background={i < Math.max(1, (progress / 4) * 18) ? "#5741fc" : "#d5d2f2"}
        ></i>
      {/each}
    </div>
    <div class="balance"><span>€{amount}/wk</span><span>{weeks} weeks</span></div>
    <div class="pill">{step === 4 ? "Schedule ready" : "Travel fund"}</div>
  </div>
</div>

<style>
  :global(.pace) {
    --display: "Space Grotesk", sans-serif;
  }
  :global(.budget) {
    color: #201951;
    background: #dfd9ff;
  }
  :global(.budget1) {
    background: #b8ebff;
  }
  :global(.budget2) {
    background: #f6deaa;
  }
  :global(.budget3) {
    background: #bdf2d2;
  }
  :global(.budget4) {
    background: #eeeaff;
  }
  .product {
    position: absolute;
    pointer-events: none;
    top: var(--head);
    height: 33dvh;
    left: 10%;
    width: 80%;
    display: grid;
    place-items: center;
    perspective: 1200px;
    container-type: size;
  }
  .phone {
    width: 53cqh;
    height: 98cqh;
    background: white;
    color: #201951;
    border: 1cqh solid #1c1841;
    border-radius: 7cqh;
    padding: 2.5cqh 3cqh;
    display: grid;
    align-content: space-between;
    font-family: var(--display);
    font-size: 3.1cqh;
    box-shadow:
      1cqh 1cqh #71689b,
      4cqh 6cqh 10cqh #3829c03b;
    transform: rotateZ(calc(var(--tilt) * 1deg)) rotateY(calc(var(--yaw) * 1deg))
      rotateX(calc(var(--my) * 14deg));
  }
  .statusbar,
  .balance {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 2.4cqh;
  }
  .statusbar b {
    background: #131020;
    width: 16cqh;
    height: 3.5cqh;
    border-radius: 9cqh;
  }
  .phone strong {
    font-size: 4.5cqh;
    letter-spacing: -0.05em;
  }
  .phone img {
    width: 100%;
    height: 24cqh;
    border-radius: 3cqh;
  }
  .phone h3 {
    font-size: 8cqh;
    line-height: 1;
    letter-spacing: -0.09em;
  }
  .chart {
    display: flex;
    gap: 0.5cqh;
    height: 13cqh;
    align-items: end;
  }
  .chart i {
    flex: 1;
    border-radius: 2cqh;
  }
  .pill {
    background: #3829c0;
    border-radius: 6cqh;
    color: white;
    text-align: center;
    padding: 1.5cqh;
  }
  .copy {
    justify-content: end;
    text-align: center;
    align-items: center;
    gap: 1.6vh;
    padding-bottom: 1vh;
  }
  .copy .eyebrow {
    display: none;
  }
  h1,
  h2 {
    font-weight: 600;
    line-height: 0.92;
    font-size: min(13.5vw, 7vh);
    letter-spacing: -0.075em;
  }
  .copy label {
    width: 90%;
  }
  .tabs button {
    padding: 8px 11px;
    font-size: 13px;
  }
  @media (min-width: 760px) {
    .product {
      left: 51%;
      width: 44%;
      top: 20%;
      height: min(60dvh, 66vw);
    }
    .copy {
      width: 43%;
      padding-left: 3vw;
      text-align: left;
      align-items: start;
      justify-content: center;
      gap: 3vh;
    }
    .copy .eyebrow {
      display: block;
    }
    h1,
    h2 {
      font-size: min(8vw, 14vh);
    }
  }
  @media (max-height: 590px) {
    .product {
      width: 40%;
      height: 55dvh;
      left: 58%;
      top: 20%;
    }
    .copy {
      width: 55%;
      align-items: start;
      text-align: left;
    }
    .copy p {
      display: none;
    }
    .tabs button {
      font-size: 11px;
    }
  }
</style>
