<script lang="ts">
  import { onMount, tick } from "svelte";
  import { type Site, type Role, fresh, restore, score, link, label, pad } from "./catalog";
  import { reveal } from "./motion";
  import Scene from "./Scene.svelte";
  let {
    s,
    initial,
    solo,
    picks,
    toggle,
    mix,
    hop,
    changeAddress,
  }: {
    s: Site;
    initial: number;
    solo: boolean;
    picks: string[];
    toggle: (url: string) => void;
    mix: number;
    hop: (offset: number) => void;
    changeAddress: (path: string) => void;
  } = $props();
  let current = $state(0),
    last = $state(-1),
    plan = $state(fresh(s)),
    ready = $state(false),
    reduced = $state(false),
    quiet = $state(false),
    slow = $state(false);
  let stage: HTMLElement, dialog: HTMLDialogElement;
  const order = $derived(score(s)),
    at = $derived(ready ? current : initial),
    key = $derived("vista:v1:" + s.slug),
    url = $derived(link(s, at, true));
  let tracks: Animation[] = [],
    token = 0;
  function finish() {
    token++;
    for (const a of tracks) a.cancel();
    tracks = [];
    last = -1;
  }
  async function move(i: number, direct = false) {
    if (i < 0 || i >= order.length) return;
    dialog?.close();
    if (mix >= 0 || solo) {
      location.hash = link(s, i);
      return;
    }
    if (i === current) return;
    if (last >= 0 && !direct) return;
    const prev = current;
    finish();
    const id = token;
    if (!quiet && !reduced) last = prev;
    current = i;
    changeAddress(link(s, i));
    if (last < 0) return;
    await tick();
    if (id !== token) return;
    const [a, b] = stage.querySelectorAll<HTMLElement>(".vtrack");
    tracks = reveal(a, b, (s.m + Math.min(prev, i) * 5 + s.d * 2) % 14, i > prev, slow ? 1.5 : 1);
    tracks[0].onfinish = () => {
      if (token === id) finish();
    };
  }
  function step(dir: number) {
    if (mix >= 0) hop(dir);
    else if (solo) {
      const j = current + dir;
      if (j >= 0 && j < s.length) location.hash = link(s, j, true);
    } else void move(current + dir);
  }
  function jump(role: Role) {
    void move(order.indexOf(role), true);
  }
  $effect(() => {
    const data = JSON.stringify(plan);
    if (ready)
      try {
        localStorage.setItem(key, data);
      } catch {
        /* private mode */
      }
  });
  onMount(() => {
    current = initial;
    plan = restore(s, localStorageSafe());
    ready = true;
    function localStorageSafe() {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function media() {
      reduced = mq.matches;
      if (reduced) finish();
    }
    media();
    mq.addEventListener("change", media);
    let y = 0,
      x = 0,
      scroll = 0,
      time = 0,
      locked = false,
      skip = false;
    function inside(target: EventTarget | null, dy: number) {
      const el =
        target instanceof HTMLElement
          ? target.closest<HTMLElement>(".vcopy,textarea,footer")
          : null;
      return (
        !!el && (dy < 0 ? el.scrollTop > 1 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)
      );
    }
    function parallax(e: PointerEvent) {
      if (quiet || reduced || e.pointerType !== "mouse" || last >= 0) return;
      stage.style.setProperty("--mx", String(e.clientX / window.innerWidth - 0.5));
      stage.style.setProperty("--my", String(e.clientY / window.innerHeight - 0.5));
    }
    function wheel(e: WheelEvent) {
      if (dialog.open || e.ctrlKey || inside(e.target, e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - time > 190) {
        scroll = 0;
        locked = false;
      }
      time = now;
      if (locked || last >= 0) return;
      scroll += e.deltaY * (e.deltaMode ? 18 : 1);
      if (Math.abs(scroll) > 32) {
        locked = true;
        step(Math.sign(scroll));
      }
    }
    function start(e: TouchEvent) {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
      skip =
        !!(e.target as HTMLElement).closest("input,textarea,button,a") || e.touches.length !== 1;
    }
    function end(e: TouchEvent) {
      const dx = x - e.changedTouches[0].clientX,
        dy = y - e.changedTouches[0].clientY;
      if (skip || dialog.open || inside(e.target, dy)) return;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 55)
        step(Math.sign(Math.abs(dx) > Math.abs(dy) ? dx : dy));
    }
    function keys(e: KeyboardEvent) {
      if (
        dialog.open ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.defaultPrevented ||
        (e.target as HTMLElement).closest("input,textarea,select")
      )
        return;
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) step(-1);
      else if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) step(1);
      else if (e.key === "Home") jump("cover");
      else if (e.key === "End") jump("footer");
      else if (e.key === "Escape") location.hash = "#/";
      else return;
      e.preventDefault();
    }
    stage.addEventListener("pointermove", parallax);
    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("touchstart", start);
    stage.addEventListener("touchend", end);
    window.addEventListener("keydown", keys);
    return () => {
      finish();
      stage.removeEventListener("pointermove", parallax);
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("touchstart", start);
      stage.removeEventListener("touchend", end);
      window.removeEventListener("keydown", keys);
      mq.removeEventListener("change", media);
    };
  });
</script>

<main
  class="vplayer"
  class:quiet={quiet || reduced}
  style:--paper={s.theme.paper}
  style:--ink={s.theme.ink}
  style:--accent={s.theme.accent}
>
  <header class="vbar">
    <a href="#/" class="vlogo" aria-label="Vista index">✳ <span>Vista</span></a><strong>
      {s.name}
    </strong>
    <button class="vmake" onclick={() => jump("param0")}>{s.studio.cta} ↗</button>
    <button onclick={() => dialog.showModal()}>Chapters ☰</button>
    <button
      class="vsave"
      aria-label="Save section"
      aria-pressed={picks.includes(url)}
      onclick={() => {
        if (mix >= 0) {
          location.hash = "#/";
        }
        toggle(url);
      }}
    >
      {picks.includes(url) ? "★" : "☆"}
    </button>
  </header>
  <div class="vstage" bind:this={stage} aria-busy={last >= 0}>
    {#each last >= 0 ? [last, at] : [at] as n (n)}
      <div class="vtrack" inert={n !== at}>
        <Scene {s} role={order[n]} i={n} bind:p={plan} go={jump} />
      </div>
    {/each}
  </div>
  <nav class="vbar">
    <button
      class="varrow"
      onclick={() => step(-1)}
      aria-label="Previous section"
      disabled={mix < 0 && !at}
    >
      ←
    </button>
    <small aria-live="polite">
      {mix >= 0
        ? "Reel " + pad(mix + 1) + " / " + pad(picks.length)
        : pad(at + 1) + " / " + pad(s.length)}
      <span>{label(s, order[at])}</span>
    </small>
    <div class="vprogress"><i style:width={((at + 1) / s.length) * 100 + "%"}></i></div>
    <a href={solo ? link(s, at) : url}>{solo ? "Full site" : "Solo"} ↗</a>
    <button
      class="varrow"
      onclick={() => step(1)}
      aria-label="Next section"
      disabled={mix < 0 && at === s.length - 1}
    >
      →
    </button>
  </nav>
  <dialog bind:this={dialog} class="vdialog">
    <div class="vbar">
      <strong>{s.name}</strong><button onclick={() => dialog.close()}>Close ✕</button>
    </div>
    <div class="voptions">
      <button
        aria-pressed={!quiet && !reduced}
        disabled={reduced}
        onclick={() => {
          quiet = !quiet;
          finish();
        }}
      >
        {reduced || quiet ? "Motion off" : "Motion on"}
      </button>
      <button aria-pressed={slow} disabled={reduced || quiet} onclick={() => (slow = !slow)}>
        Slow cuts
      </button>
      <button onclick={() => jump("param0")}>{s.studio.cta} ↗</button>
    </div>
    {#each order as k, j}
      <div class="vchapter">
        <button
          class="vrow"
          aria-current={j === at ? "step" : undefined}
          onclick={() => move(j, true)}
        >
          <small>{pad(j + 1)}</small> {label(s, k)}
        </button>
        <a href={link(s, j, true)} aria-label={"Solo " + label(s, k)}>↗</a>
      </div>
    {/each}
  </dialog>
</main>
