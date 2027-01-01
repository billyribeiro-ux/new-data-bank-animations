<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { sites, groups } from "#lib/lens/editorial/index.ts";
  import { pad, url, count } from "#lib/lens/score";
  import Brand from "#lib/lens/Brand.svelte";
  import "#lib/lens/style.css";
  import "#lib/lens/gallery.css";
  const order = sites.toSorted((a, b) => rank(a.id) - rank(b.id));
  function rank(id: number) {
    return (id % 25) * 20 + ((Math.floor(id / 25) * 7) % 20);
  }
  let q = $state(""),
    group = $state(0),
    solo = $state(0),
    page = $state(1),
    fav = $state(false),
    saved = $state<number[]>([]),
    ready = $state(false),
    feature = $state(0),
    picks = $state(false);
  const list = $derived(
      order.filter(
        (s, i) =>
          (!group || s.group === group - 1) &&
          (!fav || saved.includes(s.id)) &&
          (!picks || i < 50) &&
          [s.slug, s.name, s.intro, groups[s.group]]
            .join(" ")
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      ),
    ),
    pages = $derived(Math.max(1, Math.ceil(list.length / 20))),
    shown = $derived(list.slice((page - 1) * 20, page * 20)),
    s = $derived(list[feature % Math.max(1, list.length)] ?? order[0]);
  function reset() {
    group = solo = 0;
    page = 1;
    picks = fav = false;
    q = "";
    feature = 0;
  }
  function target(slug: string) {
    return url({ slug }, Math.max(0, solo - 1), solo > 0);
  }
  function star(id: number) {
    saved = saved.includes(id) ? saved.filter((v) => v !== id) : [...saved, id];
    if (fav) page = 1;
    try {
      localStorage.setItem("lens-saved", JSON.stringify(saved));
    } catch {
      /**/
    }
  }
  function turn(v: number) {
    page = Math.max(1, Math.min(pages, v));
    document.querySelector(".ln-find")?.scrollIntoView();
  }
  onMount(() => {
    const params = new URL(location.href).searchParams;
    function val(k: string, max: number) {
      const i = Number(params.get(k));
      return Number.isInteger(i) && i >= 1 && i <= max ? i : 0;
    }
    group = val("group", 20);
    solo = val("solo", count);
    q = params.get("q") || "";
    picks = params.has("picks");
    try {
      const data = JSON.parse(localStorage.getItem("lens-saved") || "[]");
      if (Array.isArray(data)) saved = data.filter((v) => Number.isInteger(v) && v >= 0 && v < 500);
    } catch {
      /**/
    }
    fav = params.has("saved");
    page = val("page", pages) || 1;
    ready = true;
  });
  $effect(() => {
    if (!ready) return;
    const u = new URL(location.href);
    u.search = "";
    for (const [k, v] of Object.entries({
      group,
      q,
      solo,
      page: page > 1 ? page : 0,
      picks: +picks,
      saved: +fav,
    })) {
      if (v) u.searchParams.set(k, String(v));
    }
    if (location.href !== u.href) void goto(u, { shallow: true, replace: true });
  });
</script>

<svelte:head>
  <title>Lens — Motion pictures</title>
  <meta
    name="description"
    content="An interactive collection of 500 short stories in motion. Browse the films or open any chapter on its own."
  />
</svelte:head>
<div class="lens ln-gallery" data-ready={ready}>
  <header>
    <Brand /><a href="/lens/studio/" data-sveltekit-reload>Studies</a><a
      href="/lens/lab/"
      data-sveltekit-reload
    >
      Lab
    </a>
    <button
      aria-pressed={fav}
      class="ln-text"
      onclick={() => {
        fav = !fav;
        page = 1;
      }}
    >
      Saved {saved.length}
    </button>
    <button
      aria-label="Shuffle"
      class="ln-round"
      onclick={() => location.assign(target(list[Math.floor(Math.random() * list.length)].slug))}
      disabled={!list.length}
    >
      ⤨
    </button>
  </header>
  <main>
    <section class="ln-feature" style:--spot={s.colors[2]} style:--matte={s.colors[0]}>
      {#key s.slug}
        <img alt="" src={"/lens/" + s.slug + ".webp"} fetchpriority="high" />
        <div class="ln-focus">
          <span class="ln-mark"><i></i>{groups[s.group]}</span>
          <h1 class={{ long: s.name.length > 15 }}>{s.name}</h1>
          <p>{s.intro}</p>
          <a href={target(s.slug)} data-sveltekit-reload>
            {solo ? "Watch chapter " + pad(solo) : "Enter story"} <span>↗</span>
          </a>
        </div>
      {/key}
      <div class="ln-cycle">
        <small>{pad(s.id + 1, 3)}　/　500</small>
        <button
          class="ln-round"
          aria-label="Previous feature"
          disabled={list.length < 2}
          onclick={() => (feature = (feature + list.length - 1) % list.length)}
        >
          ←
        </button>
        <button
          class="ln-round"
          aria-label="Next feature"
          disabled={list.length < 2}
          onclick={() => (feature = (feature + 1) % list.length)}
        >
          →
        </button>
      </div>
    </section>
    <aside class="ln-premieres" aria-label="Independent features">
      <a href="/lens/breakwater/" data-sveltekit-reload>
        <img alt="" width="1280" height="800" src="/lens/features/breakwater.jpg" />
        <small>01　/　Animated woodcut</small>Breakwater <span>↗</span>
      </a>
      <a href="/lens/atlas/" data-sveltekit-reload>
        <img alt="" width="1280" height="800" src="/lens/features/atlas.jpg" />
        <small>02　/　Mechanical astronomy</small>Atlas of the Sun <span>↗</span>
      </a>
      <a href="/lens/axis/" data-sveltekit-reload>
        <img alt="" width="1280" height="800" src="/lens/features/axis.jpg" />
        <small>03　/　Variable typography</small>Axis <span>↗</span>
      </a>
    </aside>
    <div class="ln-find">
      <div class="ln-head">
        <h2>Film library<span>{list.length}</span></h2>
        <button
          aria-pressed={picks}
          onclick={() => {
            picks = !picks;
            page = 1;
          }}
        >
          First 50
        </button><button onclick={reset}>Reset ↺</button>
      </div>
      <div class="ln-controls">
        <label>
          <svg
            viewBox="0 0 24 24"
            width="22"
            stroke="currentColor"
            stroke-width="1.6"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M15 15L22 22" />
          </svg>
          <input
            type="search"
            aria-label="Search"
            bind:value={q}
            oninput={() => (page = 1)}
            placeholder="Search titles and subjects"
          />
        </label>
        <select bind:value={group} aria-label="Discipline" onchange={() => (page = 1)}>
          <option value={0}>All disciplines</option>
          {#each groups as g, i}<option value={i + 1}>{g}</option>{/each}
        </select>
        <select aria-label="Mode" bind:value={solo}>
          <option value={0}>Full stories</option>
          {#each Array(24) as _, i}<option value={i + 1}>Solo chapter {pad(i + 1)}</option>{/each}
        </select>
      </div>
    </div>
    <section class="ln-library">
      {#each shown as item, i (item.slug)}
        <article data-project={item.slug}>
          <a data-sveltekit-reload href={target(item.slug)}>
            <div>
              <img
                src={"/lens/" + item.slug + ".webp"}
                loading={i < 8 ? "eager" : "lazy"}
                alt=""
              /><small>{pad(item.id + 1, 3)}</small><b>↗</b>
            </div>
            <h2>{item.name}</h2>
            <small>{groups[item.group]}</small>
          </a>
          <button
            aria-pressed={saved.includes(item.id)}
            aria-label={"Save " + item.name}
            onclick={() => star(item.id)}
          >
            <svg
              width="20"
              viewBox="0 0 24 24"
              fill={saved.includes(item.id) ? "currentColor" : "none"}
              stroke="currentColor"
              stroke-width="1.6"
              aria-hidden="true"
            >
              <path d="M5 3H19V21L12 16L5 21Z" />
            </svg>
          </button>
        </article>
      {:else}
        <p>No films match. <button onclick={reset}>Browse all ↗</button></p>
      {/each}
    </section>
    <footer>
      <small>{(list.length * count).toLocaleString("en-US")} chapters</small>
      <button
        class="ln-round"
        aria-label="Previous page"
        disabled={page <= 1}
        onclick={() => turn(page - 1)}
      >
        ←
      </button><small>{page} / {pages}</small>
      <button
        class="ln-round"
        aria-label="Next page"
        disabled={page >= pages}
        onclick={() => turn(page + 1)}
      >
        →
      </button>
    </footer>
  </main>
</div>
