<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Screen from "#lib/relief/Landscape.svelte";
  import {
    gates as cutAxes,
    axes as motionAxes,
    decode,
    encode,
    wrap as mod,
    total,
    cuts,
    linkLab,
    clamp,
  } from "#lib/relief/motion";
  import { save as still } from "#lib/relief/print";
  import { places } from "#lib/relief/places";
  import { swatches } from "#lib/relief/catalog";
  let id = $state(0),
    cut = $state(0),
    run = $state(false),
    phase = $state(0.14),
    cross = $state(0),
    tab = $state(false),
    message = $state("");

  let world = $state(0),
    color = $state(0),
    drift = 0.25;
  let host: HTMLDivElement;
  const axes = $derived(tab ? cutAxes : motionAxes);
  const values = $derived(decode(tab ? cut : id, axes));
  const limit = $derived(tab ? cuts : total);
  const number = $derived(tab ? cut : id);
  const first = $derived({ id, phase: phase * Math.PI * 2, grade: color, seed: world });
  const second = $derived({
    id: mod(id + 803573, total),
    phase: phase * Math.PI * 2 + 0.7,
    grade: (color + 3) % 10,
    seed: world,
  });
  let goal = 0;
  async function copy() {
    const url = new URL(linkLab(first, cut), location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      return "Settings copied";
    } catch {
      return url;
    }
  }
  function choose(next: number) {
    const n = mod(next, limit);
    if (tab) cut = n;
    else id = n;
    message = "";
    void goto(linkLab(first, cut), { shallow: true, replace: true, state: page.state });
  }
  function scrub(t: number) {
    run = false;
    goal = clamp(t);
    if (tab) {
      cross = goal;
      drift = Math.acos(1 - 2 * goal) / (2 * Math.PI);
    } else phase = goal;
  }
  function mode(next: boolean) {
    tab = next;
    cross = next ? 0.5 : 0;
    drift = 0.25;
    goal = next ? cross : phase;
    message = "";
  }
  function save() {
    const canvas = host.querySelector("canvas");
    if (canvas) still(canvas, "relief-" + (id + 1) + "-" + (cut + 1));
  }
  onMount(() => {
    const params = new URLSearchParams(location.search);
    const read = (key: string, n: number) => {
      const x = Number(params.get(key));
      return Number.isInteger(x) && x > 0 && x <= n ? x - 1 : 0;
    };
    id = read("motion", total);
    cut = read("cut", cuts);
    world = read("place", 200);
    const grade = Number(params.get("grade"));
    color = Number.isInteger(grade) && grade >= 0 && grade < 10 ? grade : 0;
    goal = phase;
    run = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now(),
      raf = 0,
      touch = 0;
    function animate(now: number) {
      const dt = Math.min(now - last, 64);
      last = now;
      if (run) {
        phase = (phase + dt / 18000) % 1;
        if (tab) {
          drift = (drift + dt / 7700) % 1;
          cross = 0.5 - 0.5 * Math.cos(drift * 2 * Math.PI);
        }
        goal = tab ? cross : phase;
      } else {
        const x = tab ? cross : phase;
        const val = Math.abs(x - goal) < 0.0001 ? goal : x + (goal - x) * -Math.expm1(-dt / 145);
        if (tab) {
          cross = val;
          drift = Math.acos(1 - 2 * val) / (2 * Math.PI);
        } else phase = val;
      }
      raf = requestAnimationFrame(animate);
    }
    const node = host;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey) return;
      e.preventDefault();
      run = false;
      goal = clamp(goal + (e.deltaY * (e.deltaMode === 1 ? 16 : 1)) / 1750);
    }
    function start(e: TouchEvent) {
      touch = e.touches[0].clientY;
    }
    function move(e: TouchEvent) {
      run = false;
      const y = e.touches[0].clientY;
      goal = clamp(goal + (touch - y) / 550);
      touch = y;
    }
    function key(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        choose(number + (e.key === "ArrowRight" ? 1 : -1));
      }
    }
    node.addEventListener("wheel", wheel, { passive: false });
    node.addEventListener("touchstart", start);
    node.addEventListener("touchmove", move);
    window.addEventListener("keydown", key);
    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      node.removeEventListener("wheel", wheel);
      node.removeEventListener("touchstart", start);
      node.removeEventListener("touchmove", move);
      window.removeEventListener("keydown", key);
    };
  });
</script>

<svelte:head>
  <title>Terrain lab — Relief</title>
</svelte:head>
<main class="lightroom">
  <nav>
    <a href="/relief/">← Relief</a>
    <h1>Terrain lab</h1>
    <a href="/cinema/lab/">3D lab ↗</a>
  </nav>
  <div class="monitor">
    <div class="viewport" bind:this={host}><Screen {first} {second} {cut} mix={cross} /></div>
    <div class="bar">
      <button aria-label="Previous" onclick={() => choose(number - 1)}>←</button>
      <button onclick={() => (run = !run)}>{run ? "Pause" : "Play"}</button>
      <input
        aria-label="Scrub"
        type="range"
        min="0"
        max="1"
        step=".0001"
        value={tab ? cross : phase}
        oninput={(e) => scrub(e.currentTarget.valueAsNumber)}
      />
      <button aria-label="Next" onclick={() => choose(number + 1)}>→</button>
    </div>
  </div>
  <aside>
    <div class="bar">
      <button aria-pressed={!tab} onclick={() => mode(false)}>Motion</button><button
        aria-pressed={tab}
        onclick={() => mode(true)}
      >
        Transition
      </button>
    </div>
    <div class="bar">
      <input
        type="number"
        aria-label="Number"
        min={1}
        max={limit}
        value={number + 1}
        onchange={(e) => {
          const n = e.currentTarget.valueAsNumber;
          if (n >= 1 && n <= limit && Number.isInteger(n)) choose(n - 1);
          else e.currentTarget.value = String(number + 1);
        }}
      />
      <small>/ {tab ? "10,000" : "10,000,000"}</small>
      <button onclick={() => choose(number + 1 + Math.floor(Math.random() * (limit - 1)))}>
        Mix ↗
      </button>
    </div>
    {#if !tab}
      <label>
        Place<select
          value={world}
          onchange={(e) => {
            world = Number(e.currentTarget.value);
            choose(id);
          }}
        >
          {#each places as place, k (place.name)}<option value={k}>{place.name}</option>{/each}
        </select>
      </label>
      <label>
        Light<select
          value={color}
          onchange={(e) => {
            color = Number(e.currentTarget.value);
            choose(id);
          }}
        >
          {#each swatches as name, k (name)}
            <option value={k}>{name}</option>
          {/each}
        </select>
      </label>
    {/if}
    {#each axes as axis, i (axis.name)}
      <label>
        {axis.name}<select
          value={values[i]}
          onchange={(e) => choose(encode(values.with(i, Number(e.currentTarget.value)), axes))}
        >
          {#each axis.options as item, j (item)}<option value={j}>{item}</option>{/each}
        </select>
      </label>
    {/each}
    <div class="bar">
      <button onclick={save}>Save PNG ↓</button><button
        onclick={async () => (message = await copy())}
      >
        Copy pair
      </button>
    </div>
    <p aria-live="polite">
      {message ||
        "Scroll or swipe on the artwork to scrub. Switch to Transition to preview a cut between two landscapes."}
    </p>
  </aside>
</main>

<style>
  .lightroom {
    background: #111814;
    color: #faffff;
    min-height: 100dvh;
    display: grid;
    align-content: start;
    gap: 14px;
    padding: 0 var(--g) 4vh;
  }
  nav,
  .bar,
  label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  nav {
    min-height: 60px;
    grid-column: 1/-1;
    border-bottom: 1px solid #ffffff50;
    font-size: 14px;
  }
  h1 {
    font: 600 clamp(20px, 2vw, 38px) "Space Grotesk";
    letter-spacing: -0.06em;
  }
  .monitor {
    display: grid;
    min-width: 0;
    grid-template-rows: 1fr auto;
    gap: 10px;
    height: 48dvh;
  }
  .viewport {
    position: relative;
    touch-action: pan-x pinch-zoom;
  }
  aside {
    display: grid;
    align-content: start;
    gap: 9px;
    min-width: 0;
  }
  button,
  input,
  select {
    border: 1px solid #ffffff40;
    border-radius: 3px;
    padding: 0 10px;
    background: #1d1d21;
    accent-color: #ff6c42;
    font-size: 15px;
    min-width: 44px;
  }
  button[aria-pressed="true"] {
    background: #d4f477;
    color: #111;
  }
  .monitor input {
    flex: 1;
    padding: 0;
  }
  aside button {
    flex: 1;
  }
  label {
    font-size: 14px;
  }
  select {
    width: 59%;
  }
  input[type="number"] {
    width: 39%;
  }
  small {
    font: 12px var(--mono);
  }
  p {
    font-size: 13px;
    color: #b5b5bf;
    overflow-wrap: anywhere;
  }
  @media (min-width: 960px) {
    .lightroom {
      grid-template-columns: minmax(0, 1fr) clamp(320px, 26vw, 450px);
      gap: 24px;
    }
    .monitor {
      height: calc(100dvh - 120px);
      position: sticky;
      top: 16px;
    }
    aside {
      gap: 14px;
    }
  }
  @media (hover: hover) and (pointer: fine) {
    button:hover,
    a:hover {
      color: #ffab8d;
    }
  }
</style>
