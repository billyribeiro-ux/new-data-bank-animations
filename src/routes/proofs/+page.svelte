<script lang="ts">
  import { sites, pad } from "#lib/proofs/catalogue";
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
  const key = "proofs-003-012";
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
  <title>Review desk — 003–012</title>
</svelte:head>
<div class="desk" data-sveltekit-reload>
  <header>
    <small>SAKAE　 /　 MOTION BANK</small><a
      href={
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          sites
            .map((s, i) => s[1] + " — " + reviews[i].result + "\n" + reviews[i].note)
            .join("\n\n"),
        )
      }
      download="review-003-012.txt"
    >
      Export feedback ↓
    </a>
  </header>
  <h1>Review desk</h1>
  <p>Stacks 003–012　·　{reviews.filter((r) => r.result !== "Pending").length} of 10 reviewed</p>
  <p>
    {stored
      ? "Notes stay in this browser. Export to share them."
      : "Storage unavailable. Export before leaving."}
    Use Index inside each site to jump to a section or open it separately.
  </p>
  <main>
    {#each sites as s, i}
      <article>
        <a href={"/proofs/" + s[0] + "/"}>
          <img src={"/proofs/card-" + s[0] + ".webp"} alt="" width="720" height="450" /><small>
            0{pad(i + 3)} / {s[3]}
          </small>
          <h2>{s[1]} ↗</h2>
        </a>
        <p>{s[2]}</p>
        <select aria-label={s[1] + " decision"} bind:value={reviews[i].result}>
          {#each ["Pending", "Approved", "Revise", "Reject"] as v}<option>{v}</option>{/each}
        </select>
        <textarea
          aria-label={s[1] + " notes"}
          rows="2"
          bind:value={reviews[i].note}
          placeholder="Section and feedback…"
        ></textarea>
      </article>
    {/each}
  </main>
  <footer>
    Previous approvals　<a href="/velodrome/">Velodrome ↗</a>　<a href="/blackwater/">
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
    grid-template-columns: 1fr 1fr;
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
    font: clamp(32px, 5vw, 88px)/1.15 var(--ser);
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
