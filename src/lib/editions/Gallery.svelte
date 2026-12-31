<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import {
    pad,
    link,
    route,
    filter,
    types,
    motions,
    palettes,
    tours,
    save,
    csv,
    csvHeader,
    type Collection,
    type Factory,
  } from "./catalog";
  import Stage from "./Stage.svelte";
  import "./style.css";
  let { c, factory }: { c: Collection; factory: Factory } = $props();
  let q = $state(""),
    lead = $state(-1),
    ink = $state(-1),
    font = $state(-1),
    motion = $state(-1),
    tour = $state(-1),
    part = $state(-1),
    page = $state(1),
    stars = $state(false),
    saved = $state<number[]>([]),
    ready = $state(false);
  let pick = $state(0),
    menu: HTMLDialogElement;
  const chosen = $derived(route(c, pick)),
    ids = $derived(filter(c, lead, ink, tour, font, motion, q, stars ? saved : null));
  const pages = $derived(Math.max(1, Math.ceil(ids.length / 12))),
    items = $derived(ids.slice((page - 1) * 12, page * 12).map((id) => route(c, id)));
  function reset() {
    q = "";
    page = 1;
    lead = ink = tour = font = motion = part = -1;
    stars = false;
  }
  function turn(n: number) {
    page = Math.max(1, Math.min(pages, Math.floor(n) || 1));
    document.getElementById("filters")?.scrollIntoView();
  }
  function star(id: number) {
    saved = saved.includes(id) ? saved.filter((i) => i !== id) : [...saved, id];
    if (stars) page = 1;
    try {
      localStorage.setItem(c.key + "-stars", JSON.stringify(saved));
    } catch {
      /* private */
    }
  }
  onMount(() => {
    try {
      const values = JSON.parse(localStorage.getItem(c.key + "-stars") || "[]");
      if (Array.isArray(values))
        saved = values.filter((n) => Number.isInteger(n) && n >= 0 && n < 120000);
    } catch {
      /* private */
    }
    const params = new URL(location.href).searchParams;
    function read(key: string, limit = 10) {
      const value = Number(params.get(key));
      return Number.isInteger(value) && value >= 1 && value <= limit ? value - 1 : -1;
    }
    q = params.get("q") || "";
    lead = read("subject", 12);
    ink = read("ink");
    font = read("font");
    tour = read("tour");
    motion = read("motion");
    part = read("section", 48);
    page = Math.max(1, Math.min(pages, Math.floor(Number(params.get("page"))) || 1));
    ready = true;
  });
  $effect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    url.search = "";
    for (const [k, v] of Object.entries({
      q,
      subject: lead + 1,
      ink: ink + 1,
      tour: tour + 1,
      font: font + 1,
      motion: motion + 1,
      section: part + 1,
      page: page === 1 ? 0 : page,
    }))
      if (v) url.searchParams.set(k, String(v));
    if (url.href !== location.href) void goto(url, { shallow: true, replace: true });
  });
</script>

<svelte:head>
  <title>{c.title} · {c.tag} · Sakae</title>
  <meta name="description" content={c.description} />
</svelte:head>
<div class={"ed ed-home ed-" + c.key} data-ready={ready}>
  <header>
    <a href={"/" + c.key + "/"} class="ed-logo" data-sveltekit-reload><b>✳</b> Sakae</a><small
      class="ed-wide"
    >
      Motion archive　/　{c.tag}
    </small><button
      aria-pressed={stars}
      onclick={() => {
        stars = !stars;
        page = 1;
      }}
    >
      {stars ? "View all" : "Saved · " + saved.length}
    </button><button
      class="ed-solid"
      disabled={!ids.length}
      onclick={() =>
        location.assign(link(route(c, ids[Math.floor(Math.random() * ids.length)]), part))
      }
    >
      Shuffle ↗
    </button>
  </header>
  <div class="ed-lead">
    <h1>{c.title}<sup>{c.tag}</sup></h1>
    <div>
      <p>{c.description}</p>
      <small>120,000 editions　/　48 scenes each</small>
    </div>
  </div>
  <div class="ed-filters" id="filters">
    <input
      aria-label="Search"
      placeholder="Search by name"
      type="search"
      bind:value={q}
      oninput={() => (page = 1)}
    />
    <select aria-label="Subject" bind:value={lead} onchange={() => (page = 1)}>
      <option value={-1}>Subjects</option>
      {#each c.subjects as item, i}<option value={i}>{item.name}</option>{/each}
    </select>
    <select aria-label="Palette" bind:value={ink} onchange={() => (page = 1)}>
      <option value={-1}>Palettes</option>
      {#each palettes as item, i}<option value={i}>{item.name}</option>{/each}
    </select>
    <select aria-label="Route" bind:value={tour} onchange={() => (page = 1)}>
      <option value={-1}>Routes</option>
      {#each tours as item, i}<option value={i}>{item}</option>{/each}
    </select>
    <select aria-label="Type" bind:value={font} onchange={() => (page = 1)}>
      <option value={-1}>Type</option>
      {#each types as item, i}<option value={i}>{item}</option>{/each}
    </select>
    <select aria-label="Transition" bind:value={motion} onchange={() => (page = 1)}>
      <option value={-1}>Transitions</option>
      {#each motions as item, i}<option value={i}>{item}</option>{/each}
    </select>
    <select aria-label="Scene" bind:value={part}>
      <option value={-1}>Full sites</option>
      {#each Array(48) as _, i}
        <option value={i}>{pad(i + 1)} · {["Cover", "Story", "Control", "Print"][i % 4]}</option>
      {/each}
    </select>
    <button onclick={reset}>Reset ↺</button>
  </div>
  {#snippet controls()}
    <div class="ed-bar">
      <small aria-live="polite">{ids.length.toLocaleString("en-US")} results</small><button
        aria-label="Previous page"
        disabled={page <= 1}
        onclick={() => turn(page - 1)}
      >
        ←
      </button><input
        aria-label="Page"
        type="number"
        min="1"
        max={pages}
        value={page}
        onchange={(evt) => turn(+evt.currentTarget.value)}
      /><small>/ {pages}</small><button
        aria-label="Next page"
        disabled={page >= pages}
        onclick={() => turn(page + 1)}
      >
        →
      </button>
    </div>
  {/snippet}
  {@render controls()}
  <div class="ed-grid">
    {#each items as s (s.id)}
      <article>
        <a class="ed-poster" href={link(s, part)} data-sveltekit-reload>
          {#if c.key === "paper"}
            <Stage
              {factory}
              e={s}
              world={s.chapters[Math.max(part, 0)].world}
              position={Math.max(part, 0) % 4}
              quiet
              card
              level={0.5}
            />
          {:else}
            <img
              src={"/volume-art/" + s.chapters[Math.max(part, 0)].world + "-" + s.ink + ".webp"}
              alt=""
              width="720"
              height="520"
            />
          {/if}
          <small>{pad(s.id + 1, 6)}　/　{s.palette.name}</small><strong>
            {part < 0 ? s.subject.name : c.subjects[s.chapters[part].world].name}
          </strong>
        </a>
        <div class="ed-line">
          <button
            onclick={() => {
              pick = s.id;
              menu.showModal();
              menu.scrollTop = 0;
            }}
          >
            48 scenes ＋
          </button><small>{motions[s.motion]} · {types[s.font]}</small><button
            aria-label={"Save " + s.slug}
            aria-pressed={saved.includes(s.id)}
            onclick={() => star(s.id)}
          >
            {saved.includes(s.id) ? "★" : "☆"}
          </button>
        </div>
      </article>
    {:else}
      <p>No matching editions. Reset to see the collection.</p>
    {/each}
  </div>
  {@render controls()}
  <dialog bind:this={menu} aria-label="Scene index">
    <div class="ed-bar">
      <a data-sveltekit-reload href={link(chosen)}>{chosen.subject.name} ↗</a><button
        onclick={() =>
          save(chosen.slug + ".csv", csvHeader + csv(c, chosen, location.origin), "text/csv")
        }
      >
        CSV ↓
      </button><button onclick={() => menu.close()}>Close ×</button>
    </div>
    {#each chosen.chapters as ch}
      <div class="ed-item">
        <a data-sveltekit-reload href={link(chosen, ch.index, false)}>
          {pad(ch.index + 1)}　{ch.title}
        </a><a data-sveltekit-reload href={link(chosen, ch.index)}>Solo ↗</a>
      </div>
    {/each}
  </dialog>
</div>
