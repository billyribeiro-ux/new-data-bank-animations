<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Screen from "#lib/cinema/Screen.svelte";
  import {
    cutAxes,
    motionAxes,
    decode,
    encode,
    mod,
    total,
    cuts,
    labLink,
    clamp,
  } from "#lib/cinema/motion";
  import { copyMotion, still } from "#lib/cinema/save";
  import { colors } from "#lib/cinema/projector";
  let id = $state(0),
    cut = $state(0),
    run = $state(false),
    phase = $state(0.14),
    cross = $state(0),
    tab = $state(false),
    message = $state("");
  import { genres } from "#lib/cinema/stories";
  let world = $state(0),
    color = $state(0),
    drift = 0.25;
  let host: HTMLDivElement;
  const axes = $derived(tab ? cutAxes : motionAxes);
  const values = $derived(decode(tab ? cut : id, axes));
  const limit = $derived(tab ? cuts : total);
  const number = $derived(tab ? cut : id);
  const first = $derived({ id, time: phase * Math.PI * 2, color, world });
  const second = $derived({
    id: mod(id + 803573, total),
    time: phase * Math.PI * 2 + 0.7,
    color: (color + 3) % colors.length,
    world,
  });
  let goal = 0;
  function choose(next: number) {
    const n = mod(next, limit);
    if (tab) cut = n;
    else id = n;
    message = "";
    void goto(labLink(id, cut, world, color), { shallow: true, replace: true, state: page.state });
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
    if (canvas) still(canvas, "kinoscope-" + (id + 1) + "-" + (cut + 1));
  }
  onMount(() => {
    const params = new URLSearchParams(location.search);
    const read = (key: string, n: number) => {
      const x = Number(params.get(key));
      return Number.isInteger(x) && x > 0 && x <= n ? x - 1 : 0;
    };
    id = read("motion", total);
    cut = read("cut", cuts);
    world = read("world", 10);
    color = read("color", 10);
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
  <title>Motion lab — Kinoscope</title>
</svelte:head>
<main class="kinolab">
  <nav>
    <a href="/cinema/">← Films</a>
    <h1>Motion lab</h1>
    <a href="/motion/composer/">Composer ↗</a>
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
      <small>/ {tab ? "2,000" : "2,160,000"}</small>
      <button onclick={() => choose(number + 1 + Math.floor(Math.random() * (limit - 1)))}>
        Mix ↗
      </button>
    </div>
    {#if !tab}
      <label>
        Setting<select
          value={world}
          onchange={(e) => {
            world = Number(e.currentTarget.value);
            choose(id);
          }}
        >
          {#each genres as name, k (name)}<option value={k}>{name}</option>{/each}
        </select>
      </label>
      <label>
        Finish<select
          value={color}
          onchange={(e) => {
            color = Number(e.currentTarget.value);
            choose(id);
          }}
        >
          {#each
            [
              "Cinder",
              "Glacier",
              "Peridot",
              "Rose",
              "Amber",
              "Lilac",
              "Cobalt",
              "Carmine",
              "Pearl",
              "Lagoon",
            ] as name, k (name)
          }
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
          {#each axis.values as item, j (item)}<option value={j}>{item}</option>{/each}
        </select>
      </label>
    {/each}
    <div class="bar">
      <button onclick={save}>Save PNG ↓</button><button
        onclick={async () => (message = await copyMotion(id, cut, world, color))}
      >
        Copy pair
      </button>
    </div>
    <p aria-live="polite">
      {message ||
        "Scroll or swipe on the artwork to scrub. Switch to Transition to preview a cut between two sculptures."}
    </p>
  </aside>
</main>

<style>
  .kinolab {
    background: #111114;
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
    background: #fb7143;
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
    width: 35%;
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
    .kinolab {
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
