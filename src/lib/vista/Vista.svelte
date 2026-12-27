<script lang="ts">
  import { onMount, tick } from "svelte";
  import {
    fields,
    studios,
    features,
    directions,
    parseRoute,
    type Site,
    type Role,
    score,
    label,
    link,
    pad,
    project,
    titles,
    total,
    download,
  } from "./catalog";
  import Player from "./Player.svelte";
  import Cover from "./Cover.svelte";
  import "./vista.css";
  let {
    changeAddress = (path: string) => history.replaceState(history.state, "", path),
  }: { changeAddress?: (path: string) => void } = $props();
  let url = $state(""),
    needle = $state(""),
    field = $state(""),
    studio = $state(""),
    palette = $state(""),
    role = $state<Role | "">(""),
    spot = $state(0),
    page = $state(0);
  let picks = $state<string[]>([]),
    selected = $state<Site>(),
    sheet: HTMLDialogElement,
    grid: HTMLElement;
  let list = $state.raw<ReturnType<typeof index>>([]);
  const mix = $derived(url.startsWith("#mix/") ? picks.indexOf("#/" + url.slice(5)) : -1);
  const route = $derived(parseRoute(mix >= 0 ? picks[mix] : url));
  const invalid = $derived(!route && url !== "" && url !== "#/");
  const star = $derived(features[spot]);
  const fmt = (n: number) => n.toLocaleString("en-US");
  function index() {
    const first = new Set(features.map((s) => s.id));
    const ids = Array.from(first);
    for (let i = 0; i < total; i++) {
      const id = (i * 30323) % total;
      if (!first.has(id)) ids.push(id);
    }
    return ids.map((id) => {
      const s = project(id);
      return {
        id,
        field: s.field.field,
        studio: s.studio.label,
        palette: s.theme.name,
        words: [s.name, s.topic.subject, s.field.field, s.studio.label].join(" ").toLowerCase(),
      };
    });
  }
  const found = $derived.by(() => {
    const q = needle.toLowerCase().trim();
    return list.filter(
      (x) =>
        (!studio || x.studio === studio) &&
        (!field || x.field === field) &&
        (!palette || x.palette === palette) &&
        (!q || x.words.includes(q)) &&
        (!role || score(project(x.id)).includes(role)),
    );
  });
  const visible = $derived(found.slice(page * 24, (page + 1) * 24).map((x) => project(x.id)));
  function reset() {
    needle = "";
    field = "";
    studio = "";
    palette = "";
    role = "";
    page = 0;
  }
  function next(dir: number) {
    page += dir;
    grid.scrollIntoView({ block: "start" });
  }
  function open(s?: Site) {
    selected = s;
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  function toggle(path: string) {
    picks = picks.includes(path) ? picks.filter((x) => x !== path) : [...picks, path];
    try {
      localStorage.setItem("vista:reel", JSON.stringify(picks));
    } catch {
      /* In-memory selection */
    }
  }
  function hop(offset: number) {
    if (picks.length)
      location.hash = "#mix/" + picks[(mix + offset + picks.length) % picks.length].slice(2);
  }
  function save() {
    const rows = picks.map((path) => {
      const { site, i } = parseRoute(path)!;
      return {
        title: site.name + " / " + label(site, score(site)[i]),
        url: new URL(path, location.href).href,
      };
    });
    download("vista-sections.json", JSON.stringify(rows, null, 2), "application/json");
  }
  onMount(() => {
    let pos = 0;
    function sync() {
      if (!route) pos = scrollY;
      url = location.hash;
      sheet?.close();
      if (!route) {
        if (!list.length) list = index();
        tick().then(() => window.scrollTo(0, pos));
      }
    }
    try {
      const data = JSON.parse(localStorage.getItem("vista:reel") ?? "[]");
      if (Array.isArray(data))
        picks = data.filter((p) => typeof p === "string" && parseRoute(p)?.solo);
    } catch {
      /* Empty selection */
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  });
</script>

<svelte:head>
  <title>{route ? route.site.name + " · Vista" : "Vista — 98,000 interactive editions"}</title>
</svelte:head>
<div class="vista" data-sveltekit-reload>
  {#if route}
    {#key url}
      <Player
        s={route.site}
        initial={route.i}
        solo={route.solo}
        {picks}
        {toggle}
        {mix}
        {hop}
        {changeAddress}
      />
    {/key}
  {:else}
    <main class="vgallery" id="/">
      <header class="vbar">
        <a class="vlogo" href="#/">✳ Vista</a><small>
          Independent studios &nbsp; / &nbsp; Vol. 01
        </small>
        <button class="vbare" onclick={() => grid.scrollIntoView()}>Browse all ↓</button>
        <button class="vbutton" onclick={() => open()}>Saved · {picks.length}</button>
      </header>
      {#if invalid}<p role="alert">This section is unavailable. Pick a studio below.</p>{/if}
      <section class="vfeature" id={"/" + star.slug} aria-label="Featured studio">
        {#key spot}
          <a href={link(star)} class="vbill"><Cover s={star} /></a>
        {/key}
        <div class="vlegend">
          <small><b>✳</b> Studio pick {pad(spot + 1)} / 14</small>
          <a href={link(star)}>{star.name} <span>↗</span></a>
          <button
            class="varrow"
            aria-label="Previous studio"
            onclick={() => (spot = (spot + 13) % 14)}
          >
            ←
          </button>
          <button class="varrow" aria-label="Next studio" onclick={() => (spot = (spot + 1) % 14)}>
            →
          </button>
        </div>
      </section>
      <section class="vlibrary" bind:this={grid}>
        <div class="vheadline">
          <h1>Studio <em>index</em></h1>
          <p>98,000 interactive editions<br />3,332,000 sections</p>
        </div>
        <div class="vfilters" oninput={() => (page = 0)}>
          <input
            type="search"
            bind:value={needle}
            placeholder="Search studios or subjects"
            aria-label="Search studios"
          />
          <select bind:value={field} aria-label="Field">
            <option value="">All fields</option>
            {#each fields as f}<option>{f.field}</option>{/each}
          </select>
          <select bind:value={studio} aria-label="Format">
            <option value="">All formats</option>
            {#each studios as u}<option>{u.label}</option>{/each}
          </select>
          <select bind:value={palette} aria-label="Art direction">
            <option value="">All directions</option>
            {#each directions as t}<option>{t.name}</option>{/each}
          </select>
          <select bind:value={role} aria-label="Section">
            <option value="">Full sites</option>
            {#each Object.entries(titles) as [k, v]}<option value={k}>{v}</option>{/each}
          </select>
          <button onclick={reset}>Reset ↺</button>
        </div>
        <div class="vresults">
          <small aria-live="polite">{fmt(found.length)} {role ? "sections" : "sites"}</small>
          <button disabled={!page} onclick={() => next(-1)}>← Previous</button><span>
            {page + 1} / {Math.max(1, Math.ceil(found.length / 24))}
          </span>
          <button disabled={(page + 1) * 24 >= found.length} onclick={() => next(1)}>Next →</button>
        </div>
        <div class="vcards">
          {#each visible as s (s.id)}
            {@const n = role ? score(s).indexOf(role) : 0}
            <article>
              <a class="vthumb" href={link(s, n, !!role)}><Cover {s} lazy /></a>
              <div>
                <a href={link(s, n, !!role)}>{s.name}</a><button onclick={() => open(s)}>
                  {s.length} sections ＋
                </button>
              </div>
              <small>{s.field.field} / {role ? label(s, role) : s.studio.label}</small>
            </article>
          {/each}
        </div>
        {#if !found.length}<p>No matches. Try another subject or reset your filters.</p>{/if}
        <div class="vresults">
          <small>Vista · 01</small><button disabled={!page} onclick={() => next(-1)}>
            ← Previous
          </button><button disabled={(page + 1) * 24 >= found.length} onclick={() => next(1)}>
            Next →
          </button>
        </div>
      </section>
      <dialog class="vdialog" bind:this={sheet}>
        <div class="vbar">
          <strong>{selected?.name ?? "Saved sections"}</strong><button
            onclick={() => sheet.close()}
          >
            Close ✕
          </button>
        </div>
        {#if selected}
          {@const s = selected}
          <a class="vbutton" href={link(s)}>Visit studio ↗</a>
          {#each score(s) as k, i}
            {@const path = link(s, i, true)}
            <div class="vchapter">
              <a class="vrow" href={path}><small>{pad(i + 1)}</small>{label(s, k)} ↗</a>
              <button
                aria-label={"Save " + label(s, k)}
                aria-pressed={picks.includes(path)}
                onclick={() => toggle(path)}
              >
                {picks.includes(path) ? "★" : "☆"}
              </button>
            </div>
          {/each}
        {:else if picks.length}
          <div class="voptions">
            <button onclick={() => hop(1)}>Play reel ↗</button><button onclick={save}>
              Export links ↓
            </button>
          </div>
          {#each picks as path}
            {@const selection = parseRoute(path)!}
            <div class="vchapter">
              <a class="vrow" href={path}>
                {selection.site.name} · {label(selection.site, score(selection.site)[selection.i])}
              </a>
              <button aria-label="Remove section" onclick={() => toggle(path)}>✕</button>
            </div>
          {/each}
        {:else}
          <p>Open a studio’s section list and choose ☆ to build a reel.</p>
        {/if}
      </dialog>
    </main>
  {/if}
</div>
