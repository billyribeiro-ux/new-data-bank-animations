<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount, untrack } from "svelte";
  import { follow } from "../flagships/timeline";
  import {
    type Exhibition as Edition,
    brief,
    initial,
    restore,
    pad,
    names,
    intro,
    path,
    total,
    effectsCopy,
    defaultDials,
  } from "./catalog";
  import { poster, sheet, download } from "./exports";
  import Artwork from "./Artwork.svelte";
  import Sketch from "./Sketch.svelte";
  import "./style.css";
  import type { Snippet } from "svelte";
  let {
    s,
    extra,
    nextSite,
    librarySize = total,
  }: {
    s: Edition;
    extra?: Snippet<[string, number, boolean]>;
    nextSite?: { slug: string; collection?: string };
    librarySize?: number;
  } = $props();
  const collection = $derived(s.collection ?? "overture"),
    home = $derived("/" + collection + "/"),
    length = $derived(s.chapters.length);
  let rail: HTMLDivElement, menu: HTMLDialogElement;
  let progress = $state(0),
    solo = $state(-1),
    reduced = $state(false),
    hold = $state(false),
    ready = $state(false),
    invalid = $state(false);
  let plan = $state(initial()),
    seek = (n: number) => {
      void n;
    };
  const quiet = $derived(hold || reduced);
  const ix = $derived(Math.round(progress)),
    c = $derived(s.chapters[ix]),
    key = $derived(c.key);
  const info = $derived(brief(s, plan)),
    store = untrack(() => (s.collection ?? "overture") + ":1:" + s.slug);
  const a = $derived(s.look),
    topic = $derived(s.topic),
    program = $derived(s.program);
  const to = (n: number) => path(s) + "?chapter=" + (n + 1);
  const at = (k: string) => s.chapters.findIndex((ch) => ch.key === k);
  function go(n: number) {
    menu.close();
    if (n < 0 || n >= s.chapters.length) return;
    if (solo >= 0) location.assign(to(n));
    else seek(n);
  }
  function toggle(i: number) {
    if (plan.picks[i] && info.route.length === 1) return;
    plan.picks[i] = !plan.picks[i];
  }
  function write() {
    try {
      localStorage.setItem(store, JSON.stringify(plan));
    } catch {
      /* Session only. */
    }
  }
  $effect(() => {
    if (ready) {
      JSON.stringify(plan);
      const token = setTimeout(write, 180);
      return () => clearTimeout(token);
    }
  });
  onMount(() => {
    const arg = new URL(location.href).searchParams.get("solo");
    if (arg !== null) {
      if (!/^\d{2}$/.test(arg) || Number(arg) < 1 || Number(arg) > length) {
        invalid = true;
        return;
      }
      solo = Number(arg) - 1;
      progress = solo;
    }
    try {
      plan = restore(localStorage.getItem(store));
    } catch {
      /* Private mode. */
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function motion() {
      reduced = mq.matches;
    }
    motion();
    mq.addEventListener("change", motion);
    const track = follow(
      rail,
      s,
      solo,
      (n) => {
        if (Math.round(n) !== ix && document.activeElement?.closest(".ov-body"))
          (document.activeElement as HTMLElement).blur();
        progress = reduced ? Math.round(n) : n;
      },
      () => quiet,
      s.collection ? (url) => void goto(url, { shallow: true, replace: true }) : undefined,
    );
    seek = track.seek;
    ready = true;
    window.addEventListener("pagehide", write);
    return () => {
      write();
      track.destroy();
      window.removeEventListener("pagehide", write);
      mq.removeEventListener("change", motion);
    };
  });
  const side = $derived((ix + s.format + s.style) % 2);
  const cut = $derived(quiet ? 0 : progress - ix);
  const effect = $derived(c.effect);
  const next = $derived(nextSite ?? intro((s.id + 137) % total));
</script>

{#snippet pills()}
  {#each s.order as i}
    <button
      class="ov-option"
      aria-pressed={plan.picks[i]}
      disabled={plan.picks[i] && info.route.length === 1}
      onclick={() => toggle(i)}
    >
      {topic.field.stops[i]}<span>{plan.picks[i] ? "✓" : "＋"}</span>
    </button>
  {/each}
{/snippet}
{#snippet advance(label: string, dest: number)}
  <button class="ov-cta" onclick={() => go(dest)}>{label} <span>↗</span></button>
{/snippet}
<div
  class={[
    "ov ov-story ov-style" + s.style + " ov-form" + s.format,
    { meridian: !!s.collection, "ov-solo": solo >= 0 || invalid, "ov-quiet": quiet },
  ]}
  style:--bg={a.bg}
  style:--ink={a.fg}
  style:--color={a.accent}
  style:--second={a.second}
  style:--size={topic.title.length}
  style:--count={s.chapters.length}
  style:--scroll={progress}
  data-site={s.slug}
  data-chapter={ix + 1}
  data-key={key}
  data-ready={ready}
  bind:this={rail}
>
  <div class="ov-pin">
    <header>
      <a href={home} class="ov-brand" data-sveltekit-reload><b>◒</b> {topic.title}</a><small
        class="ov-wide"
      >
        {program.name}　/　{a.name}
      </small><button
        aria-label={hold ? "Resume motion" : "Pause motion"}
        disabled={reduced}
        onclick={() => (hold = !hold)}
      >
        {quiet ? "▶" : "Ⅱ"}
      </button><button onclick={() => menu.showModal()}>Index <span>☰</span></button>
    </header>
    {#if invalid}
      <main>
        <p>This scene number is unavailable.</p>
        <a href={path(s)} data-sveltekit-reload>Open the exhibition ↗</a>
      </main>
    {:else}
      <main
        class={{
          "ov-cover": key === "start" || key === "end" || key === "type",
          "ov-flip": side === 1,
        }}
      >
        <div class="ov-mark" aria-hidden="true"></div>
        <div class="ov-art" style:--offset={quiet ? 0 : Math.cos(progress * Math.PI)}>
          <Artwork {s} p={progress} {quiet} dials={plan.dials} />
        </div>
        {#key ix}
          <div class="ov-body" style:--cut={cut} style:opacity={Math.max(0, 1 - Math.abs(cut) * 2)}>
            {#if key === "start"}
              <div class="ov-head">
                <small>{topic.field.name}　·　{a.motion}</small>
                <h1>{topic.title}</h1>
              </div>
              <div class="ov-bottom">
                <div>
                  <small>{a.name}　/　{pad(s.subject + 1)}</small><strong>{program.name}</strong>
                </div>
                {@render advance("Enter", 1)}
              </div>
            {:else if key === "type"}
              <div class="ov-kinetic" aria-label={topic.title + " " + a.motion}>
                {#each [topic.title, a.motion, topic.field.name] as text, i}
                  <div aria-hidden="true" style:--way={i % 2 ? -1 : 1}>
                    <span>{(text + "　✳　").repeat(5)}</span>
                  </div>
                {/each}
              </div>
            {:else if key === "end"}
              <footer>
                <small>{s.heading}</small>
                <h2>Encore</h2>
                <div class="ov-row">
                  <button onclick={() => go(0)}>Replay</button><button
                    onclick={() => go(at("brief"))}
                  >
                    My brief
                  </button><a data-sveltekit-reload href={path(next)}>Next exhibition ↗</a><a
                    data-sveltekit-reload
                    href={home}
                  >
                    All {librarySize.toLocaleString("en-US")} ↗
                  </a>
                </div>
                <small>{s.collection ? "Meridian" : "Overture"}　/　Sakae　·　Concept series</small>
              </footer>
            {:else}
              <article class="sf-scroll">
                <small>{pad(ix + 1)}　 /　{effect >= 0 ? a.motion : topic.title}</small>
                <h2>{c.title}</h2>
                {#if key === "intro"}
                  <p>{topic.story}</p>
                  {@render advance("Explore the rooms", at("list"))}
                {:else if key === "format"}
                  <p>{program.description}</p>
                  <strong>{program.minutes} min　·　From ${program.price}</strong>{@render advance(
                    "See times",
                    at("clock"),
                  )}
                {:else if c.stop >= 0}
                  <p>{program.actions[s.order.indexOf(c.stop)]}.</p>
                  <button
                    aria-pressed={plan.picks[c.stop]}
                    disabled={plan.picks[c.stop] && info.route.length === 1}
                    onclick={() => toggle(c.stop)}
                  >
                    {plan.picks[c.stop] ? "In your route ✓" : "Add to route ＋"}
                  </button>
                  <small>{info.route.length} of 3 rooms selected</small>
                {:else if effect >= 0}
                  <p>{effectsCopy[effect]}</p>
                  <label>
                    {c.title}　{plan.dials[effect]}<input
                      type="range"
                      min="0"
                      max="100"
                      aria-label={c.title}
                      bind:value={plan.dials[effect]}
                    />
                  </label>
                  <div class="ov-row">
                    <button onclick={() => (plan.dials[effect] = defaultDials[effect])}>
                      Reset
                    </button><button onclick={() => poster(s, plan)}>Print ↓</button>
                  </div>
                {:else if extra && key.startsWith("lab-")}
                  {@render extra(key, progress, quiet)}
                {:else if key === "draw"}
                  <Sketch bind:plan slug={s.slug} />
                {:else if key === "poster"}
                  <p>
                    Take home a 1500 × 1900 print with your settings and {plan.strokes.length} ink
                    strokes.
                  </p>
                  <button class="ov-cta" onclick={() => poster(s, plan)}>Save PNG ↓</button><button
                    onclick={() => go(at("draw"))}
                  >
                    Edit drawing
                  </button>
                {:else if key === "list"}
                  {@render pills()}<small>Keep at least one room.</small>
                {:else if key === "clock"}
                  {#each info.route as item}
                    <p class="ov-slot"><b>{item.at}　{item.room}</b><br />{item.prompt}</p>
                  {/each}
                  {@render advance("Edit route", at("list"))}
                {:else if key === "date"}
                  <p>Choose a day for your personal plan. Dates are illustrative.</p>
                  <label>Visit date<input type="date" bind:value={plan.day} /></label>
                  <strong>{info.day}　·　{info.route[0].at}</strong>
                {:else if key === "party"}
                  <label>
                    Visitors　{plan.party}<input
                      type="range"
                      aria-label="Visitors"
                      min="1"
                      max="12"
                      bind:value={plan.party}
                    />
                  </label>
                  <p>${info.estimateUSD} for {plan.party}</p>
                {:else if key === "pass"}
                  {#each names as item, i}
                    <button
                      class="ov-option"
                      aria-pressed={plan.pass === i}
                      onclick={() => (plan.pass = i)}
                    >
                      {item} <b>${program.price + [0, 8, 22][i]}</b>
                    </button>
                  {/each}
                {:else if key === "quote"}
                  <p>{plan.party} × {info.pass}<br />{info.day} · {info.route.length} rooms</p>
                  <strong>USD ${info.estimateUSD}</strong>{@render advance(
                    "Edit group",
                    at("party"),
                  )}
                {:else if key === "notes"}
                  <label>
                    What did you notice?<textarea
                      maxlength="600"
                      rows="4"
                      bind:value={plan.note}
                    ></textarea>
                  </label><small>Saved in this browser when storage is available.</small>
                {:else if key === "brief"}
                  <p>{info.day}　·　{info.people} visitors　·　${info.estimateUSD}</p>
                  <button
                    class="ov-cta"
                    onclick={() => download(s.slug + ".json", JSON.stringify(info, null, 2))}
                  >
                    Save itinerary ↓
                  </button><small>{info.notice}</small>
                  <button
                    onclick={() => {
                      plan = initial();
                      go(0);
                    }}
                  >
                    Clear choices & restart
                  </button>
                {/if}
              </article>
            {/if}
          </div>
        {/key}
      </main>
      <nav aria-label="Chapter navigation">
        <button aria-label="Previous chapter" disabled={!ix} onclick={() => go(ix - 1)}>←</button>
        <small aria-live="polite">
          {pad(ix + 1)} / {length} <span class="ov-wide">　{c.title}</span>
        </small>
        <div class="ov-meter"><i style:width={((progress + 1) / length) * 100 + "%"}></i></div>
        {#if solo >= 0}
          <a href={to(ix)} data-sveltekit-reload>Full site ↗</a>
        {:else}
          <a data-sveltekit-reload href={path(s, ix)}>Solo ↗</a>
        {/if}
        <button aria-label="Next chapter" disabled={ix === length - 1} onclick={() => go(ix + 1)}>
          →
        </button>
      </nav>
    {/if}
    <dialog bind:this={menu} aria-label="Exhibition index">
      <div class="ov-tools">
        <a href={home} data-sveltekit-reload>Gallery ↗</a><button onclick={() => sheet(s)}>
          CSV ↓
        </button><button onclick={() => menu.close()}>Close ×</button>
      </div>
      {#each s.chapters as ch}
        <div class="ov-item">
          <button aria-current={ix === ch.index ? "step" : undefined} onclick={() => go(ch.index)}>
            {pad(ch.index + 1)}　{ch.title}
          </button><a data-sveltekit-reload href={path(s, ch.index)}>Solo ↗</a>
        </div>
      {/each}
    </dialog>
  </div>
</div>
