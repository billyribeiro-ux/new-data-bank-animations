<script lang="ts">
  import { isolate, releaseSection, followSection } from "../isolated";
  import { onMount } from "svelte";
  import { labels, catalog, graphic, address, plan, pad, type Book } from "./books";
  import { palettes, visualLink, wrap } from "./score";
  import { poster } from "./export";
  import { editions } from "../catalog";
  import { compose, glide } from "../../../transitions/stage";
  import Surface from "./Surface.svelte";
  import "./book.css";
  import "./covers.css";
  let { book }: { book: Book } = $props();
  const f = $derived(book.format),
    s = $derived(book.subject);
  const titles = $derived(labels(book));
  const fonts = [
    '"Archivo Black"',
    '"Barlow Condensed"',
    '"Space Grotesk"',
    '"Bodoni Moda"',
    '"Instrument Serif"',
  ];
  let order = $state([0, 1, 2]),
    choice = $state(0),
    units = $state<number>(),
    byline = $state(""),
    art = $state(0);
  const quantity = $derived(units ?? f.min + f.step * 2);
  const design = $derived(plan(book, order, choice, quantity));
  const tone = $derived(wrap(book.palette + choice * 7, 20));
  const finalId = $derived(graphic(book.id, art === 0 ? 10 : art === 1 ? 9 : 2 + order[0]));
  const word = $derived(s.motifs[order[0]]);
  let position = $state(0),
    reduced = $state(false),
    paused = $state(false),
    time = $state(0.19);
  const active = $derived(Math.round(position));
  const next = $derived(catalog[wrap(book.id + 221, catalog.length)]);
  let track: HTMLDivElement;
  let go: (i: number) => void = () => {};
  function feature(n: number) {
    order = [n, ...order.filter((v) => v !== n)];
    art = 0;
  }
  function color(i: number) {
    return i >= 9
      ? tone
      : wrap(book.palette + [0, 6, 3, 12, 7, 9, 2, 10, 4][i] + (i === 6 ? choice * 7 : 0), 20);
  }
  function style(i: number) {
    const [paper, ink, pop] = palettes[color(i)];
    const off = i - position;
    const cut =
      editions[(book.id * 13 + Math.max(0, Math.ceil(position) - 1) * 7) % editions.length].cut;
    return (
      "--paper:" +
      paper +
      ";--ink:" +
      ink +
      ";--pop:" +
      pop +
      ";--shift:" +
      off +
      ";" +
      compose(cut, off, reduced)
    );
  }
  onMount(() => {
    const pinned = isolate(12);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      reduced = media.matches;
    }
    preference();
    media.addEventListener("change", preference);
    let last = performance.now(),
      raf = 0,
      velocity = 0,
      target = 0,
      timer = 0,
      origin = 0;
    const unit = () => Math.max(1, (track.clientHeight - innerHeight) / 11);
    const bound = (v: number) => Math.min(11, Math.max(0, v));
    go = (i) => {
      if (pinned >= 0) {
        if (i !== pinned) followSection(i);
        return;
      }
      clearTimeout(timer);
      target = origin = bound(i);
      window.scrollTo({ top: Math.round(unit() * target), behavior: "instant" });
      if (reduced) position = target;
    };
    function follow() {
      const y = bound(scrollY / unit());
      clearTimeout(timer);
      if (Math.abs(y - Math.round(y)) < 0.002) {
        target = origin = Math.round(y);
        return;
      }
      target = y;
      timer = window.setTimeout(() => {
        const diff = target - origin;
        go(
          Math.abs(diff) > 0.065 && Math.abs(diff) < 1
            ? origin + Math.sign(diff)
            : Math.round(target),
        );
      }, 215);
    }
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      const values: Record<string, number> = {
        ArrowDown: 1,
        ArrowRight: 1,
        PageDown: 1,
        ArrowUp: -1,
        ArrowLeft: -1,
        PageUp: -1,
        Home: -11,
        End: 11,
      };
      if (Object.hasOwn(values, e.key)) {
        e.preventDefault();
        go(Math.round(target) + values[e.key]);
      }
    }
    function frame(now: number) {
      const dt = now - last;
      last = now;
      if (!paused && !reduced) time = (time + Math.min(50, dt) / 16500) % 1;
      if (position !== target || velocity) {
        const v = glide(
          position,
          velocity,
          target,
          dt,
          Math.max(0.64, Math.abs(position - target) * 0.63),
        );
        position = reduced ? Math.round(target) : v.position;
        velocity = reduced ? 0 : v.velocity;
      }
      raf = requestAnimationFrame(frame);
    }
    function resize() {
      go(active);
    }
    target = position = origin = bound(Math.round(scrollY / unit()));
    raf = requestAnimationFrame(frame);
    if (pinned >= 0) {
      position = origin = target = pinned;
      return () => {
        releaseSection();
        cancelAnimationFrame(raf);
        media.removeEventListener("change", preference);
      };
    }
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      media.removeEventListener("change", preference);
      window.removeEventListener("scroll", follow);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
    };
  });
</script>

<div bind:this={track} style="height:1200dvh" aria-hidden="true"></div>
{#snippet heading(label: string)}
  {#each label.split(" ") as token, index (index)}
    {index ? " " : ""}<span style:--step={index + 1}>{token}</span>
  {/each}
{/snippet}
<main class="folio" style:--face={fonts[f.index % 5]} data-book={book.slug} data-frame={active}>
  <div class="binding">
    <a href="/atlas/">✳ &nbsp; Atlas</a>
    <strong>{f.name}</strong>
    <button disabled={reduced} onclick={() => (paused = !paused)}>
      {reduced ? "Still" : paused ? "Play" : "Pause"}
    </button>
  </div>
  {#each titles as title, i (i)}
    <section data-scene={i} inert={i !== active} aria-label={title} style={style(i)}>
      <div
        class={i === 0 ? "paper sleeve" : "paper"}
        data-layout={(f.index + i * 3) % 10}
        data-shape={(f.index + i * 7) % 20}
      >
        <div class="plate">
          {#if Math.abs(position - i) < 1}
            <Surface
              id={i === 10 ? finalId : graphic(book.id, i)}
              word={i >= 9 ? word : i >= 2 && i <= 4 ? s.motifs[i - 2] : s.title}
              palette={color(i)}
              time={time + (reduced ? 0 : (i - position) * 0.24)}
            />
          {/if}
        </div>
        {#if i === 0 && [0, 6, 11, 12, 16].includes(f.index)}
          <div class="ticker" aria-hidden="true">
            <div>
              {#each [1, 2, 3, 4, 5, 6, 7, 8] as index (index)}
                <span>{s.motifs.join("　✳　")}　✳</span>
              {/each}
            </div>
          </div>
        {/if}
        <div class="copy">
          <small>
            {pad(i + 1)} &nbsp;/&nbsp; {i === 0 ? s.category : i === 1 ? f.name : title}
          </small>
          {#if i === 0}
            <h1 class="headline">{@render heading(s.title)}</h1>
            <p>{f.task}.</p>
            <button class="primary" onclick={() => go(1)}>Step inside <span>↓</span></button>
          {:else if i === 1}
            <h2 class="headline">{@render heading(f.task + ".")}</h2>
            <p>{s.intro}. Explore three studies and choose which one leads your {f.output}.</p>
            <button class="primary" onclick={() => go(2)}>View studies ↓</button>
          {:else if i <= 4}
            <h2 class="headline">{@render heading(s.motifs[i - 2])}</h2>
            <p>{s.order[i - 2]} &nbsp; / &nbsp; {f.actions[i - 2]} {s.motifs[i - 2]}.</p>
            <button
              class="primary"
              aria-pressed={order[0] === i - 2}
              onclick={() => feature(i - 2)}
            >
              {order[0] === i - 2 ? "Opening study ✓" : "Make this the opener"}
            </button>
            <a class="remix" href={visualLink(graphic(book.id, i), s.motifs[i - 2], color(i))}>
              Remix ↗
            </a>
          {:else if i === 5}
            <h2>Set the order.</h2>
            <p>Choose a study to move it to the front.</p>
            <div class="choices">
              {#each order as v, n (v)}
                <button aria-pressed={n === 0} onclick={() => feature(v)}>
                  {pad(n + 1)}　{s.motifs[v]}
                </button>
              {/each}
            </div>
          {:else if i === 6}
            <h2>Choose the {f.option.toLowerCase()}.</h2>
            <div class="choices">
              {#each f.values as name, n (name)}
                <button aria-pressed={choice === n} onclick={() => (choice = n)}>{name}</button>
              {/each}
            </div>
          {:else if i === 7}
            <h2>{quantity}</h2>
            <input
              aria-label={f.label}
              type="range"
              min={f.min}
              max={f.max}
              step={f.step}
              value={quantity}
              oninput={(e) => (units = e.currentTarget.valueAsNumber)}
            />
            <p>{design.total} · {design.direction}</p>
          {:else if i === 8}
            <h2>Sign your work.</h2>
            <p>Credit a person or studio on your {f.output}.</p>
            <input
              aria-label="Credit"
              type="text"
              placeholder={s.title}
              maxlength="36"
              bind:value={byline}
            />
            <button class="primary" onclick={() => go(9)}>See proof ↓</button>
          {:else if i === 9}
            <h2>{s.title}</h2>
            <p>{design.direction} · {design.total}</p>
            <div class="notes">
              {#each design.lines as line (line.title)}
                <div><small>{line.span}</small>{line.text}</div>
              {/each}
            </div>
            <button class="primary" onclick={() => go(5)}>Revise ↑</button>
            <button class="remix" onclick={() => go(10)}>Finish ↓</button>
          {:else if i === 10}
            <h2>Your {f.output}.</h2>
            <p>{byline.trim() || book.title} · {design.total}</p>
            <button
              class="primary"
              onclick={() => poster(book, byline, design, finalId, tone, time)}
            >
              Save PNG ↓
            </button>
            <button class="remix" onclick={() => (art = wrap(art + 1, 3))}>Change art</button>
          {:else}
            <h2>Next edition.</h2>
            <a class="primary" href={address(next)}>{next.title} ↗</a>
            <div class="endlinks">
              <a href="/atlas/">All editions</a><a href={visualLink(finalId, word, tone)}>
                Composer
              </a><button onclick={() => go(0)}>Top ↑</button>
            </div>
          {/if}
        </div>
      </div>
    </section>
  {/each}
  <nav aria-label="Scenes">
    <button disabled={active === 0} aria-label="Previous scene" onclick={() => go(active - 1)}>
      ↑
    </button>
    <select
      aria-label="Jump to scene"
      value={active}
      onchange={(e) => go(Number(e.currentTarget.value))}
    >
      {#each titles as title, i (i)}<option value={i}>{pad(i + 1)} / {title}</option>{/each}
    </select>
    <small>{pad(active + 1)} / 12</small>
    <button
      aria-label={active === 11 ? "Back to start" : "Next scene"}
      onclick={() => go(active === 11 ? 0 : active + 1)}
    >
      {active === 11 ? "↺" : "↓"}
    </button>
    <i style:width={(position / 11) * 100 + "%"}></i>
  </nav>
</main>
