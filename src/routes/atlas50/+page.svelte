<script lang="ts">
  import { sites, pad } from "#lib/atlas50/book";
  import "#lib/proofs/folio.css";
  import "@fontsource/manrope/latin-500.css";
  import "@fontsource/space-mono/latin-400.css";
  import "@fontsource/instrument-serif/latin-400.css";
  import { onMount } from "svelte";
  let reviews = $state<{ result: string; note: string }[]>(
      sites.map(() => ({ result: "Pending", note: "" })),
    ),
    ready = $state(false),
    stored = $state(true);
  const key = "proofs-013-062";
  onMount(() => {
    try {
      const data = localStorage.getItem(key);
      if (data) reviews = JSON.parse(data);
    } catch {
      stored = false;
    }
    ready = true;
  });
  $effect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(reviews));
      } catch {
        stored = false;
      }
  });
</script>

<svelte:head>
  <title>Review desk — 013–062</title>
</svelte:head>
<div class="desk" data-sveltekit-reload>
  <header>
    <small>SAKAE　 /　 MOTION BANK</small><a
      href={
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          sites
            .map((s, i) => s.name + " — " + reviews[i].result + "\n" + reviews[i].note)
            .join("\n\n"),
        )
      }
      download="review-013-062.txt"
    >
      Export feedback ↓
    </a>
  </header>
  <h1>Review desk</h1>
  <p>Stacks 013–062　·　{reviews.filter((r) => r.result !== "Pending").length} of 50 reviewed</p>
  <p>
    {stored
      ? "Notes stay in this browser. Export to share them."
      : "Storage unavailable. Export before leaving."}
    Use Index for solo views. Each chapter ends with a slider. Drag on the artwork to explore.
    <a href="/atlas50/backstretch/?solo=4">Try the first control ↗</a>
  </p>
  <main>
    {#each sites as s, i}
      <article>
        <a href={"/atlas50/" + s.slug + "/"}>
          <img
            src={"/atlas50/card-" + s.slug + ".webp"}
            alt=""
            loading="lazy"
            width="720"
            height="450"
          /><small>0{pad(i + 13)} / {s.action}</small>
          <h2>{s.name} ↗</h2>
        </a>
        <p>{s.acts.map((a) => a[0]).join(" · ")}</p>
        <select aria-label={s.name + " decision"} bind:value={reviews[i].result}>
          {#each ["Pending", "Approved", "Revise", "Reject"] as v}<option>{v}</option>{/each}
        </select>
        <textarea
          aria-label={s.name + " notes"}
          rows="2"
          bind:value={reviews[i].note}
          placeholder="Section and feedback…"
        ></textarea>
      </article>
    {/each}
  </main>
  <footer>
    Previous approvals <a href="/proofs/">003–012 ↗</a>　<a href="/velodrome/">Velodrome ↗</a>　<a
      href="/blackwater/"
    >
      Blackwater ↗
    </a>
  </footer>
</div>

<style>
  .desk {
    background: #f4f2eb;
    color: #1d211e;
    padding: 4vw 6vw;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h1 {
    font: 14vw/1.15 var(--ser);
    letter-spacing: -0.05em;
  }
  p {
    margin: 8px 0;
    font-size: 16px;
  }
  main {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(335px, 100%), 1fr));
    gap: 6vw 3vw;
    margin: 6vh auto;
  }
  article {
    min-width: 0;
  }
  img {
    display: block;
    width: 100%;
    height: auto;
    margin-bottom: 16px;
    background: #ddd;
  }
  h2 {
    font: clamp(32px, 3.1vw, 64px)/1.15 var(--ser);
  }
  select,
  textarea {
    font: 16px var(--sans);
    padding: 12px;
    border: 1px solid #9997;
    width: 100%;
    margin-top: 10px;
  }
  @media (max-width: 760px) {
    main {
      grid-template-columns: 1fr;
    }
    article {
      margin-bottom: 32px;
    }
  }
</style>
