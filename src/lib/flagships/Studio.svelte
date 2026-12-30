<script lang="ts">
  import { onDestroy } from "svelte";
  import { type Site, type Plan, finishes } from "./catalog";
  let { s, plan = $bindable(), quiet }: { s: Site; plan: Plan; quiet: boolean } = $props();
  const n = $derived(s.sector);
  let reaction = $state("Start"),
    timer: ReturnType<typeof setTimeout>,
    time = 0;
  const tone = $derived("hsl(" + plan.dial * 3.6 + " 69% 55%)");
  function change(value: string) {
    plan.choice = value;
  }
  function tap(i: number) {
    plan.bits = plan.bits.includes(i) ? plan.bits.filter((v) => v !== i) : [...plan.bits, i];
    if (n === 10) {
      plan.bits = plan.bits.slice(-12);
      plan.count = Math.max(1, plan.bits.length);
    }
    change(
      plan.bits.length
        ? ["", "Weave", "Bays", "", "Channels", "", "", "", "", "Taste", "Seats"][n] +
            " " +
            plan.bits.map((x) => (n === 9 ? notes[x] : x + 1)).join(", ")
        : "",
    );
  }
  const notes = ["Bright", "Toasted", "Herbal", "Floral", "Mineral", "Fruity"];
  function play() {
    if (reaction === "Wait") {
      clearTimeout(timer);
      reaction = "Too soon · retry";
      return;
    }
    if (reaction === "Tap now") {
      const elapsed = Math.round(performance.now() - time);
      change("Response " + elapsed + " ms");
      reaction = "Try again";
      return;
    }
    reaction = "Wait";
    timer = setTimeout(
      () => {
        time = performance.now();
        reaction = "Tap now";
      },
      800 + Math.random() * 1800,
    );
  }
  onDestroy(() => clearTimeout(timer));
  function curve(index: number) {
    return Array.from({ length: 100 }, (_, i) => {
      const x = (i / 99) * 440;
      const base = 13 + index * 9;
      const y =
        n === 0
          ? base +
            Math.sign(base - 93) *
              (6 + plan.dial * 0.32) *
              Math.exp(-((x - 222) ** 2) / 6800) *
              Math.sin(index * 0.17)
          : 90 +
            53 * Math.sin(x * 0.01 * (1 + plan.dial * 0.09)) * Math.cos(x * 0.021 + index * 0.08);
      return x + "," + y;
    }).join(" ");
  }
</script>

{#if n === 0 || n === 11}
  <svg
    class="sf-diagram"
    role="img"
    aria-label={n === 0 ? "Illustrative airflow" : "Interference wave"}
    viewBox="0 0 440 180"
  >
    {#each Array(18) as _, i}
      <polyline
        fill="none"
        stroke={i % 3 === 0 ? s.color : "currentColor"}
        stroke-width="1.45"
        stroke-dasharray={quiet ? "none" : "20 6"}
        points={curve(i)}
      />
    {/each}
  </svg>
  <label class="sf-range">
    {n === 0 ? "Flow diversion · illustration" : "Frequency"}　{plan.dial}<input
      type="range"
      min="0"
      max="100"
      bind:value={plan.dial}
      oninput={(e) => {
        plan.level = Number(e.currentTarget.value);
        change((n === 0 ? "Diversion " : "Wave ") + plan.level);
      }}
    />
  </label>
{:else if [1, 2, 4, 10].includes(n)}
  <p>
    {n === 1
      ? "Pick warp threads to alternate the pattern."
      : n === 2
        ? "Select occupied bays in a six by four plan."
        : n === 4
          ? "Toggle channels to route a signal."
          : "Choose up to twelve seats for your estimate."}
  </p>
  <div class="sf-matrix">
    {#each Array(24) as _, i}
      <button
        aria-label={"Cell " + (i + 1)}
        aria-pressed={plan.bits.includes(i)}
        onclick={() => tap(i)}
      >
        {n === 1
          ? i % 2
            ? "╱"
            : "╲"
          : n === 2
            ? plan.bits.includes(i)
              ? "▦"
              : "＋"
            : n === 4
              ? plan.bits.includes(i)
                ? "●"
                : "○"
              : i + 1}
      </button>
    {/each}
  </div>
{:else if n === 3}
  <p>Build a sequence of camera angles. Select a shot to preview it.</p>
  <div class="sf-set">
    {#each [-60, 0, 45, 90] as angle, i}
      <button
        onclick={() => {
          plan.yaw = angle;
          plan.shots = [...plan.shots, angle].slice(-6);
          change("Shots " + plan.shots.map((a) => a + "°").join(" → "));
        }}
      >
        {["Wide", "Head on", "Turn", "Side"][i]}
      </button>
    {/each}
  </div>
{:else if n === 5}
  <label class="sf-range">
    Set a word<input
      type="text"
      maxlength="16"
      bind:value={plan.words}
      oninput={(e) => change("Wordmark " + e.currentTarget.value)}
    />
  </label>
  <div class="sf-letter" style:font-weight={100 + plan.dial * 9}>{plan.words}</div>
  <label class="sf-range">
    Weight<input
      type="range"
      bind:value={plan.dial}
      oninput={(e) =>
        change("Wordmark " + plan.words + " / " + (100 + Number(e.currentTarget.value) * 9))
      }
    />
  </label>
{:else if n === 6}
  <div
    class="sf-blend"
    style:background={"linear-gradient(105deg," + finishes(s)[plan.finish] + "," + tone + ")"}
  ></div>
  <label class="sf-range">
    Companion hue<input
      type="range"
      bind:value={plan.dial}
      oninput={(e) => change("Hue " + Math.round(3.6 * Number(e.currentTarget.value)) + "°")}
    />
  </label>
{:else if n === 7}
  <p>Start the clock. Tap as soon as the prompt changes.</p>
  <button class="sf-cta" onclick={play}>{reaction}</button>
{:else if n === 8}
  <label class="sf-range">
    Arrival<input
      type="date"
      bind:value={plan.day}
      onchange={(e) => change(e.currentTarget.value ? "Arrival " + e.currentTarget.value : "")}
    />
  </label>
  {#if plan.day && Number.isFinite(Date.parse(plan.day))}
    <p>
      Depart {new Date(Date.parse(plan.day) + plan.amount * 86400000).toISOString().slice(0, 10)} ·
      {plan.amount} nights
    </p>
  {/if}
{:else}
  <p>Mark the qualities to bring out in your tasting.</p>
  <div class="sf-set">
    {#each notes as note, i}
      <button aria-pressed={plan.bits.includes(i)} onclick={() => tap(i)}>{note}</button>
    {/each}
  </div>
{/if}
{#if plan.choice}<small aria-live="polite">{plan.choice}</small>{/if}
