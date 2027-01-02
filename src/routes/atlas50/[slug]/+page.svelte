<script lang="ts">
  import DressCircle from "#lib/atlas50/theatre/DressCircle.svelte";
  import ReturnAddress from "#lib/atlas50/post/ReturnAddress.svelte";
  import Relay from "#lib/atlas50/Relay.svelte";
  import { onMount, tick } from "svelte";
  import { sites, pad } from "#lib/atlas50/book";
  import { run } from "#lib/atlas50/motion";
  import "lenis/dist/lenis.css";
  import "@fontsource/manrope/latin-500.css";
  import "@fontsource/space-mono/latin-400.css";
  import "@fontsource/instrument-serif/latin-400-italic.css";
  import "@fontsource/instrument-serif/latin-400.css";
  import "@fontsource/barlow-condensed/latin-900.css";
  import "#lib/atlas50/stage.css";
  let { data }: { data: { slug: string } } = $props();
  const s = $derived(sites.find((z) => z.slug === data.slug)!);
  const pages = $derived(
    s.acts.flatMap((a, k) => a.map((title, i) => ({ title, k, i, n: k * 4 + i + 1 }))),
  );
  let root = $state<HTMLElement>()!,
    dialog = $state<HTMLDialogElement>()!,
    solo = $state(0),
    current = $state(1);
  const designs = [
    "track",
    "ticket",
    "tunnel",
    "arch",
    "polar",
    "pantry",
    "night",
    "news",
    "sea",
    "isle",
    "studio",
    "ink",
    "orb",
    "track",
    "arch",
    "night",
    "ticket",
    "polar",
    "ink",
    "news",
    "studio",
    "sea",
    "pantry",
    "isle",
    "tunnel",
    "news",
    "orb",
    "track",
    "studio",
    "night",
    "polar",
    "tunnel",
    "ticket",
    "sea",
    "arch",
    "pantry",
    "track",
    "orb",
    "news",
    "isle",
    "tunnel",
    "polar",
    "ink",
    "arch",
    "studio",
    "night",
    "ticket",
    "sea",
    "pantry",
    "ink",
  ];
  const design = $derived(designs[s.id - 13]);
  onMount(() => {
    if ([13, 15, 16].includes(s.id)) return;
    let clean: (() => void) | undefined,
      alive = true;
    const m = Number(new URL(location.href).searchParams.get("solo"));
    if (Number.isInteger(m) && m >= 1 && m <= 20) solo = m;
    void tick().then(() => {
      if (alive) {
        clean = run(root, s, (n) => (current = n));
        root.dataset.ready = "yes";
      }
    });
    return () => {
      alive = false;
      clean?.();
    };
  });
</script>

<svelte:head>
  <title>{s.name} · 0{pad(s.id)}</title>
</svelte:head>
{#if s.id === 13}
  <Relay site={s} />
{:else if s.id === 15}
  <ReturnAddress />
{:else if s.id === 16}
  <DressCircle />
{:else}
  <div
    bind:this={root}
    data-sveltekit-reload
    class={"atlas " + design + " face" + (s.id % 4)}
    style:--bg={s.palette[0]}
    style:--ink={s.palette[1]}
    style:--hot={s.palette[2]}
  >
    <header>
      <a href="/atlas50/">↖ Atlas / 0{pad(s.id)}</a><b>{s.name}</b><button
        onclick={() => dialog.showModal()}
      >
        Index　{pad(current)} / 20
      </button>
    </header>
    <dialog bind:this={dialog} data-lenis-prevent>
      <button onclick={() => dialog.close()}>Close ×</button>
      {#each pages as page}
        <div>
          <a href={"./#s" + page.n} onclick={() => dialog.close()}>{pad(page.n)}　{page.title}</a><a
            href={"?solo=" + page.n}
          >
            Solo ↗
          </a>
        </div>
      {/each}
    </dialog>
    <main>
      {#each pages as page}
        {const { n, k, i, title } = $derived(page)}
        {#if !solo || solo === n}
          <section
            id={"s" + n}
            class={"beat b" + i + " act" + k + " route" + ((s.id * 3 + k * 2 + i) % 7)}
            aria-label={title}
          >
            <div class="stage">
              <div class="art"><canvas width="0" height="0" aria-label={s.action}></canvas></div>
              <div class="copy">
                <small>{pad(k + 1)}　/　{s.acts[k][0]}</small>
                {#if n === 1}
                  <h1 style:--len={Math.max(...s.name.split(" ").map((w) => w.length))}>
                    {#each s.name.split(" ") as word}<span>{word}</span>{/each}
                  </h1>
                {:else}
                  <h2>{title}</h2>
                {/if}
                {#if i === 3}
                  <label>
                    {s.action}<input aria-label={s.action} type="range" min="0" max="100" />
                  </label>
                {:else if n === 1}
                  <p>{s.action}　↔</p>
                {/if}
              </div>
            </div>
          </section>
        {/if}
      {/each}
    </main>
    <footer>
      <a href={solo ? "./#s" + solo : "./#s1"}>{solo ? "Open in story" : "Replay"} ↑</a><a
        href="/atlas50/"
      >
        Review desk
      </a><a href={"/atlas50/" + sites[(s.id - 12) % 50].slug + "/"}>Next site ↗</a>
    </footer>
  </div>
{/if}
