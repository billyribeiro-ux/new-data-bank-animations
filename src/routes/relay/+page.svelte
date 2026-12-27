<script lang="ts">
  import { onMount } from "svelte";
  import { banks, source, sectionFor } from "#lib/sections";
  import { film, volumes, two, paper, print, type Volume, type Film } from "#lib/relay/volume";
  import { stamp, validCue } from "#lib/relay/cue";
  import Player from "#lib/relay/Player.svelte";
  import { zipSync, strToU8 } from "fflate";
  let movie = $state.raw<Film>(),
    urls = $state.raw<string[]>(),
    labels = $state.raw<readonly string[]>([]),
    title = $state(""),
    initial = $state(1),
    direction = $state(0),
    chapter = $state(0),
    problem = $state(""),
    selected = $state("wildlight"),
    number = $state("1");
  function limit(key: string) {
    return key === "wildlight" || key === "vitrine"
      ? BigInt(volumes[key].perBook * 1440)
      : BigInt(banks.find((b) => b.key === key)!.count);
  }
  const digits = (s: string) => /^[1-9]\d{0,39}$/.test(s);
  onMount(() => {
    try {
      const q = new URLSearchParams(location.search);
      const bank = q.get("bank"),
        volume = q.get("volume") ?? "wildlight";
      if (
        (bank !== null && !banks.some((b) => b.key === bank)) ||
        (bank === null && volume !== "wildlight" && volume !== "vitrine")
      )
        throw Error();
      selected = bank ?? volume;
      number = q.get(bank ? "edition" : "folio") ?? "1";
      if (!digits(number) || BigInt(number) > limit(selected)) throw Error();
      const code = q.get("take") ?? "1";
      if (!digits(code) || +code > 100) throw Error();
      initial = +code;
      const cue = q.get("cue");
      if (cue !== null && !validCue(cue)) throw Error();
      direction = Number(cue);
      let book;
      if (bank) {
        const b = banks.findIndex((x) => x.key === bank),
          id = BigInt(number) - 1n;
        book = source(b, id);
        urls = book.labels.map((_, i) => sectionFor(book, b, id, i).url);
      } else {
        movie = film(volume as Volume, +number);
        book = movie;
      }
      const solo = q.get("section");
      if (solo !== null && (!digits(solo) || +solo > book.labels.length)) throw Error();
      chapter = Number(solo);
      title = book.title;
      labels = book.labels;
    } catch {
      problem = "This edition, chapter, take or cue is outside the library.";
    }
  });
  function open(e: SubmitEvent) {
    e.preventDefault();
    const url = new URL("/relay/", location.href);
    const volume = selected === "wildlight" || selected === "vitrine";
    url.searchParams.set(volume ? "volume" : "bank", selected);
    url.searchParams.set(volume ? "folio" : "edition", number);
    url.searchParams.set("take", new URLSearchParams(location.search).get("take") ?? "1");
    const cue = new URLSearchParams(location.search).get("cue");
    if (cue) url.searchParams.set("cue", cue);
    location.assign(url);
  }
  async function download(take: number, cue: number) {
    const files: Record<string, Uint8Array> = {};
    if (movie) {
      const res = await fetch("/relay/player.js");
      if (!res.ok) throw Error();
      files["player.js"] = new Uint8Array(await res.arrayBuffer());
    }
    for (let i = 0; i <= labels.length; i++) {
      let html;
      if (movie) html = stamp(print(paper(movie.volume, movie.r, movie.d, i), movie.n, take), cue);
      else {
        const query = new URLSearchParams(location.search);
        const url = new URL("/relay/", location.href);
        for (const key of ["bank", "edition"]) url.searchParams.set(key, query.get(key) ?? "1");
        url.searchParams.set("take", String(take));
        if (cue) url.searchParams.set("cue", String(cue));
        if (i) url.searchParams.set("section", String(i));
        html =
          '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relay</title><iframe title="Relay" style="position:fixed;inset:0;width:100%;height:100%;border:0" src="' +
          url.href.replaceAll("&", "&amp;") +
          '"></iframe>';
      }
      files[i ? "section-" + two(i) + ".html" : "index.html"] = strToU8(html);
    }
    const blob = new Blob([new Uint8Array(zipSync(files))], { type: "application/zip" });
    const a = document.createElement("a");
    a.download =
      "Relay-" + (movie ? "offline" : "live") + "-" + take + (cue ? "-cue-" + cue : "") + ".zip";
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
  }
</script>

<svelte:head>
  <title>Relay / {title || "Motion library"}</title>
</svelte:head>
{#if problem}
  <p>{problem} <a href="/relay/" data-sveltekit-reload>Open Relay</a></p>
{:else if labels.length}
  <Player {movie} {urls} {title} {labels} {chapter} {initial} {direction} {download}>
    {#snippet menu()}
      <h2>Library</h2>
      <form onsubmit={open}>
        <label>
          Collection<select
            aria-label="Collection"
            bind:value={selected}
            onchange={() => (number = "1")}
          >
            <optgroup label="Offline editions">
              <option value="wildlight">Wildlight</option>
              <option value="vitrine">Vitrine</option>
            </optgroup>
            <optgroup label="Live collections">
              {#each banks as b}<option value={b.key}>{b.name}</option>{/each}
            </optgroup>
          </select>
        </label>
        <label>
          Edition from 1 to {limit(selected).toLocaleString("en-US")}<input
            required
            inputmode="numeric"
            bind:value={number}
          />
        </label>
        <button disabled={!digits(number) || BigInt(number) > limit(selected)}>
          Open journey ↗
        </button>
      </form>
      <p>
        Scroll, swipe or use the arrow keys. Choose a take to replay the entrance. Solo section
        opens the current chapter separately.
      </p>
      <p>
        {movie ? "This ZIP plays offline." : "This ZIP uses the running site."} It includes the full
        journey and {labels.length} individual sections.
      </p>
      <a href="/sections/">Browse the section library ↗</a>
    {/snippet}
  </Player>
{/if}

<style>
  h2 {
    font: 36px Georgia;
    margin: 0 0 20px;
  }
  form,
  label {
    display: grid;
    gap: 10px;
    overflow-wrap: anywhere;
  }
  form {
    gap: 20px;
  }
  select,
  input,
  button {
    font: 16px Arial;
    background: #363731;
    color: white;
    border: 1px solid #ffffff30;
    padding: 12px;
    border-radius: 6px;
    min-width: 0;
  }
  button {
    background: #ff6039;
    color: #111;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.5;
  }
  p {
    line-height: 1.55;
  }
  a {
    color: inherit;
  }
</style>
