<script lang="ts">
  import { onMount, tick, type Snippet } from "svelte";
  import Lenis from "lenis";
  import "lenis/dist/lenis.css";
  import "@fontsource/manrope/latin-500.css";
  import "@fontsource/space-mono/latin-400.css";
  import "@fontsource/instrument-serif/latin-400-italic.css";
  import "@fontsource/instrument-serif/latin-400.css";
  import "@fontsource/barlow-condensed/latin-900.css";
  import { sites, pad } from "./catalogue";
  import "./folio.css";
  let { id, children }: { id: number; children: Snippet } = $props();
  const site = $derived(sites[id - 3]);
  let root: HTMLElement,
    dialog: HTMLDialogElement,
    items = $state<string[]>([]),
    solo = $state(0),
    current = $state(1),
    calm = $state(false);
  let lenis: Lenis | undefined;
  function go(e: MouseEvent, n: number) {
    if (solo || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    dialog.close();
    const el = document.getElementById("s" + n)!;
    history.pushState(history.state, "", "#s" + n);
    el.focus({ preventScroll: true });
    if (lenis) {
      lenis.start();
      lenis.scrollTo(el, { duration: 1.18, force: true });
    } else el.scrollIntoView();
  }
  onMount(() => {
    const list = Array.from(root.querySelectorAll("section"));
    const one = Number(new URLSearchParams(location.search).get("solo"));
    if (Number.isInteger(one) && one > 0 && one <= list.length) solo = one;
    items = list.map((el, i) => {
      el.hidden = !!solo && solo !== i + 1;
      return el.getAttribute("aria-label")!;
    });
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let positions: number[] = [],
      heights: number[] = [],
      animation = 0;
    const bound = (n: number) => Math.min(1, Math.max(0, n));
    function frame() {
      const y = scrollY,
        h = innerHeight;
      let n = 1;
      list.forEach((el, i) => {
        if (el.hidden) return;
        const d = y - positions[i],
          size = heights[i];
        if (d >= -h * 0.37) n = i + 1;
        if (d < -1.2 * h || d > size + 0.25 * h) return;
        const t = calm || solo ? 1 : bound(d / Math.max(1, size - h));
        el.style.setProperty("--p", String(calm || solo ? 0.5 : bound((d + h) / (size + h))));
        el.style.setProperty("--in", String(calm || solo ? 1 : bound((d + h) / (0.83 * h))));
        el.style.setProperty("--t", String(t));
      });
      current = solo || (y + h >= document.documentElement.scrollHeight - 2 ? list.length : n);
    }
    function recalc() {
      positions = list.map((el) => el.getBoundingClientRect().top + scrollY);
      heights = list.map((el) => el.offsetHeight);
      frame();
    }
    function motion() {
      calm = mq.matches;
      lenis?.destroy();
      lenis = undefined;
      if (!calm && !solo) lenis = new Lenis({ lerp: 0.085, autoRaf: true });
      animation = requestAnimationFrame(recalc);
    }
    const observer = new ResizeObserver(recalc);
    observer.observe(root);
    motion();
    mq.addEventListener("change", motion);
    window.addEventListener("scroll", frame, { passive: true });
    window.addEventListener("resize", recalc);
    void tick().then(() => {
      recalc();
      if (!solo && /^#s\d+$/.test(location.hash))
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
      lenis?.destroy();
      window.removeEventListener("scroll", frame);
      window.removeEventListener("resize", recalc);
      mq.removeEventListener("change", motion);
    };
  });
</script>

<svelte:head>
  <title>{site[1]} · {site[3]}</title>
  <meta name="description" content={site[2]} />
</svelte:head>
<div
  class={["folio", site[0], { calm, solo: !!solo }]}
  style:--paper={site[4]}
  style:--ink={site[5]}
  bind:this={root}
  data-sveltekit-reload
>
  <button
    class="folio-index"
    aria-haspopup="dialog"
    onclick={() => {
      lenis?.stop();
      dialog.showModal();
    }}
  >
    {pad(current)} / Index <span>☰</span>
  </button>
  <dialog bind:this={dialog} data-lenis-prevent onclose={() => lenis?.start()}>
    <div>
      <a href="/proofs/">← Review desk</a><button onclick={() => dialog.close()}>Close ×</button>
    </div>
    <h2>{site[1]}</h2>
    <div class="links">
      {#each items as title, i}
        <div class={{ selected: current === i + 1 }}>
          <small>{pad(i + 1)}</small><a
            href={"/proofs/" + site[0] + "/#s" + (i + 1)}
            onclick={(e) => go(e, i + 1)}
          >
            {title}
          </a><a aria-label={"Isolate " + title} href={"/proofs/" + site[0] + "/?solo=" + (i + 1)}>
            ↗
          </a>
        </div>
      {/each}
    </div>
    <p>Choose a title to enter the story. ↗ opens the section alone.</p>
  </dialog>
  <main>{@render children()}</main>
  <footer>
    <a href={"/proofs/" + site[0] + "/#s" + (solo || 1)} onclick={(e) => go(e, 1)}>
      {solo ? "Full experience" : "Return to start"} ↑
    </a><a href="/proofs/">Review desk ↗</a>
  </footer>
</div>
