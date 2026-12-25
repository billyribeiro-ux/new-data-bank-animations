<script lang="ts">
  import { isolate, releaseSection, followSection } from "../isolated";
  import { onMount } from "svelte";
  import { glide } from "../../../transitions/stage";
  import Landscape from "./Landscape.svelte";
  import {
    link,
    chapterNames,
    serial,
    shot,
    swatches,
    wipe,
    itinerary,
    type Edition,
  } from "./catalog";
  import { linkLab, clamp, wrap } from "./motion";
  import { poster } from "./print";
  import "./travel.css";
  let { site }: { site: Edition } = $props();
  const place = $derived(site.place),
    route = $derived(site.route),
    studio = $derived(site.studio);
  let rail: HTMLDivElement;
  let progress = $state(0),
    time = $state(0.42),
    quiet = $state(false),
    stop = $state(false);
  let option = $state(0),
    light = $state(0),
    amount = $state<number>(),
    note = $state(""),
    marked = $state(0);
  const value = $derived(amount ?? studio.min + studio.step * 2);
  const plan = $derived(itinerary(site, option, value));
  const active = $derived(Math.round(progress)),
    base = $derived(Math.floor(progress));
  const grades = $derived([site.grade, wrap(site.grade + 3, 10), wrap(site.grade + 7, 10)]);
  const fonts = [
    '"Instrument Serif"',
    '"Barlow Condensed"',
    '"Bodoni Moda"',
    '"Space Grotesk"',
    '"Archivo Black"',
  ];
  const coordinates = $derived(
    site.marks.map(({ k }, j) => ({
      x: 18 + j * 92,
      y: 46 + 30 * Math.sin(k * 1.7 + place.seed * 0.42 + route.i * 0.33),
    })),
  );
  const trail = $derived(coordinates.map((p) => p.x + "," + p.y).join(" "));
  function frame(i: number) {
    const id = shot(site.id, i);
    return {
      id,
      seed: place.seed,
      grade: i === 0 ? site.grade : i === 1 ? grades[1] : grades[light],
      phase: time + i * 0.42 + (i - progress) * 0.72,
    };
  }
  function download() {
    poster(site, plan, note, marked, grades[light]);
  }
  let go: (v: number) => void = () => {};
  onMount(() => {
    const pinned = isolate(13);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      quiet = media.matches;
    }
    preference();
    let raf = 0,
      last = performance.now(),
      timer = 0,
      velocity = 0;
    let height = innerHeight,
      width = innerWidth;
    const bound = (n: number) => clamp(n / 12) * 12;
    const step = () => Math.max(1, (rail.clientHeight - innerHeight) / 12);
    let target = bound(Math.round(scrollY / step())),
      origin = target;
    progress = target;

    go = (n) => {
      if (pinned >= 0) {
        if (n !== pinned) followSection(n);
        return;
      }
      clearTimeout(timer);
      target = origin = bound(n);
      window.scrollTo({ top: Math.round(target * step()), behavior: "instant" });
      if (quiet) progress = target;
    };
    function scroll() {
      clearTimeout(timer);
      const next = bound(scrollY / step());
      if (Math.abs(next - Math.round(next)) < 0.002) {
        target = origin = Math.round(next);
        return;
      }
      target = next;
      timer = window.setTimeout(() => {
        const delta = target - origin;
        go(
          Math.abs(delta) > 0.055 && Math.abs(delta) < 1
            ? origin + Math.sign(delta)
            : Math.round(target),
        );
      }, 245);
    }
    function key(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      const actions: Record<string, number> = {
        ArrowDown: 1,
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
        PageDown: 1,
        PageUp: -1,
        Home: -12,
        End: 12,
      };
      if (Object.hasOwn(actions, e.key)) {
        e.preventDefault();
        go(Math.round(target) + actions[e.key]);
      }
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        stop = !stop;
      }
    }
    function resize() {
      if (width !== innerWidth || Math.abs(height - innerHeight) > 120) go(active);
      width = innerWidth;
      height = innerHeight;
    }
    function animate(now: number) {
      const dt = Math.min(now - last, 60);
      last = now;
      if (!stop && !quiet) time += dt * 0.00023;
      if (target !== progress || velocity) {
        const state = glide(
          progress,
          velocity,
          target,
          dt,
          Math.max(0.61, Math.abs(target - progress) * 1.05),
        );
        progress = quiet ? Math.round(target) : bound(state.position);
        velocity = quiet ? 0 : state.velocity;
      }
      raf = requestAnimationFrame(animate);
    }
    raf = requestAnimationFrame(animate);
    media.addEventListener("change", preference);
    if (pinned >= 0) {
      progress = origin = target = pinned;
      return () => {
        releaseSection();
        cancelAnimationFrame(raf);
        media.removeEventListener("change", preference);
      };
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      media.removeEventListener("change", preference);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", key);
    };
  });
</script>

{#snippet words(label: string)}
  {#each label.split(" ") as word, n (n)}
    {n ? " " : ""}<span style:--index={n + 1}>{word}</span>
  {/each}
{/snippet}
<div aria-hidden="true" style="height:1300dvh" bind:this={rail}></div>
<main
  class="expedition"
  data-guide={site.slug}
  data-active={active}
  data-edition={site.variant}
  style:--display={fonts[site.variant % 5]}
>
  <Landscape
    first={frame(base)}
    second={base < 12 ? frame(base + 1) : undefined}
    cut={wipe(site.id, base)}
    mix={progress - base}
  />
  <div class="compassbar">
    <a href="/relief/" class="wordmark">
      <span style:rotate={-32 + progress * 30 + "deg"}>✳</span>Relief
    </a>
    <small>{place.region} / {route.name} / {studio.name}</small>
    <div>
      <a href={linkLab(frame(active), wipe(site.id, Math.min(active, 11)))}>Motion ↗</a><button
        disabled={quiet}
        onclick={() => (stop = !stop)}
      >
        {quiet ? "Still" : stop ? "Play" : "Pause"}
      </button>
    </div>
  </div>
  {#each chapterNames as name, i (i)}
    <section
      aria-label={name}
      data-scene={i}
      data-layout={(site.variant + i * 3) % 10}
      inert={active !== i}
      style:--offset={i - progress}
      style:visibility={Math.abs(i - progress) < 0.53 ? "visible" : "hidden"}
      style:opacity={clamp(1 - Math.abs(i - progress) * 2.14)}
    >
      <div class="field">
        <small>
          <i></i
          >{i === 0
            ? place.region + "　/　" + serial(site.id)
            : i === 1
              ? studio.name
              : i === 2
                ? "Colour study"
                : i === 7
                  ? studio.label
                  : i === 8
                    ? studio.unit
                    : name}
        </small>
        {#if i === 0}
          <h1>{@render words(place.name)}</h1>
          <p>{place.description}</p>
          <button class="solid" onclick={() => go(1)}>Explore {route.name}　↓</button>
        {:else if i === 1}
          <h2>{@render words(route.name)}</h2>
          <p>{route.brief} Follow four stops to make a {studio.output}.</p>
          <svg
            class="trail"
            viewBox="0 0 316 94"
            aria-label="Four stops in travel order"
            role="img"
          >
            <polyline
              points={trail}
              pathLength="1"
              stroke-dasharray="1"
              stroke-dashoffset={clamp(1 - progress)}
            />
            {#each coordinates as point, j (j)}
              <circle cx={point.x} cy={point.y} r="11" />
              <text x={point.x} y={point.y + 4}>{j + 1}</text>
            {/each}
          </svg>
          <button class="solid" onclick={() => go(2)}>Set the light ↓</button>
        {:else if i === 2}
          <h2>{@render words(swatches[grades[light]])}</h2>
          <p>Choose a light for the rest of this journey.</p>
          <div class="choices">
            {#each grades as grade, j (grade)}
              <button aria-pressed={light === j} onclick={() => (light = j)}>
                {swatches[grade]}
              </button>
            {/each}
          </div>
          <button class="flat" onclick={() => go(3)}>First stop ↓</button>
        {:else if i < 7}
          <h2>{@render words(site.marks[i - 3].title)}</h2>
          <p>{site.marks[i - 3].cue}.</p>
          <div class="choices">
            <button aria-pressed={marked === i - 3} onclick={() => (marked = i - 3)}>
              {marked === i - 3 ? "Cover ✓" : "Use for cover"}
            </button><button onclick={() => go(i + 1)}>
              {i === 6 ? "To studio" : "Next stop"} ↓
            </button>
          </div>
        {:else if i === 7}
          <h2>{@render words(studio.name)}</h2>
          <p>Choose the {studio.label.toLowerCase()} for your {studio.output}.</p>
          <div class="choices">
            {#each studio.options as o, j (o)}
              <button aria-pressed={option === j} onclick={() => (option = j)}>{o}</button>
            {/each}
          </div>
          <button class="flat" onclick={() => go(8)}>Continue ↓</button>
        {:else if i === 8}
          <h2>{value}</h2>
          <label>
            {studio.unit} per stop<input
              type="range"
              min={studio.min}
              max={studio.min + studio.step * 9}
              step={studio.step}
              {value}
              oninput={(e) => (amount = e.currentTarget.valueAsNumber)}
            />
          </label>
          <p>{plan.total} · {plan.choice}</p>
          <button class="solid" onclick={() => go(9)}>Open notebook ↓</button>
        {:else if i === 9}
          <h2>Field notes</h2>
          <p>What stood out at {site.marks[marked].title}?</p>
          <textarea
            maxlength="110"
            aria-label="Field notes"
            placeholder="A line for your poster…"
            bind:value={note}
          ></textarea>
          <button class="solid" onclick={() => go(10)}>Review ↓</button>
        {:else if i === 10}
          <h2>{studio.output}</h2>
          <p>{plan.choice} · {plan.total} / {swatches[grades[light]]}</p>
          <div class="ledger">
            {#each plan.stops as line, j (line.k)}
              <div>
                <span>{j === marked ? "✳ " : ""}{line.title}</span><small>{line.label}</small>
              </div>
            {/each}
          </div>
          <div class="choices">
            <button onclick={() => go(7)}>Revise ↑</button><button onclick={() => go(11)}>
              Make poster ↓
            </button>
          </div>
        {:else if i === 11}
          <h2>{@render words(place.name)}</h2>
          <p>{note.trim() || route.brief}</p>
          <button class="solid" onclick={download}>Save poster ↓</button>
          <button class="flat" onclick={() => go(12)}>Finish →</button>
        {:else}
          <h2>Further on</h2>
          <p>{place.name} / {route.name}<br />{studio.name} · {serial(site.id)}</p>
          <div class="choices">
            <button onclick={() => go(0)}>Replay ↑</button><a href={link(site.id + 937)}>
              Next route ↗
            </a><a href="/relief/">Index</a>
          </div>
        {/if}
      </div>
    </section>
  {/each}
  <nav aria-label="Journey">
    <button aria-label="Previous scene" disabled={!active} onclick={() => go(active - 1)}>↑</button>
    <select
      aria-label="Jump to scene"
      value={active}
      onchange={(e) => go(Number(e.currentTarget.value))}
    >
      {#each chapterNames as name, i (i)}
        <option value={i}>{String(i + 1).padStart(2, "0")}　{name}</option>
      {/each}
    </select>
    <div class="stations">
      {#each chapterNames as name, i (i)}
        <button
          aria-label={"View " + name}
          aria-current={i === active ? "step" : undefined}
          onclick={() => go(i)}
        >
          <i style:scale={clamp(progress - i + 1) + " 1"}></i>
        </button>
      {/each}
    </div>
    <small>{active + 1} / 13</small><button
      aria-label={active === 12 ? "Restart" : "Next scene"}
      onclick={() => go(active === 12 ? 0 : active + 1)}
    >
      {active === 12 ? "↺" : "↓"}
    </button>
  </nav>
</main>
