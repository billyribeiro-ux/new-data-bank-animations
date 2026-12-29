<script lang="ts">
  import { onMount, tick } from "svelte";
  import {
    type Edition,
    scores,
    project,
    prior,
    featured,
    combine,
    link,
    decode,
    fields,
    studios,
    titles,
    program,
    pad,
    title,
  } from "./catalog";
  import { savedList, read, save, preset, portable, downloadCsv, download } from "./tools";
  import Player from "./Player.svelte";
  import Surface from "./Surface.svelte";
  import "./pulse.css";
  let {
    replace = (path: string) => history.replaceState(history.state, "", path),
  }: { replace?: (path: string) => void } = $props();
  let spot = $state(0),
    page = $state(0),
    query = $state(""),
    field = $state(""),
    format = $state(""),
    lead = $state(-1),
    role = $state(-1);
  let url = $state(""),
    selected = $state<Edition>(),
    picks = $state<string[]>([]),
    status = $state("");
  let sheet = $state<HTMLDialogElement>()!,
    library = $state<HTMLElement>()!;
  let galleryPos = 0,
    embedded = false,
    timer: ReturnType<typeof setTimeout>;
  const records: Record<string, string> = {};
  const tour = $derived(url.startsWith("#tour/"));
  const queue = $derived(tour ? featured.map((site) => link(site, 3, true)) : picks);
  const mix = $derived(/^#(?:reel|tour)\/[0-9]+$/.test(url) ? Number(url.slice(6)) : -1);
  const route = $derived(decode(mix >= 0 ? queue[mix] || "" : url));
  const s = $derived(featured[spot]);
  const fmt = (n: number) => n.toLocaleString("en-US");
  const count = 18;
  const bases = $derived.by(() => {
    const q = query.toLowerCase().trim();
    if (!field && !format && !q) return null;
    const list = [];
    for (let id = 0; id < prior; id++) {
      const b = project(id);
      if (
        (!field || field === b.field.field) &&
        (!format || format === b.studio.label) &&
        (!q ||
          [b.name, b.field.field, b.topic.subject, b.studio.label]
            .join(" ")
            .toLowerCase()
            .includes(q))
      )
        list.push(id);
    }
    return list;
  });
  const nLead = $derived(lead < 0 ? 50 : 1),
    matches = $derived((bases?.length ?? prior) * nLead);
  const cards = $derived.by(() => {
    const n = bases?.length ?? prior;
    return Array.from({ length: Math.min(count, Math.max(0, matches - page * count)) }, (_, j) => {
      const index = page * count + j,
        k = lead < 0 ? index % 50 : lead,
        slot = Math.floor(index / nLead);
      const id = bases
        ? bases[(slot + featured[k].base.id) % n]
        : (slot * 30323 + featured[k].base.id) % prior;
      return combine(project(id), k);
    });
  });
  function changePage(d: number) {
    page += d;
    library.scrollIntoView();
  }
  function reset() {
    query = field = format = "";
    page = 0;
    lead = role = -1;
  }
  function open(value?: Edition) {
    selected = value;
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  function toggle(path: string) {
    picks = picks.includes(path) ? picks.filter((q) => q !== path) : [...picks, path];
    if (!embedded) save("picks", JSON.stringify(picks));
  }
  function shift(index: number) {
    const a = [...picks];
    [a[index - 1], a[index]] = [a[index], a[index - 1]];
    picks = a;
    if (!embedded) save("picks", JSON.stringify(picks));
  }
  function load(slug: string) {
    return records[slug] ?? (embedded ? null : read(slug));
  }
  function record(slug: string, data: string) {
    records[slug] = data;
    if (!embedded) save(slug, data);
  }
  async function write(name: string, path: string, reel: boolean) {
    const all = reel ? picks : [path],
      state: Record<string, string> = {};
    for (const item of all) {
      const slug = decode(item)?.site.slug;
      if (slug) {
        const value = load(slug);
        if (value) state[slug] = value;
      }
    }
    try {
      await portable(name, { start: path, picks: reel ? picks : [], records: state });
      status = "HTML ready";
    } catch {
      status = "Could not load the offline player.";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (status = ""), 3500);
  }
  onMount(() => {
    const bundle = preset();
    embedded = !!bundle;
    if (bundle) {
      Object.assign(records, bundle.records);
      picks = savedList(JSON.stringify(bundle.picks));
      if (!location.hash) replace(bundle.start);
    } else picks = savedList(read("picks"));
    function sync() {
      if (!route) galleryPos = scrollY;
      sheet?.close();
      url = location.hash;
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
  <title>{route ? route.site.name + " — Pulse" : "Pulse — Motion library"}</title>
</svelte:head>
<div class="pulse" data-sveltekit-reload>
  {#if route}
    {#key url}
      <Player
        s={route.site}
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
    <main id="/" class="px-home">
      <header class="px-row">
        <a class="px-logo" href="#/"><i></i>Pulse</a>
        <small class="px-wide">Motion library　/　Vol. 01</small>
        <button onclick={() => (location.hash = "#tour/" + spot)}>Reel 50 ↗</button>
        <button class="px-wide" onclick={() => library.scrollIntoView()}>All editions ↓</button>
        <button class="px-btn" onclick={() => open()}>Saved · {picks.length}</button>
      </header>
      {#if url && url !== "#/"}
        <p role="alert">That chapter is unavailable. Open a studio below.</p>
      {/if}
      <section class="px-feature" id={"/" + s.slug}>
        {#key spot}
          <div class="px-headline">
            <small><i></i> Featured　/　{scores[s.lead].family}</small>
            <h1 style:--chars={scores[s.lead].name.length}>{scores[s.lead].name}<em>.</em></h1>
            <p>{scores[s.lead].story}</p>
            <a class="px-btn" href={link(s)}>Explore {s.length} chapters <span>↗</span></a>
          </div>
          <a href={link(s)} class="px-mainart" aria-label={"Open " + s.name}>
            <Surface site={s} kind={s.lead} />
          </a>
        {/key}
        <div class="px-switch">
          <button
            class="px-arrow"
            aria-label="Previous motion"
            onclick={() => (spot = (spot + 49) % 50)}
          >
            ←
          </button>
          <small>{pad(spot + 1)} / 50</small><button
            aria-label="Next motion"
            class="px-arrow"
            onclick={() => (spot = (spot + 1) % 50)}
          >
            →
          </button>
          <span class="px-wide">{s.base.name}</span>
        </div>
      </section>
      <section class="px-library" bind:this={library}>
        <div class="px-intro">
          <h2>Edition <em>index</em></h2>
          <small>50 motions · 350 subjects<br />4,900,000 editions</small>
        </div>
        <div class="px-filters" oninput={() => (page = 0)}>
          <input
            aria-label="Search editions"
            type="search"
            placeholder="Search studio or topic"
            bind:value={query}
          />
          <select aria-label="Lead motion" bind:value={lead}>
            <option value={-1}>All motions</option>
            {#each scores as m}<option value={m.index}>{m.name}</option>{/each}
          </select>
          <select aria-label="Field" bind:value={field}>
            <option value="">All fields</option>
            {#each fields as f}<option>{f.field}</option>{/each}
          </select>
          <select aria-label="Format" bind:value={format}>
            <option value="">All studios</option>
            {#each studios as u}<option>{u.label}</option>{/each}
          </select>
          <select aria-label="Section" bind:value={role}>
            <option value={-1}>Full sites</option>
            <option value={0}>Lead motion</option>
            {#each titles as t, i}<option value={50 + i}>{t}</option>{/each}
          </select>
          <button onclick={reset}>Reset ↺</button>
        </div>
        {#snippet pages()}
          <div class="px-results">
            <small aria-live="polite">
              {fmt(matches)} {role < 0 ? "editions" : "sections"}
            </small><button disabled={!page} onclick={() => changePage(-1)}>← Back</button><small>
              {page + 1} / {fmt(Math.max(1, Math.ceil(matches / count)))}
            </small><button disabled={(page + 1) * count >= matches} onclick={() => changePage(1)}>
              Next →
            </button>
          </div>
        {/snippet}
        {@render pages()}
        <div class="px-grid">
          {#each cards as item (item.id)}
            {const index = $derived(
              role < 0 ? 0 : program(item).indexOf(role === 0 ? item.lead : role),
            )}
            {const path = $derived(link(item, index, role >= 0))}
            <article id={path === link(s) ? undefined : path.slice(1)}>
              <a class="px-preview" href={path}>
                <Surface site={item} kind={item.lead} tone={1 + (item.base.d % 3)} thumb />
                <small>{pad(item.lead + 1)}</small>
              </a>
              <div>
                <a href={path}>{scores[item.lead].name}</a>
                <button onclick={() => open(item)}>{item.length} sections ＋</button>
              </div>
              <small>
                {item.base.name} /
                {role < 0 ? item.base.field.field : title(item, program(item)[index])}
              </small>
            </article>
          {/each}
        </div>
        {#if !matches}<p>No matches. Clear a filter to see more studios.</p>{/if}
        {@render pages()}
      </section>
      <dialog bind:this={sheet} class="px-dialog">
        <div class="px-row">
          <strong>{selected?.name ?? "Saved chapters"}</strong><button
            onclick={() => sheet.close()}
          >
            Close ✕
          </button>
        </div>
        {#if selected}
          {const site = $derived(selected)}
          <div class="px-actions">
            <a href={link(site)}>Visit studio ↗</a><button onclick={() => downloadCsv(site)}>
              Section CSV ↓
            </button>
          </div>
          {#each program(site) as k, i}
            {const path = $derived(link(site, i, true))}
            <div class="px-line">
              <a href={path}><small>{pad(i + 1)}</small> {title(site, k)} ↗</a>
              <button
                aria-label={"Save " + title(site, k)}
                aria-pressed={picks.includes(path)}
                onclick={() => toggle(path)}
              >
                {picks.includes(path) ? "★" : "☆"}
              </button>
            </div>
          {/each}
        {:else if picks.length}
          <div class="px-actions">
            <button onclick={() => (location.hash = "#reel/0")}>Play reel ↗</button>
            <button onclick={() => write("pulse-reel", "#reel/0", true)}>Offline reel ↓</button>
            <button
              onclick={() =>
                download(
                  "pulse.json",
                  JSON.stringify(
                    picks.map((p) => new URL(p, location.href).href),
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
            <div class="px-line">
              <a href={path}>
                {picked.site.name} / {title(picked.site, program(picked.site)[picked.i])}
              </a>
              <button aria-label="Move earlier" disabled={!i} onclick={() => shift(i)}>↑</button>
              <button aria-label="Remove" onclick={() => toggle(path)}>×</button>
            </div>
          {/each}
        {:else}
          <p>Open a chapter list and choose ☆ to save a scene here.</p>
        {/if}
      </dialog>
    </main>
  {/if}
  {#if status}<div class="px-toast" role="status">{status}</div>{/if}
</div>
