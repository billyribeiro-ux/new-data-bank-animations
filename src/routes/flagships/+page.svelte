<script lang="ts">
  import { onMount } from "svelte";
  import {
    sites,
    sectors,
    picture,
    featured,
    address,
    pad,
    type Site,
  } from "#lib/flagships/catalog";
  import { csv } from "#lib/flagships/files";
  import "#lib/flagships/style.css";
  let query = $state(""),
    group = $state(-1),
    saved = $state<string[]>([]),
    favorites = $state(false),
    sheet = $state<HTMLDialogElement>()!,
    picked = $state<Site>(sites[0]);
  const list = [...featured, ...sites.map((x) => x.id).filter((x) => !featured.includes(x))].map(
    (i) => sites[i],
  );
  const shown = $derived(
    list.filter(
      (s) =>
        (!favorites || saved.includes(s.slug)) &&
        (group < 0 || s.sector === group) &&
        [s.name, s.control, s.industry, s.subject, ...s.offers, ...s.chapters.map((c) => c.title)]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    ),
  );
  function toggle(s: Site) {
    saved = saved.includes(s.slug) ? saved.filter((slug) => slug !== s.slug) : [...saved, s.slug];
    try {
      localStorage.setItem("flagships:saved", JSON.stringify(saved));
    } catch {
      /* This session only. */
    }
  }
  onMount(() => {
    try {
      const v = JSON.parse(localStorage.getItem("flagships:saved") ?? "[]");
      if (Array.isArray(v)) saved = sites.map((s) => s.slug).filter((x) => v.includes(x));
    } catch {
      /* Start empty. */
    }
  });
</script>

<svelte:head>
  <title>Flagships — Sakae</title>
  <meta
    name="description"
    content="Explore 120 interactive studies in motion, material and spatial design."
  />
</svelte:head>
<div class="sf-home">
  <header>
    <a class="sf-mark" href="/flagships/"><i></i>Sakae</a><small class="sf-wide">
      Motion archive　 /　 Vol. 01
    </small><button
      aria-pressed={favorites}
      class={{ "sf-chosen": favorites }}
      onclick={() => (favorites = !favorites)}
    >
      {favorites ? "All sites" : "Saved · " + saved.length}
    </button><button class="sf-menu" disabled={!shown.length} onclick={() => csv(shown)}>
      CSV ↓
    </button>
  </header>
  <main>
    <div class="sf-top">
      <h1>Flagship <em>studies</em></h1>
      <p>
        120 sites　 /　 12 disciplines<br />{sites
          .reduce((n, s) => n + s.chapters.length, 0)
          .toLocaleString("en-US")}
        standalone sections
      </p>
    </div>
    <div class="sf-bar">
      <input
        type="search"
        aria-label="Search studies"
        placeholder="Search sites, controls or sections"
        bind:value={query}
      />
      <select aria-label="Discipline" bind:value={group}>
        <option value={-1}>All disciplines</option>
        {#each sectors as label, i}<option value={i}>{label}</option>{/each}
      </select>
      <small aria-live="polite">{shown.length} results</small><button
        onclick={() => {
          query = "";
          group = -1;
          favorites = false;
        }}
      >
        Reset ↺
      </button>
    </div>
    <div class="sf-cards">
      {#each shown as s (s.id)}
        <article
          class={["sf-card", { "sf-dark": s.dark }]}
          style:--accent={s.color}
          style:--length={s.name.length}
        >
          <a
            href={address(s)}
            class={["sf-poster", { "is-serif": [1, 6, 8, 10].includes(s.sector) }]}
          >
            <small>{pad(s.id + 1)}　/　{s.industry}</small><strong>{s.name}</strong><img
              loading="lazy"
              width="1024"
              height="720"
              alt=""
              src={picture(s)}
            />
          </a>
          <div class="sf-top">
            <a href={address(s)}>{s.name} ↗</a><button
              onclick={() => {
                picked = s;
                sheet.showModal();
                sheet.scrollTop = 0;
              }}
            >
              {s.chapters.length} chapters ＋
            </button>
          </div>
          <p>
            <button
              onclick={() => toggle(s)}
              aria-label={"Save " + s.name}
              aria-pressed={saved.includes(s.slug)}
            >
              {saved.includes(s.slug) ? "★" : "☆"}
            </button>　{s.subject}
          </p>
        </article>
      {/each}
    </div>
    {#if !shown.length}<p>No matching studies. Reset to browse the full collection.</p>{/if}
  </main>
  <dialog class="sf-sheet" bind:this={sheet}>
    <div class="sf-tools">
      <a href={address(picked)}>{picked.name} ↗</a><button onclick={() => csv([picked])}>
        CSV ↓
      </button><button onclick={() => sheet.close()}>Close ✕</button>
    </div>
    {#each picked.chapters as c}
      <div class="sf-item">
        <a data-sveltekit-reload href={address(picked) + "?chapter=" + (c.index + 1)}>
          {pad(c.index + 1)}　{c.title}
        </a><a href={address(picked, c.index)}>Solo ↗</a>
      </div>
    {/each}
  </dialog>
</div>
