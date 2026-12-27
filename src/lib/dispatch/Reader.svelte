<script lang="ts">
  import { onMount } from "svelte";
  import { address, pad, type Site } from "./catalog";
  import { gate, smooth, clamp } from "../relay/score";
  import { fresh, localKey, loadPlan } from "./plan";
  import Scene from "./Scene.svelte";
  import "./reader.css";
  let { site, solo }: { site: Site; solo: number } = $props();
  let plan = $state(fresh()),
    ready = $state(false),
    quiet = $state(false),
    paused = $state(false),
    memory = $state(false);
  let stage: HTMLElement, dialog: HTMLDialogElement;
  let current = $state(0),
    prior = $state(-1),
    p = $state(1),
    width = $state(1),
    height = $state(1),
    animation = 0,
    prevTime = 0;
  const at = $derived(solo >= 0 ? solo : current),
    label = $derived(site.chapters[at].label);
  const order = $derived(prior < 0 ? [at] : [prior, at]);
  const cut = $derived(smooth(p));
  let startX = 0,
    startY = 0;
  function place(i: number, active: boolean) {
    const u = active ? 1 - cut : -cut,
      sign = prior > at ? -1 : 1,
      d = u * sign;
    const transform = [
      "translateY(" + 19 * d + "%) scale(" + (1 + Math.abs(u) * 0.12) + ")",
      "perspective(1400px) rotateY(" + d * 32 + "deg) translateX(" + d * 15 + "%)",
      "scale(" + (1 + Math.abs(u) * 0.47) + ")",
      "translateX(" + d * 32 + "%) skewX(" + d * -9 + "deg)",
      "translate(" + d * 10 + "%," + d * 10 + "%) rotate(" + d * 7 + "deg)",
      "perspective(1600px) rotateX(" + d * 36 + "deg) translateY(" + d * 27 + "%)",
    ][site.m];
    return (
      "transform:" +
      transform +
      ";--phase:" +
      d +
      ";clip-path:" +
      (active ? gate(1 + ((site.cut + i) % 10), cut, width, height) : "none") +
      ";opacity:" +
      (active ? 1 : 1 - cut * 0.58)
    );
  }
  function finish() {
    cancelAnimationFrame(animation);
    prior = -1;
    p = 1;
  }
  function go(i: number) {
    if (i < 0 || i >= site.chapters.length) return;
    dialog?.close();
    if (solo >= 0) {
      location.assign(address(site, i));
      return;
    }
    if (i === current) return;
    finish();
    if (!quiet && !paused) {
      prior = current;
      p = 0;
    }
    current = i;
    const link = new URL(location.href);
    link.hash = "chapter-" + pad(i + 1);
    history.replaceState(history.state, "", link);
    if (prior < 0) return;
    let start = 0;
    function step(t: number) {
      if (!start) start = t;
      p = clamp((t - start) / (2150 + site.m * 110));
      if (p < 1) animation = requestAnimationFrame(step);
      else finish();
    }
    animation = requestAnimationFrame(step);
  }
  function advance(n: number) {
    if (prior < 0 && solo < 0) go(current + n);
  }
  function star() {
    const f = plan.favorites;
    plan.favorites = f.includes(at) ? f.filter((i) => i !== at) : [...f, at];
  }
  $effect(() => {
    const text = JSON.stringify(plan);
    if (ready)
      try {
        localStorage.setItem(localKey(site), text);
      } catch {
        memory = true;
      }
  });
  onMount(() => {
    plan = loadPlan(site);
    const q = matchMedia("(prefers-reduced-motion:reduce)");
    function motion() {
      quiet = q.matches;
      if (quiet) finish();
    }
    motion();
    q.addEventListener("change", motion);
    function anchor() {
      const m = /^#chapter-(\d{2})$/.exec(location.hash);
      if (m && site.chapters[Number(m[1]) - 1]) {
        finish();
        current = Number(m[1]) - 1;
      }
    }
    anchor();
    ready = true;
    const observer = new ResizeObserver(() => {
      width = stage.clientWidth;
      height = stage.clientHeight;
    });
    observer.observe(stage);
    function keys(e: KeyboardEvent) {
      if (
        dialog.open ||
        solo >= 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        (e.target instanceof Element && e.target.closest("input,select,textarea,summary"))
      )
        return;
      const a = ["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)
        ? 1
        : ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)
          ? -1
          : 0;
      if (a) {
        e.preventDefault();
        advance(a);
      }
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        go(e.key === "Home" ? 0 : site.chapters.length - 1);
      }
    }
    function innerScroll(d: number) {
      const el = stage.querySelector<HTMLElement>(".sheet:last-child");
      return (
        !!el && (d > 0 ? el.scrollHeight > el.scrollTop + el.clientHeight + 2 : el.scrollTop > 1)
      );
    }
    let delta = 0;
    function wheel(e: WheelEvent) {
      if (
        e.ctrlKey ||
        solo >= 0 ||
        dialog.open ||
        innerScroll(e.deltaY) ||
        (e.target instanceof Element && e.target.closest("textarea,select"))
      )
        return;
      e.preventDefault();
      if (prior >= 0) return;
      if (e.timeStamp - prevTime > 250) delta = 0;
      prevTime = e.timeStamp;
      delta += e.deltaY * (e.deltaMode ? 24 : 1);
      if (Math.abs(delta) > 48) {
        advance(Math.sign(delta));
        delta = 0;
      }
    }
    let blocked = false;
    function start(e: TouchEvent) {
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      blocked =
        e.target instanceof Element && !!e.target.closest("input,textarea,select,button,a,summary");
    }
    function end(e: TouchEvent) {
      if (blocked) return;
      const t = e.changedTouches[0],
        dx = startX - t.clientX,
        dy = startY - t.clientY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) advance(Math.sign(dx));
      else if (Math.abs(dy) > 54 && !innerScroll(dy)) advance(Math.sign(dy));
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("hashchange", anchor);
    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("touchstart", start, { passive: true });
    stage.addEventListener("touchend", end);
    return () => {
      finish();
      observer.disconnect();
      q.removeEventListener("change", motion);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("hashchange", anchor);
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("touchstart", start);
      stage.removeEventListener("touchend", end);
    };
  });
</script>

<div
  class={"dispatch book m" + site.m}
  style:--ink={site.ink}
  style:--paper={site.color}
  data-layout={site.j}
  data-ready={ready}
  data-site={site.slug}
  data-part={at + 1}
  data-solo={solo >= 0}
  data-still={quiet || paused}
  data-moving={prior >= 0}
>
  <header>
    <a class="logo" href={address(site)}><i></i>{site.name}</a>
    <span class="topic">{site.field.field} / {site.topic.subject}</span>
    <button
      onclick={() => {
        finish();
        dialog.showModal();
      }}
    >
      Index ＋
    </button>
    <button
      class="star"
      aria-label="Save chapter"
      aria-pressed={plan.favorites.includes(at)}
      onclick={star}
    >
      {plan.favorites.includes(at) ? "★" : "☆"}
    </button>
    <a class="action top" href="/dispatch/">All sites ↗</a>
  </header>
  <div class="reader-stage" bind:this={stage}>
    {#each order as i (i)}
      <div
        class="sheet"
        data-kind={site.chapters[i].type}
        inert={at !== i}
        style={place(i, at === i)}
      >
        <Scene {site} {i} {go} bind:plan />
      </div>
    {/each}
  </div>
  <nav>
    <button
      disabled={quiet}
      aria-label="Toggle motion"
      onclick={() => {
        paused = !paused;
        finish();
      }}
    >
      {paused || quiet ? "▶" : "Ⅱ"}
    </button>
    <span class="count" aria-live="polite">{pad(at + 1)} / 24 <b>{label}</b></span>
    <div class="ticks">
      {#each site.chapters as item, i}
        <button
          title={item.label}
          id={"chapter-" + pad(i + 1)}
          aria-label={"Chapter " + (i + 1)}
          aria-pressed={i === at}
          onclick={() => go(i)}
        ></button>
      {/each}
    </div>
    {#if solo >= 0}
      <a class="jump" data-sveltekit-reload href={address(site) + "#chapter-" + pad(at + 1)}>
        Full site ↗
      </a>
    {:else}
      <a class="jump" href={address(site, at)}>Solo ↗</a>
    {/if}
    <button aria-label="Previous" disabled={at === 0} onclick={() => go(at - 1)}>←</button>
    <button aria-label="Next" disabled={at === 23} onclick={() => go(at + 1)}>→</button>
  </nav>
  <dialog bind:this={dialog}>
    <div class="line">
      <strong>{site.name}</strong><button onclick={() => dialog.close()}>Close ×</button>
    </div>
    <p>
      {memory
        ? "Changes last until you leave this page."
        : "Your picks and progress stay in this browser."}
    </p>
    <div class="menu">
      {#each site.chapters as item, i}
        <div>
          <button aria-pressed={at === i} onclick={() => go(i)}>
            {pad(i + 1)} · {item.label}
          </button><a href={address(site, i)} aria-label={"Open " + item.label + " separately"}>
            ↗
          </a>
        </div>
      {/each}
    </div>
  </dialog>
</div>
