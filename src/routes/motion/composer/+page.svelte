<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Surface from "#lib/atlas/Surface.svelte";
  import {
    axes,
    compose,
    parts,
    total,
    palettes,
    serial,
    visualLink,
    wrap,
  } from "#lib/atlas/score";
  import { download } from "#lib/atlas/export";
  let id = $state(0),
    word = $state("Form"),
    palette = $state(0),
    time = $state(0.19),
    playing = $state(false);
  let saved = $state<number[]>([]),
    message = $state("");
  const values = $derived(parts(id));
  let stage: HTMLDivElement;
  function navigate() {
    message = "";
    void goto(visualLink(id, word, palette), { shallow: true, replace: true, state: page.state });
  }
  function open(v: number) {
    id = wrap(v);
    navigate();
  }
  function mark() {
    saved = saved.includes(id) ? saved.filter((v) => v !== id) : [id, ...saved];
    try {
      localStorage.setItem("composer-pins", JSON.stringify(saved));
    } catch {
      message = "Saved for this visit";
    }
  }
  function save() {
    const canvas = stage.querySelector("canvas");
    if (canvas) download(canvas, "motion-" + serial(id));
  }
  async function copy() {
    const link = new URL(visualLink(id, word, palette), location.origin);
    link.searchParams.set("frame", time.toFixed(5));
    try {
      await navigator.clipboard.writeText(link.href);
      message = "Link copied";
    } catch {
      message = link.href;
    }
  }
  let goal = 0;
  function seek(v: number) {
    playing = false;
    time = goal = v;
  }
  onMount(() => {
    const q = new URLSearchParams(location.search);
    function read(key: string, fallback: number, min: number, max: number) {
      const v = Number(q.get(key));
      return q.has(key) && v >= min && v <= max ? v : fallback;
    }
    id = Math.floor(read("id", 1, 1, total)) - 1;
    palette = Math.floor(read("palette", 0, 0, palettes.length - 1));
    word = (q.get("word") ?? "Form").slice(0, 24);
    seek(read("frame", 0.19, 0, 1));
    playing = !q.has("frame") && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      const pins = JSON.parse(localStorage.getItem("composer-pins") ?? "[]");
      if (Array.isArray(pins))
        saved = pins.filter((n) => Number.isInteger(n) && n >= 0 && n < total);
    } catch {
      /* Storage can be disabled. */
    }
    let raf = 0,
      last = performance.now(),
      touchY = 0;
    function draw(now: number) {
      const dt = Math.min(now - last, 60);
      if (playing) goal = time = (time + dt / 14000) % 1;
      else if (time !== goal)
        time =
          Math.abs(time - goal) < 0.00001 ? goal : time + (goal - time) * -Math.expm1(-dt / 155);
      last = now;
      raf = requestAnimationFrame(draw);
    }
    function scrub(delta: number) {
      playing = false;
      goal = Math.min(1, Math.max(0, goal + delta / 2200));
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey) return;
      e.preventDefault();
      scrub(e.deltaY * (e.deltaMode === 1 ? 16 : 1));
    }
    function start(e: TouchEvent) {
      touchY = e.touches[0].clientY;
    }
    function move(e: TouchEvent) {
      const y = e.touches[0].clientY;
      scrub((touchY - y) * 3);
      touchY = y;
    }
    function key(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        open(id + (e.key === "ArrowRight" ? 1 : -1));
      }
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        playing = !playing;
      }
    }
    raf = requestAnimationFrame(draw);
    const host = stage;
    host.addEventListener("wheel", wheel, { passive: false });
    host.addEventListener("touchstart", start);
    host.addEventListener("touchmove", move);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("wheel", wheel);
      host.removeEventListener("touchstart", start);
      host.removeEventListener("touchmove", move);
      window.removeEventListener("keydown", key);
    };
  });
</script>

<svelte:head>
  <title>Motion composer · {serial(id)}</title>
</svelte:head>
<main class="console">
  <nav>
    <a href="/motion/">← Library</a>
    <h1>Composer</h1>
    <a href="/cinema/lab/">3D Lab ↗</a>
  </nav>
  <div class="display">
    <div class="art" bind:this={stage}><Surface {id} {word} {palette} {time} quality={2} /></div>
    <div class="transport">
      <button aria-label="Previous" onclick={() => open(id - 1)}>←</button>
      <button onclick={() => (playing = !playing)}>{playing ? "Pause" : "Play"}</button>
      <input
        aria-label="Frame"
        type="range"
        min="0"
        max="1"
        step="0.00001"
        value={time}
        oninput={(e) => seek(e.currentTarget.valueAsNumber)}
      />
      <button aria-label="Next" onclick={() => open(id + 1)}>→</button>
    </div>
  </div>
  <aside>
    <div class="numbers">
      <input
        aria-label="Motion number"
        type="number"
        min="1"
        max={total}
        value={id + 1}
        onchange={(e) => {
          const n = e.currentTarget.valueAsNumber;
          if (Number.isInteger(n) && n >= 1 && n <= total) open(n - 1);
          else e.currentTarget.value = String(id + 1);
        }}
      />
      <span>/ 224,000</span>
      <button onclick={() => open(id + 1 + Math.floor(Math.random() * (total - 1)))}>Mix ↗</button>
    </div>
    {#each axes as axis, i (axis.name)}
      <label>
        {axis.name}<select
          value={values[i]}
          onchange={(e) => open(compose(values.with(i, Number(e.currentTarget.value))))}
        >
          {#each axis.options as name, k (name)}<option value={k}>{name}</option>{/each}
        </select>
      </label>
    {/each}
    <label>
      Lettering<input
        placeholder="Form"
        maxlength="24"
        disabled={values[0] >= 5}
        value={word}
        oninput={(e) => {
          word = e.currentTarget.value;
          navigate();
        }}
      />
    </label>
    <label>
      Palette<select
        value={palette}
        onchange={(e) => {
          palette = Number(e.currentTarget.value);
          navigate();
        }}
      >
        {#each palettes as colors, n (colors[0])}
          <option value={n}>{n + 1} · {colors[0]}</option>
        {/each}
      </select>
    </label>
    <div class="actions">
      <button onclick={mark} aria-pressed={saved.includes(id)}>
        {saved.includes(id) ? "★ Pinned" : "☆ Pin"}
      </button>
      <button onclick={save}>PNG ↓</button><button onclick={copy}>Copy link</button>
    </div>
    {#if saved.length}
      <label>
        Saved IDs<select
          value=""
          onchange={(e) => {
            if (e.currentTarget.value !== "") open(Number(e.currentTarget.value));
            e.currentTarget.value = "";
          }}
        >
          <option value="">Choose</option>
          {#each saved as n (n)}<option value={n}>{serial(n)}</option>{/each}
        </select>
      </label>
    {/if}
    <p aria-live="polite">
      {message ||
        (values[0] < 5
          ? "Scroll over the artwork to scrub."
          : "Choose Headlines through Initials to edit lettering.")}
    </p>
  </aside>
</main>

<style>
  .console {
    min-height: 100dvh;
    display: grid;
    gap: 16px;
    background: #171716;
    padding: 0 var(--g) 20px;
    color: #f6f3eb;
    align-content: start;
  }
  nav,
  .transport,
  .numbers,
  .actions,
  label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  nav {
    grid-column: 1/-1;
    min-height: 58px;
    border-bottom: 1px solid #ffffff42;
    font-size: 14px;
  }
  h1 {
    font: 600 clamp(21px, 2.3vw, 40px) "Space Grotesk";
    letter-spacing: -0.06em;
  }
  .display {
    min-width: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 10px;
    height: 47dvh;
  }
  .art {
    min-height: 0;
    touch-action: pan-x pinch-zoom;
    overflow: clip;
  }
  aside {
    min-width: 0;
    display: grid;
    align-content: start;
    gap: 5px;
    font-size: 15px;
  }
  .console :is(input, select, button) {
    background: #262624;
    border: 1px solid #ffffff33;
    border-radius: 5px;
    padding: 0 10px;
    min-width: 44px;
    accent-color: #ff5926;
  }
  .console input[type="range"] {
    flex: 1;
    padding: 0;
  }
  label > * {
    width: 60%;
  }
  .numbers {
    font: 14px var(--mono);
    margin-bottom: 8px;
  }
  .numbers input {
    width: 100px;
  }
  .console .numbers button {
    background: #fd5b29;
    color: #110f0e;
  }
  .actions {
    margin-top: 6px;
  }
  .actions button {
    flex: 1;
    padding: 0 4px;
  }
  aside p {
    font-size: 13px;
    color: #c3c2bd;
    overflow-wrap: anywhere;
    margin-top: 8px;
  }
  @media (min-width: 950px) {
    .console {
      grid-template-columns: 1fr clamp(310px, 26vw, 470px);
      gap: 24px;
    }
    .display {
      height: calc(100dvh - 110px);
      position: sticky;
      top: 16px;
    }
    aside {
      gap: clamp(6px, 1.3dvh, 18px);
    }
  }
  @media (hover: hover) and (pointer: fine) {
    button:hover,
    a:hover {
      color: #ff8356;
    }
  }
</style>
