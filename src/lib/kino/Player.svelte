<script lang="ts">
  import { onMount, tick, untrack } from "svelte";
  import Scene from "./Scene.svelte";
  import { type Site, url, works, program, title, pad } from "./catalog";
  import { transition } from "./view";
  import { csv } from "./io";
  import { restore, defaultSettings } from "./view";
  let {
    s,
    initial,
    solo,
    picks,
    toggle,
    replace,
    mix,
    tour,
    write,
    record,
    load,
  }: {
    s: Site;
    initial: number;
    solo: boolean;
    picks: string[];
    toggle: (key: string) => void;
    replace: (path: string) => void;
    mix: number;
    tour: boolean;
    write: (name: string, path: string, reel: boolean) => void;
    record: (slug: string, data: string) => void;
    load: (slug: string) => string | null;
  } = $props();
  let current = $state(0),
    previous = $state(-1),
    settings = $state(untrack(() => defaultSettings(s))),
    active = $state(false),
    reduced = $state(false),
    paused = $state(false),
    auto = $state(false);
  let stage: HTMLElement, dialog: HTMLDialogElement;
  const order = $derived(program(s.id)),
    at = $derived(active ? current : initial),
    path = $derived(url(s.id, at, true)),
    quiet = $derived(reduced || paused);
  let tracks: Animation[] = [],
    revision = 0;
  function clear() {
    revision++;
    for (const a of tracks) a.cancel();
    tracks = [];
    previous = -1;
  }
  async function move(i: number, jump = false) {
    dialog?.close();
    if (i < 0 || i >= 180) return;
    if (solo) {
      location.hash = url(s.id, i);
      return;
    }
    if (i === current || (!jump && previous >= 0)) return;
    const last = current;
    clear();
    const rev = revision;
    if (!quiet) previous = last;
    current = i;
    replace(url(s.id, i));
    if (quiet) return;
    await tick();
    if (rev !== revision) return;
    const [before, after] = stage.querySelectorAll<HTMLElement>(".ki-track");
    tracks = transition(before, after, settings, Math.min(i, last), Math.sign(i - last));
    tracks[0].onfinish = () => {
      if (rev === revision) clear();
    };
  }
  function step(d: number) {
    if (mix >= 0) {
      const n = tour ? 150 : picks.length;
      location.hash = (tour ? "#tour/" : "#reel/") + ((mix + d + n) % n);
      return;
    }
    if (solo) {
      const next = at + d;
      if (next >= 0 && next < 180) location.hash = url(s.id, next, true);
      return;
    }
    void move(at + d);
  }
  function go(k: number) {
    void move(order.indexOf(k), true);
  }
  function pack(single: boolean) {
    write(
      "kino-" + String(s.id) + (single ? "-" + pad(at + 1) : ""),
      single ? path : url(s.id),
      false,
    );
  }
  $effect(() => {
    if (active) record(String(s.id), JSON.stringify(settings));
  });
  $effect(() => {
    if (!auto || !active || previous >= 0 || at === 180 - 1) return;
    const timer = setTimeout(() => {
      if (!dialog.open) step(1);
      else auto = false;
    }, 6300);
    return () => clearTimeout(timer);
  });
  onMount(() => {
    current = initial;
    settings = restore(s, load(String(s.id)));
    active = true;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function media() {
      reduced = mq.matches;
      if (reduced) clear();
    }
    media();
    mq.addEventListener("change", media);
    const mounted = performance.now();
    let sum = 0,
      prev = 0,
      locked = false,
      x = 0,
      y = 0,
      ignore = false;
    function inner(el: EventTarget | null, d: number) {
      const box = (el as HTMLElement)?.closest<HTMLElement>(".ki-copy,textarea,.ki-pad");
      return (
        box && (d < 0 ? box.scrollTop > 1 : box.scrollHeight - box.scrollTop > box.clientHeight + 2)
      );
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || dialog.open || inner(e.target, e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - prev > 200) {
        sum = 0;
        locked = false;
      }
      prev = now;
      if (locked || previous >= 0 || (solo && now - mounted < 550)) return;
      sum += e.deltaY * (e.deltaMode ? 17 : 1);
      if (Math.abs(sum) > 34) {
        locked = true;
        step(Math.sign(sum));
      }
    }
    function touch(e: TouchEvent) {
      ignore =
        e.touches.length !== 1 ||
        !!(e.target as Element).closest("button,a,input,textarea,.ki-pad");
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    }
    function end(e: TouchEvent) {
      const dx = x - e.changedTouches[0].clientX,
        dy = y - e.changedTouches[0].clientY;
      if (ignore || inner(e.target, dy) || Math.max(Math.abs(dx), Math.abs(dy)) < 50) return;
      step(Math.sign(Math.abs(dx) > Math.abs(dy) ? dx : dy));
    }
    function key(e: KeyboardEvent) {
      if (
        dialog.open ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as Element).closest("input,select,textarea")
      )
        return;
      if (["ArrowRight", "PageDown", "ArrowDown"].includes(e.key)) step(1);
      else if (["ArrowLeft", "PageUp", "ArrowUp"].includes(e.key)) step(-1);
      else if (e.key === "Home") go(150);
      else if (e.key === "End") go(164);
      else if (e.key === "Escape") location.hash = "#/";
      else return;
      e.preventDefault();
    }
    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("touchstart", touch);
    stage.addEventListener("touchend", end);
    window.addEventListener("keydown", key);
    return () => {
      clear();
      mq.removeEventListener("change", media);
      window.removeEventListener("keydown", key);
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("touchstart", touch);
      stage.removeEventListener("touchend", end);
    };
  });
</script>

<main class={["ki-player", { quiet, "ki-reel": mix >= 0 }]}>
  <header class="ki-row">
    <a href="#/" class="ki-logo" aria-label="Kino home"><i></i><span>Kino</span></a><strong>
      {works[s.work].name + " / " + s.client.name}
    </strong>
    <button class="ki-wide" onclick={() => go(160)}>Timing</button>
    <button class="ki-wide" onclick={() => go(159)}>Draw</button>
    <button
      onclick={() => {
        auto = false;
        dialog.showModal();
      }}
    >
      Chapters ☰
    </button>
    <button
      class="ki-star"
      aria-label="Save chapter"
      aria-pressed={picks.includes(path)}
      onclick={() => {
        if (mix >= 0 && !tour) location.hash = "#/";
        toggle(path);
      }}
    >
      {picks.includes(path) ? "★" : "☆"}
    </button>
  </header>
  <div class="ki-stage" bind:this={stage} aria-busy={previous >= 0}>
    {#each previous >= 0 ? [previous, at] : [at] as i (i)}
      <div class="ki-track" inert={i !== at}>
        <Scene {s} k={order[i]} bind:o={settings} {go} {quiet} {pack} />
      </div>
    {/each}
  </div>
  <nav class="ki-row">
    <button
      class="ki-arrow"
      disabled={mix < 0 && at === 0}
      aria-label="Previous chapter"
      onclick={() => step(-1)}
    >
      ←
    </button>
    <small aria-live="polite">
      {mix >= 0
        ? "Reel " + pad(mix + 1) + " / " + pad(tour ? 150 : picks.length)
        : pad(at + 1) + " / " + pad(180)}　<span class="ki-wide">{title(order[at])}</span>
    </small>
    <div class="ki-meter"><i style:width={(100 * (at + 1)) / 180 + "%"}></i></div>
    <button
      class="ki-wide"
      disabled={reduced}
      onclick={() => {
        paused = !paused;
        clear();
      }}
    >
      {quiet ? "Motion off" : "Pause motion"}
    </button>
    <a href={solo ? url(s.id, at) : path}>{solo ? "Full site" : "Solo"} ↗</a>
    <button
      class="ki-arrow"
      disabled={mix < 0 && at === 180 - 1}
      aria-label="Next chapter"
      onclick={() => step(1)}
    >
      →
    </button>
  </nav>
  <dialog bind:this={dialog} class="ki-dialog">
    <div class="ki-row">
      <strong>{works[s.work].name + " / " + s.client.name}</strong><button
        onclick={() => dialog.close()}
      >
        Close ✕
      </button>
    </div>
    <div class="ki-actions">
      <button
        disabled={reduced}
        onclick={() => {
          paused = !paused;
          clear();
        }}
      >
        {quiet ? "Motion off" : "Pause motion"}
      </button>
      {#if !solo}
        <button
          onclick={() => {
            auto = true;
            dialog.close();
            if (at === 180 - 1) go(150);
          }}
        >
          Play through ▷
        </button>
      {/if}
      <button onclick={() => go(160)}>Tempo</button><button onclick={() => go(159)}>
        {"Draw"} ↗
      </button>
      <button onclick={() => pack(true)}>Offline chapter ↓</button><button
        onclick={() => pack(false)}
      >
        Offline site ↓
      </button>
      <button onclick={() => csv(s)}>Section CSV ↓</button>
    </div>
    {#each order as k, i}
      <div class="ki-line">
        <button aria-current={i === at ? "step" : undefined} onclick={() => move(i, true)}>
          <small>{pad(i + 1)}</small> {title(k)}
        </button><a aria-label={"Solo " + title(k)} href={url(s.id, i, true)}>↗</a>
        <button aria-label={"Save " + title(k)} onclick={() => toggle(url(s.id, i, true))}>
          {picks.includes(url(s.id, i, true)) ? "★" : "☆"}
        </button>
      </div>
    {/each}
  </dialog>
  {#if auto}<button class="ki-stop" onclick={() => (auto = false)}>Stop autoplay</button>{/if}
</main>
