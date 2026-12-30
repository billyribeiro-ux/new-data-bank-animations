<script lang="ts">
  import { onMount, tick } from "svelte";
  import {
    type Site,
    fields,
    featured,
    topics,
    works,
    colors as palettes,
    worlds,
    formats as modes,
    pack,
    edition,
    roles,
    url,
    program,
    decode,
    pad,
    title,
    total,
  } from "./catalog";
  import { download, csv, load as retrieve, persist, readBundle, saved, portable } from "./io";
  import Player from "./Player.svelte";
  import Frame from "./Frame.svelte";
  import "./kino.css";
  let {
    replace = (path: string) => history.replaceState(history.state, "", path),
  }: { replace?: (path: string) => void } = $props();
  let pathNow = $state(""),
    picks = $state<string[]>([]),
    selected = $state<Site>(),
    status = $state(""),
    sheet = $state<HTMLDialogElement>()!,
    library = $state<HTMLElement>()!;
  let held = $state(false);
  let spot = $state(0),
    query = $state(""),
    field = $state(""),
    lead = $state(-1),
    role = $state(-1),
    palette = $state(-1),
    mode = $state(-1),
    page = $state(0);
  let embedded = false,
    timer: ReturnType<typeof setTimeout>,
    galleryPos = 0;
  const records: Record<string, string> = {};
  const tour = $derived(pathNow.startsWith("#tour/")),
    mix = $derived(/^#(?:reel|tour)\/[0-9]+$/.test(pathNow) ? Number(pathNow.slice(6)) : -1);
  const queue = $derived(tour ? featured.map((s) => url(s.id, 1, true)) : picks);
  const route = $derived(decode(mix < 0 ? pathNow : queue[mix] || ""));
  const s = $derived(featured[spot]);
  const q = $derived(query.trim().toLowerCase()),
    numeric = $derived(/^\d+$/.test(q));
  const subjects = $derived(
    topics
      .map((x, i) => ({ i, x }))
      .filter(
        ({ x }) =>
          (!field || field === x.field) &&
          [x.name, x.subject, x.field].join(" ").toLowerCase().includes(q),
      )
      .map((v) => v.i),
  );
  const stride = $derived(lead < 0 ? works.length : 1),
    colors = $derived(palette < 0 ? 11 : 1),
    styles = $derived(mode < 0 ? 6 : 1);
  const matches = $derived(
    numeric ? Number(Number(q) < total) : subjects.length * stride * colors * styles * 1000,
  );
  const count = 15,
    fmt = (n: number) => n.toLocaleString("en-US");
  const cards = $derived.by(() =>
    Array.from({ length: Math.max(0, Math.min(count, matches - page * count)) }, (_, i) => {
      if (numeric) return edition(Number(q));
      const pos = page * count + i,
        k = lead < 0 ? (pos * 11) % stride : lead,
        base = featured[k],
        j = Math.floor(pos / stride);
      const t = subjects[(j + base.topic) % subjects.length],
        v = Math.floor(j / subjects.length);
      const c = palette < 0 ? (base.color + v) % 11 : palette;
      const z = Math.floor(v / colors);
      const m = mode < 0 ? (base.format + z) % 6 : mode;
      const f = Math.floor(z / styles);
      return edition(
        pack(
          k,
          t,
          c,
          (base.camera + f) % 10,
          (base.air + Math.floor(f / 10)) % 10,
          (base.cut + Math.floor(f / 100)) % 10,
          m,
        ),
      );
    }),
  );
  function reset() {
    page = 0;
    field = query = "";
    lead = palette = role = mode = -1;
  }
  function changePage(i: number) {
    page += i;
    library.scrollIntoView();
  }
  function open(value?: Site) {
    selected = value;
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  function toggle(path: string) {
    picks = picks.includes(path) ? picks.filter((q) => q !== path) : [...picks, path];
    if (!embedded) persist("picks", JSON.stringify(picks));
  }
  function shift(index: number) {
    const a = [...picks];
    [a[index - 1], a[index]] = [a[index], a[index - 1]];
    picks = a;
    if (!embedded) persist("picks", JSON.stringify(picks));
  }
  function load(slug: string) {
    return records[slug] ?? (embedded ? null : retrieve(slug));
  }
  function record(slug: string, data: string) {
    records[slug] = data;
    if (!embedded) persist(slug, data);
  }
  async function write(name: string, path: string, reel: boolean) {
    const all = reel ? picks : [path],
      state: Record<string, string> = {};
    for (const item of all) {
      const id = decode(item)?.id;
      const slug = id === undefined ? "" : String(id);
      if (slug) {
        const value = load(slug);
        if (value) state[slug] = value;
      }
    }
    try {
      await portable(name, { route: path, reel: reel ? picks : [], states: state });
      status = "HTML ready";
    } catch {
      status = "Could not load the offline player.";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (status = ""), 3500);
  }
  onMount(() => {
    const bundle = readBundle();
    embedded = !!bundle;
    if (bundle) {
      Object.assign(records, bundle.states);
      picks = saved(JSON.stringify(bundle.reel));
      if (!location.hash) replace(bundle.route);
    } else picks = saved(retrieve("picks"));
    function sync() {
      if (!route) galleryPos = scrollY;
      sheet?.close();
      pathNow = location.hash;
      if (!route) tick().then(() => window.scrollTo(0, galleryPos));
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      clearTimeout(timer);
    };
  });
</script>

<svelte:head>
  <title>{route ? edition(route.id).name + " · Kino" : "Kino — An illustrated film archive"}</title>
</svelte:head>
<div class="kino" data-sveltekit-reload>
  {#if route}
    {#key pathNow}
      <Player
        s={edition(route.id)}
        initial={route.i}
        solo={route.solo}
        {mix}
        {tour}
        {picks}
        {toggle}
        {replace}
        {write}
        {load}
        {record}
      />
    {/key}
  {:else}
    <main class="ki-home" id="/">
      <section class="ki-hero" id={url(s.id).slice(1)}>
        {#key spot}
          <div class="ki-art"><Frame {s} k={spot} look={1} still={held} /></div>
          <div class="ki-copy">
            <small><i></i> NOW SHOWING　 /　 {worlds[works[spot].world].name}</small>
            <h1 style:--letters={works[spot].name.length}>{works[spot].name}</h1>
            <a class="ki-button" href={url(s.id)}>▶　 Play edition <span>180 chapters</span></a>
          </div>
        {/key}
        <header class="ki-row">
          <a class="ki-logo" href="#/"><i></i>Kino<sup>®</sup></a>
          <small class="ki-wide">An illustrated<br />film archive</small>
          <button class="ki-wide" onclick={() => library.scrollIntoView({ behavior: "smooth" })}>
            Index ↓
          </button>
          <button onclick={() => (location.hash = "#tour/" + spot)}>Tour 150 ↗</button>
          <button class="ki-save" onclick={() => open()}>Saved　{picks.length}</button>
        </header>
        <div class="ki-rail">
          <button
            aria-label="Previous film"
            class="ki-arrow"
            onclick={() => (spot = (spot + 149) % 150)}
          >
            ←
          </button>
          <small>{pad(spot + 1)}　/　150</small><button
            aria-label="Next film"
            class="ki-arrow"
            onclick={() => (spot = (spot + 1) % 150)}
          >
            →
          </button>
          <div class="ki-meter"><i style:width={((spot + 1) / 150) * 100 + "%"}></i></div>
          <button onclick={() => (held = !held)}>{held ? "Resume" : "Pause"}</button>
        </div>
      </section>
      {#if pathNow && pathNow !== "#/"}
        <p role="alert">Unknown edition or chapter. Choose a work below.</p>
      {/if}
      <section class="ki-index" bind:this={library}>
        <div class="ki-head">
          <h2>Edition <em>index</em></h2>
          <p>150 films · 500 subjects<br />4,950,000,000 editions</p>
        </div>
        <div class="ki-filters" oninput={() => (page = 0)}>
          <input
            type="search"
            bind:value={query}
            aria-label="Subject or ID"
            placeholder="Subject or edition ID"
          />
          <select bind:value={lead} aria-label="Lead film" disabled={numeric}>
            <option value={-1}>All lead films</option>
            {#each works as w, i}<option value={i}>{w.name}</option>{/each}
          </select>
          <select bind:value={field} aria-label="Field" disabled={numeric}>
            <option value="">All fields</option>
            {#each fields as f}<option>{f}</option>{/each}
          </select>
          <select bind:value={palette} aria-label="Colour" disabled={numeric}>
            <option value={-1}>All colours</option>
            {#each palettes as pal, i}<option value={i}>{pal.name}</option>{/each}
          </select>
          <select bind:value={mode} aria-label="Kinot" disabled={numeric}>
            <option value={-1}>All formats</option>
            {#each modes as m, i}<option value={i}>{m}</option>{/each}
          </select>
          <select bind:value={role} aria-label="Chapter">
            <option value={-1}>Full sites</option>
            <option value={0}>Lead film</option>
            {#each roles as name, i}<option value={i + 150}>{name}</option>{/each}
            {#each worlds as w, i}<option value={i + 165}>{w.name} · Act</option>{/each}
            {#each works as w, i}<option value={i + 180}>{w.name} · Film</option>{/each}
          </select>
          <button onclick={reset}>Reset ↺</button>
        </div>
        {#snippet pages()}
          <div class="ki-pages">
            <small aria-live="polite">{fmt(matches)} {role < 0 ? "editions" : "chapters"}</small>
            <button disabled={!page} onclick={() => changePage(-1)}>← Prev</button><small>
              {fmt(page + 1)} / {fmt(Math.max(1, Math.ceil(matches / count)))}
            </small><button disabled={(page + 1) * count >= matches} onclick={() => changePage(1)}>
              Next →
            </button>
          </div>
        {/snippet}
        {@render pages()}
        <div class="ki-grid">
          {#each cards as item (item.id)}
            {const index = $derived(
              role <= 0
                ? role === 0
                  ? 1
                  : 0
                : program(item.id).indexOf(role >= 180 ? role - 180 : role),
            )}
            {const path = $derived(url(item.id, index, role >= 0))}
            <article id={path === url(s.id) ? undefined : path.slice(1)}>
              <a
                class="ki-thumbnail"
                href={path}
                aria-label={item.name}
                style:background={palettes[item.color].sky}
                style:color={palettes[item.color].ink}
              >
                <Frame s={item} k={role >= 180 ? role - 180 : item.work} thumb /><small>
                  № {item.id}
                </small>
              </a>
              <div>
                <a href={path}>{works[item.work].name}</a><button onclick={() => open(item)}>
                  180 chapters ＋
                </button>
              </div>
              <small>
                {item.client.name} /
                {role < 0 ? modes[item.format] : title(program(item.id)[index])}
              </small>
            </article>
          {/each}
        </div>
        {#if !matches}
          <p>No matches. Enter an ID from 0 to 4949999999 or clear your filters.</p>
        {/if}
        {@render pages()}
      </section>
      <dialog bind:this={sheet} class="ki-dialog">
        <div class="ki-row">
          <strong>{selected ? works[selected.work].name : "Saved chapters"}</strong><button
            onclick={() => sheet.close()}
          >
            Close ✕
          </button>
        </div>
        {#if selected}
          {const site = $derived(selected)}
          <div class="ki-options">
            <a href={url(site.id)}>Full site ↗</a><button onclick={() => csv(site)}>
              Chapter CSV ↓
            </button>
          </div>
          {#each program(site.id) as k, i}
            {const path = $derived(url(site.id, i, true))}
            <div class="ki-line">
              <a href={path}><small>{pad(i + 1)}</small>{title(k)} ↗</a><button
                aria-label={"Save " + title(k)}
                onclick={() => toggle(path)}
              >
                {picks.includes(path) ? "★" : "☆"}
              </button>
            </div>
          {/each}
        {:else if picks.length}
          <div class="ki-options">
            <button onclick={() => (location.hash = "#reel/0")}>Play reel ↗</button><button
              onclick={() => write("kino-reel", "#reel/0", true)}
            >
              Offline reel ↓
            </button>
            <button
              onclick={() =>
                download(
                  "kino.json",
                  JSON.stringify(
                    picks.map((v) => new URL(v, location.href).href),
                    null,
                    2,
                  ),
                  "application/json",
                )
              }
            >
              Links ↓
            </button>
          </div>
          {#each picks as path, i}
            {const picked = $derived(decode(path)!)}
            <div class="ki-line">
              <a href={path}>
                {works[edition(picked.id).work].name} /
                {title(program(picked.id)[picked.i])}
              </a>
              <button aria-label="Move earlier" disabled={!i} onclick={() => shift(i)}>
                ↑
              </button><button aria-label="Remove" onclick={() => toggle(path)}>×</button>
            </div>
          {/each}
        {:else}
          <p>Choose ☆ in any chapter list to save a scene and build a reel.</p>
        {/if}
      </dialog>
    </main>
  {/if}
  {#if status}<div class="ki-toast" role="status">{status}</div>{/if}
</div>
