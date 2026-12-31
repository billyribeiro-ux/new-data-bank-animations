<script lang="ts">
  import { onMount } from "svelte";
  import {
    lookup,
    fields,
    programmes,
    looks,
    path,
    total,
    intro,
    edition,
    roles,
    effects,
  } from "#lib/overture/catalog";
  import Artwork from "#lib/overture/Artwork.svelte";
  import { sheet } from "#lib/overture/exports";
  import "#lib/overture/style.css";
  const all = Array.from({ length: total }, (_, i) => {
    const item = intro((i * 2713) % total);
    return {
      id: item.id,
      sector: item.topic.sector,
      style: item.style,
      format: item.format,
      text: [
        item.slug,
        item.topic.field.name,
        item.program.name,
        item.look.motion,
        ...item.topic.field.stops,
      ]
        .join(" ")
        .toLowerCase()
        .replaceAll("-", " "),
    };
  });
  let q = $state(""),
    field = $state(-1),
    format = $state(-1),
    look = $state(-1),
    part = $state(""),
    page = $state(0),
    only = $state(false),
    saved = $state<number[]>([]),
    pick = $state(0),
    menu: HTMLDialogElement;
  const count = 18,
    chosen = $derived(edition(pick));
  const query = $derived(q.toLowerCase().trim());
  const exact = $derived(lookup(query));
  const terms = $derived(query.split(/[ -]+/));
  const matches = $derived(
    all.filter(
      (r) =>
        (!only || saved.includes(r.id)) &&
        (field < 0 || field === r.sector) &&
        (format < 0 || format === r.format) &&
        (look < 0 || look === r.style) &&
        (exact !== undefined ? r.id === exact : terms.every((term) => r.text.includes(term))),
    ),
  );
  const pages = $derived(Math.max(1, Math.ceil(matches.length / count)));
  const cards = $derived(
    matches.slice(page * count, page * count + count).map((r) => edition(r.id)),
  );
  function reset() {
    q = "";
    field = format = look = -1;
    only = false;
    page = 0;
    part = "";
  }
  function turn(by: number) {
    page = Math.max(0, Math.min(pages - 1, page + by));
    document.getElementById("browse")?.scrollIntoView();
  }
  function star(id: number) {
    saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    if (only) page = 0;
    try {
      localStorage.setItem("ov-saved", JSON.stringify(saved));
    } catch {
      /* Session only. */
    }
  }
  onMount(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("ov-saved") ?? "[]");
      if (Array.isArray(raw)) saved = raw.filter((n) => Number.isInteger(n) && n >= 0 && n < total);
    } catch {
      /* Ignore corrupt data. */
    }
  });
</script>

<svelte:head>
  <title>Overture · Sakae</title>
  <meta
    name="description"
    content="Browse 12,000 interactive exhibition editions by subject, programme and motion."
  />
</svelte:head>
<div class="ov ov-home">
  <header>
    <a class="ov-brand" href="/overture/"><b>◒</b> Sakae</a><small class="ov-wide">
      Motion archive　 /　 Exhibition series
    </small><button
      aria-pressed={only}
      onclick={() => {
        only = !only;
        page = 0;
      }}
    >
      {only ? "All sites" : "Saved · " + saved.length}
    </button><a
      class="ov-cta"
      data-sveltekit-reload
      href={path(intro(137))}
      onclick={(e) => (e.currentTarget.href = path(intro(Math.floor(Math.random() * total))))}
    >
      Shuffle ↗
    </a>
  </header>
  <div class="ov-lead">
    <h1>Overture<i>.</i></h1>
    <p>
      12,000 exhibitions<br />360,000 scenes<br /><small>
        120 subjects × 10 programmes × 10 looks
      </small>
    </p>
  </div>
  <div id="browse" class="ov-filters">
    <input
      aria-label="Search exhibitions"
      placeholder="Search exhibitions"
      type="search"
      bind:value={q}
      oninput={() => (page = 0)}
    />
    <select aria-label="Field" bind:value={field} onchange={() => (page = 0)}>
      <option value={-1}>All fields</option>
      {#each fields as item, i}<option value={i}>{item.name}</option>{/each}
    </select>
    <select aria-label="Programme" bind:value={format} onchange={() => (page = 0)}>
      <option value={-1}>All programmes</option>
      {#each programmes as item, i}<option value={i}>{item.name}</option>{/each}
    </select>
    <select aria-label="Motion" bind:value={look} onchange={() => (page = 0)}>
      <option value={-1}>All motions</option>
      {#each looks as item, i}<option value={i}>{item.motion}</option>{/each}
    </select>
    <select aria-label="Open at" bind:value={part}>
      <option value="">Full sites</option>
      {#each Object.entries(roles) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
    <button onclick={reset}>Reset ↺</button>
  </div>
  <div class="ov-tools">
    <small aria-live="polite">{matches.length.toLocaleString("en-US")} results</small><button
      disabled={!page}
      onclick={() => turn(-1)}
    >
      ←
    </button><small>{page + 1} / {pages}</small><button
      disabled={page + 1 >= pages}
      onclick={() => turn(1)}
    >
      →
    </button>
  </div>
  <div class="ov-cards">
    {#each cards as s (s.id)}
      {@const ix = s.chapters.findIndex((c) => c.key === part)}
      <article>
        <a
          class={"ov-tile ov-style" + s.style}
          style:--bg={s.look.bg}
          style:--ink={s.look.fg}
          style:--size={s.topic.title.length}
          data-sveltekit-reload
          href={path(s, ix)}
        >
          <small>{String(s.id + 1).padStart(5, "0")}　/　{s.topic.field.name}</small>
          <Artwork {s} thumbnail p={Math.max(0, ix)} />
          <strong>{s.topic.title}</strong>
          <small>{ix < 0 ? s.program.name : s.chapters[ix].title}　↗</small>
        </a>
        <div class="ov-cardbar">
          <button
            onclick={() => {
              pick = s.id;
              menu.showModal();
              menu.scrollTop = 0;
            }}
          >
            30 scenes ＋
          </button><small>{s.look.name}</small><button
            aria-label={"Save " + s.slug}
            aria-pressed={saved.includes(s.id)}
            onclick={() => star(s.id)}
          >
            {saved.includes(s.id) ? "★" : "☆"}
          </button>
        </div>
      </article>
    {:else}
      <p>No matching exhibitions. Try fewer filters or reset.</p>
    {/each}
  </div>
  <div class="ov-tools">
    <small>{effects.length} interactive studies per exhibition</small><button
      disabled={!page}
      onclick={() => turn(-1)}
    >
      Previous
    </button><button disabled={page + 1 >= pages} onclick={() => turn(1)}>Next</button>
  </div>
  <dialog bind:this={menu} aria-label="Scenes">
    <div class="ov-tools">
      <a href={path(chosen)} data-sveltekit-reload>{chosen.topic.title} ↗</a><button
        onclick={() => sheet(chosen)}
      >
        CSV ↓
      </button><button onclick={() => menu.close()}>Close ×</button>
    </div>
    {#each chosen.chapters as c}
      <div class="ov-item">
        <a href={path(chosen) + "?chapter=" + (c.index + 1)} data-sveltekit-reload>
          {c.index + 1}　{c.title}
        </a><a href={path(chosen, c.index)} data-sveltekit-reload>Solo ↗</a>
      </div>
    {/each}
  </dialog>
</div>
