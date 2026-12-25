<script lang="ts">
  import { isolate, releaseSection, followSection } from "../isolated";
  import { onMount } from "svelte";
  import Screen from "./Screen.svelte";
  import { chapters, link, motion, splice, plan, serial, type Edition } from "./catalog";
  import { colors } from "./projector";
  import { clamp, mod, labLink } from "./motion";
  import { souvenir } from "./save";
  import { glide } from "../../../transitions/stage";
  import "./theatre.css";
  let { site }: { site: Edition } = $props();
  const f = $derived(site.format),
    v = $derived(site.view),
    story = $derived(site.story);
  let progress = $state(0),
    time = $state(0.75),
    stop = $state(false),
    quiet = $state(false),
    narrow = $state(false);
  let answer = $state(0),
    option = $state(0),
    value = $state<number>(),
    credit = $state("");
  const quantity = $derived(value ?? f.min + 2 * f.step);
  const ticket = $derived(plan(site, option, quantity, answer));
  const active = $derived(Math.round(progress)),
    base = $derived(Math.floor(progress));
  const headings = $derived([
    story.title,
    story.genre,
    ...ticket.lines.map((l) => l.image),
    v.question,
    v.options[answer],
    f.label,
    f.unit,
    f.output,
    story.title,
    "Fin.",
  ]);
  const fonts = [
    '"Instrument Serif"',
    '"Barlow Condensed"',
    '"Space Grotesk"',
    '"Bodoni Moda"',
    '"Archivo Black"',
  ];
  let host: HTMLElement, rail: HTMLDivElement;
  function layout(i: number) {
    return (i * 3 + v.i + f.i) % 10;
  }
  function frame(i: number) {
    const mode = layout(i);
    const center = narrow ? 0.5 : [0.69, 0.5, 0.31, 0.63, 0.49, 0.31, 0.71, 0.5, 0.65, 0.35][mode];
    const id = motion(site.id, i);
    return {
      id,
      center,
      world: story.g,
      color: mod(site.palette + i * 3 + (i >= 6 ? answer * 4 : 0) + (i >= 7 ? option : 0), 10),
      time: time + i * 1.3 + (i - progress) * 0.85,
    };
  }
  function exportSheet() {
    souvenir(host.querySelector("canvas")!, site, ticket, credit);
  }
  let go: (v: number) => void = () => {};
  onMount(() => {
    const pinned = isolate(12);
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
    const bound = (n: number) => clamp(n / 11) * 11;
    const step = () => Math.max(1, (rail.clientHeight - innerHeight) / 11);
    let target = bound(Math.round(scrollY / step())),
      origin = target;
    progress = target;
    narrow = innerWidth < 850 || innerHeight > innerWidth;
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
        Home: -11,
        End: 11,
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
      narrow = innerWidth < 850 || innerHeight > innerWidth;
      if (width !== innerWidth || Math.abs(height - innerHeight) > 120) go(active);
      width = innerWidth;
      height = innerHeight;
    }
    function animate(now: number) {
      const dt = Math.min(now - last, 60);
      last = now;
      if (!stop && !quiet) time += dt * 0.00029;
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

{#snippet type(label: string)}
  {#each label.split(" ") as word, j (j)}{j ? " " : ""}<span style:--j={j + 1}>{word}</span>{/each}
{/snippet}
<div bind:this={rail} aria-hidden="true" style="height:1200dvh"></div>
<main
  bind:this={host}
  class="theatre"
  data-screen={active}
  data-film={site.slug}
  style:--accent={"#" + colors[site.palette]}
  style:--font={fonts[f.i % 5]}
>
  <Screen
    first={frame(base)}
    second={base < 11 ? frame(base + 1) : undefined}
    mix={progress - base}
    cut={splice(site.id, base)}
  />
  <div class="filmhead">
    <a href="/cinema/" class="kinologo"><b>◐</b> Kinoscope</a>
    <small>{f.name} &nbsp; / &nbsp; {v.name}</small>
    <div>
      <a
        href={labLink(
          motion(site.id, active),
          splice(site.id, Math.min(active, 10)),
          story.g,
          frame(active).color,
        )}
      >
        Lab ↗
      </a>
      <button disabled={quiet} onclick={() => (stop = !stop)}>
        {quiet ? "Still" : stop ? "Play" : "Pause"}
      </button>
    </div>
  </div>
  {#each chapters as chapter, i (chapter)}
    <section
      aria-label={chapter}
      data-scene={i}
      data-side={layout(i)}
      data-type={v.i}
      inert={active !== i}
      style:--away={i - progress}
      style:opacity={clamp(1 - Math.abs(i - progress) * 2.12)}
      style:visibility={Math.abs(i - progress) > 0.55 ? "hidden" : "visible"}
    >
      <div class="words">
        <small>
          <i></i
          >{i === 0
            ? story.genre + "　/　" + f.name
            : i === 1
              ? v.name
              : i === 9
                ? f.name
                : i === 10
                  ? "Keepsake"
                  : chapter}
        </small>
        {#if i === 0}
          <h1>{@render type(story.title)}</h1>
          <p>{story.pitch}</p>
          <button class="pill" onclick={() => go(1)}>Enter film <span>↓</span></button>
        {:else if i === 1}
          <h2>{@render type(v.name)}</h2>
          <p>{v.idea} {f.task} for <em>{story.title}</em>.</p>
          <button class="pill" onclick={() => go(2)}>Begin ↓</button>
        {:else if i < 5}
          <h2>{@render type(headings[i])}</h2>
          <p>{ticket.lines[i - 2].note}</p>
          <div class="cue"><small>0{i - 1}</small> {ticket.lines[i - 2].action}</div>
          <button class="pill" onclick={() => go(i + 1)}>
            {i === 4 ? "Choose the ending" : "Next image"} ↓
          </button>
        {:else if i === 5}
          <h2>{@render type(v.question)}</h2>
          <div class="actions">
            {#each v.options as name, j (name)}
              <button
                aria-pressed={answer === j}
                onclick={() => {
                  answer = j;
                  go(6);
                }}
              >
                {name} ↘
              </button>
            {/each}
          </div>
        {:else if i === 6}
          <h2>{@render type(headings[i])}</h2>
          <p>{ticket.end}</p>
          <div class="actions">
            <button onclick={() => go(5)}>Rewind ↑</button><button
              aria-pressed="true"
              onclick={() => go(7)}
            >
              {f.task} ↓
            </button>
          </div>
        {:else if i === 7}
          <h2>{@render type(f.label)}</h2>
          <p>{f.task}.</p>
          <div class="actions">
            {#each f.options as choice, j (choice)}
              <button aria-pressed={option === j} onclick={() => (option = j)}>{choice}</button>
            {/each}
          </div>
          <button class="under" onclick={() => go(8)}>Set {f.unit.toLowerCase()} ↓</button>
        {:else if i === 8}
          <h2>{quantity}</h2>
          <label>
            {f.unit}<input
              aria-label={f.unit}
              type="range"
              min={f.min}
              step={f.step}
              max={f.max}
              value={quantity}
              oninput={(e) => (value = e.currentTarget.valueAsNumber)}
            />
          </label>
          <p>{ticket.choice} · {ticket.total}</p>
          <button class="pill" onclick={() => go(9)}>Review ↓</button>
        {:else if i === 9}
          <h2>{f.output}</h2>
          <p>{ticket.choice} / {ticket.total}</p>
          <div class="programme">
            {#each ticket.lines as line (line.image)}
              <div>
                <small>{line.value}</small>
                <div>{line.image}<em>{line.action}</em></div>
              </div>
            {/each}
          </div>
          <div class="actions">
            <button onclick={() => go(7)}>Edit ↑</button><button
              aria-pressed="true"
              onclick={() => go(10)}
            >
              Make card ↓
            </button>
          </div>
        {:else if i === 10}
          <h2>{@render type(story.title)}</h2>
          <p>{ticket.end}</p>
          <input
            aria-label="Personal credit"
            type="text"
            placeholder="Add your name"
            maxlength="40"
            bind:value={credit}
          />
          <button class="pill" onclick={exportSheet}>Save {f.output} ↓</button>
        {:else}
          <h2>Fin.</h2>
          <p>{story.title} · {v.name}<br />{f.name} / № {serial(site.id)}</p>
          <div class="actions">
            <button onclick={() => go(0)}>Replay ↑</button><a href={link(site.id + 219)}>
              Next film ↗
            </a><a href="/cinema/">Index</a>
          </div>
        {/if}
      </div>
    </section>
  {/each}
  <nav aria-label="Film scenes">
    <button aria-label="Previous scene" disabled={!active} onclick={() => go(active - 1)}>↑</button>
    <select
      aria-label="Jump to scene"
      value={active}
      onchange={(e) => go(Number(e.currentTarget.value))}
    >
      {#each chapters as title, i (title)}
        <option value={i}>{String(i + 1).padStart(2, "0")} / {title}</option>
      {/each}
    </select>
    <div class="filmstrip">
      {#each chapters as name, i (name)}
        <button
          aria-label={"View " + name}
          aria-current={active === i ? "step" : undefined}
          onclick={() => go(i)}
        >
          <i style:scale={clamp(progress - i + 1) + " 1"}></i>
        </button>
      {/each}
    </div>
    <small>{active + 1} / 12</small>
    <button
      aria-label={active === 11 ? "Restart" : "Next scene"}
      onclick={() => go(active === 11 ? 0 : active + 1)}
    >
      {active === 11 ? "↺" : "↓"}
    </button>
  </nav>
</main>
