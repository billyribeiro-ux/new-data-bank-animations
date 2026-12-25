<script lang="ts">
  import { goto } from "$app/navigation";
  import { getContext, onMount } from "svelte";
  import Panel from "#lib/Panel.svelte";
  import { address, editions, number, saveFile } from "#lib/catalog";
  import { studies } from "#lib/motion/catalog";
  import { type Collection, detail, summary, sectors, tones } from "./collection";
  import Proof from "./Proof.svelte";
  import Artwork from "./Artwork.svelte";
  import "./showcase.css";
  let { site, progress, go }: { site: Collection; progress: number; go: (i: number) => void } =
    $props();
  function variant(id: number, choice: number) {
    const route = (id - 1056) % 10;
    return id - route + ((route + choice * 3) % 10);
  }
  const stage = getContext<{ reduced: boolean }>("stage");
  const group = $derived(sectors[site.sector]);
  const next = $derived(editions[(editions.indexOf(site) + 1) % editions.length]);
  const room = $derived(site.sector === 10);
  const photo = $derived(site.photographic);
  const font = $derived(
    [
      "'Archivo Black'",
      "var(--serif)",
      "'Space Grotesk'",
      "'Bodoni Moda'",
      "var(--serif)",
      "'Barlow Condensed'",
      "var(--serif)",
      "'Archivo Black'",
      "'Space Grotesk'",
      "'Barlow Condensed'",
      "'Bodoni Moda'",
      "'Archivo Black'",
    ][site.layout],
  );
  const l = $derived(site.layout);
  const tagline = $derived(
    [
      "Make a print",
      "Find a session",
      "Choose a stop",
      "Build your table",
      "Scope a project",
      "Select a set",
      "Find a lesson",
      "Plan a visit",
      "Shape the space",
      "Pick an event",
      "Choose a room",
      "Map your day",
      "Track a metric",
      "Select a print",
    ][site.sector],
  );
  const action = $derived(
    [
      "Print",
      "Attend",
      "Visit",
      "Taste",
      "Include",
      "Add",
      "Study",
      "Record",
      "Plan",
      "Watch",
      "Choose",
      "Visit",
      "Track",
      "Print",
    ][site.sector],
  );
  let selected = $state([0]),
    choices = $state([0, 0, 0]),
    saved = $state(""),
    play = $state(true),
    zoom = $state(false);
  const receipt = $derived(summary(site, selected, choices));
  const key = $derived("sakae-plan-" + site.slug);
  onMount(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(key) || "null");
      const valid = (list: unknown) =>
        Array.isArray(list) && list.every((v) => [0, 1, 2].includes(v));
      if (
        valid(draft?.choices) &&
        draft.choices.length === 3 &&
        valid(draft.selected) &&
        draft.selected.length &&
        draft.selected.length <= (room ? 1 : 3)
      ) {
        choices = draft.choices;
        selected = draft.selected;
      }
    } catch {
      /* Storage can be disabled. */
    }
  });
  function persist() {
    saved = "";
    try {
      localStorage.setItem(key, JSON.stringify({ selected, choices }));
    } catch {
      /* Export stays available. */
    }
  }
  function toggle(i: number) {
    if (room) selected = [i];
    else if (selected.includes(i)) selected = selected.filter((v) => v !== i);
    else selected = [...selected, i].sort();
    persist();
  }
  function exportArt() {
    const preview = document.querySelector(".showcase .proof");
    if (!preview || !selected.length) return;
    saveFile(site.slug + ".svg", new XMLSerializer().serializeToString(preview), "image/svg+xml");
    saved = "SVG ready";
  }
  function download() {
    if (!selected.length) return;
    const csv = site.sector === 12;
    saveFile(site.slug + (csv ? ".csv" : ".txt"), receipt.content, csv ? "text/csv" : "text/plain");
    saved = "Download ready";
  }
  function reset() {
    selected = [0];
    choices = [0, 0, 0];
    persist();
    go(0);
  }
  const format = $derived(
    [
      "A personal print brief",
      "Your programme",
      "A route to keep",
      "Your tasting plan",
      "Your project scope",
      "A sample basket",
      "Your practice schedule",
      "Your survey log",
      "Your area schedule",
      "Your match schedule",
      "A stay estimate",
      "Your museum route",
      "Sample data",
      "Your selection",
    ][site.sector],
  );
</script>

{#snippet art(i: number, still = false)}
  <div class={["scene-art", { enlarged: zoom && i > 1 && i < 5 }]} style:--n={i}>
    {#if still}
      <img
        src={"/images/" + site.photos[i % 4] + ".webp"}
        alt={site.subject + " · " + site.chapters[i]}
        loading={i === 0 ? "eager" : "lazy"}
      />
    {:else if Math.abs(progress - i) < 1.08}
      <Artwork
        photos={site.photos}
        id={site.art[i]}
        word={
          studies[site.art[i]].group === 26
            ? site.premise
            : i >= 2
              ? site.offers[i - 2].toUpperCase()
              : site.name.toUpperCase()
        }
        position={progress - i}
        playing={play}
      />
    {/if}
  </div>
{/snippet}
{#snippet link(i: number, label: string)}
  <button class="prompt" onclick={() => go(i)}>{label}<span>↘</span></button>
{/snippet}
<div
  class={"showcase layout" + l + " sector" + site.sector}
  style:--face={font}
  style:--spot={tones[site.palette][2]}
>
  <Panel index={0} design="show">
    <div class="landing frame">
      {@render art(0, photo)}
      <div class="lead">
        <div class="capline">
          {site.subject} <i></i> {site.mark} {String(site.id + 1).padStart(3, "0")}
        </div>
        <h1 style:--chars={Math.max(5, site.name.length)}>{site.name}</h1>
        <p>{site.premise}</p>
        <div class="hero-actions">
          {@render link(1, group.cta)}
          {#if !photo && !stage.reduced}
            <button
              class="transport"
              aria-label={play ? "Pause artwork" : "Play artwork"}
              onclick={() => (play = !play)}
            >
              {play ? "Ⅱ" : "▶"}
            </button>
          {/if}
        </div>
      </div>
    </div>
  </Panel>
  <Panel index={1} design="show">
    <div class="frame guide">
      <div class="headline">
        <div class="capline">{site.name} / {group.story}</div>
        <h2>{tagline}</h2>
        <p>{group.intro}</p>
      </div>
      <div class="contents">
        {#each site.offers as name, j (name)}
          <button onclick={() => go(j + 2)}>
            <small>{number(j)}</small><b>{name}</b><span>{detail(site, j)}</span><i>↗</i>
          </button>
        {/each}
      </div>
      {@render art(1)}
    </div>
  </Panel>
  {#each site.offers as name, j (name)}
    <Panel index={2 + j} design="show">
      <div class={["frame feature step" + j, { inverse: j === 1 }]}>
        {@render art(2 + j, photo && site.sector !== 3)}
        <div class="copy">
          <div class="capline">{group.unit} {number(j)} / 03 <i></i> {detail(site, j)}</div>
          <h2>{name}</h2>
          <div class="feature-choices">
            <button class="pick" aria-pressed={selected.includes(j)} onclick={() => toggle(j)}>
              {selected.includes(j) ? (room ? "Chosen ✓" : "Remove −") : action + " +"}
            </button>
            {#if photo && site.sector !== 3}
              <button class="pick" aria-pressed={zoom} onclick={() => (zoom = !zoom)}>
                {zoom ? "Fit" : "Zoom"}
              </button>
            {/if}
          </div>
          {@render link(j + 3, j === 2 ? group.labels[0] : site.offers[j + 1])}
        </div>
      </div>
    </Panel>
  {/each}
  {#each group.labels as question, j (question)}
    <Panel index={5 + j} design="show">
      <div class={["frame configure choice" + j, { inverse: j === 0 }]}>
        <div class="option-art">
          {#if j === 2}
            <Proof {site} {choices} {selected} />
          {:else if Math.abs(progress - (5 + j)) < 1.08}
            <Artwork
              photos={site.photos}
              id={variant(site.art[5 + j], choices[j])}
              word={receipt.params[j].toUpperCase()}
              position={progress - 5 - j}
              playing={play}
            />
          {/if}
          {#if j !== 2}<strong>{receipt.params[j]}</strong>{/if}
        </div>
        <div class="copy">
          <div class="capline">{group.result} <i></i> {number(j)} / 03</div>
          <h2>{question}</h2>
          <div class="picks">
            {#each group.choices[j] as value, k (value)}
              <button
                class="pick"
                aria-pressed={choices[j] === k}
                onclick={() => {
                  choices[j] = k;
                  persist();
                }}
              >
                {value}
              </button>
            {/each}
          </div>
          <p class="subtotal">
            {selected.length ? receipt.report : "Select an option from the collection"}
          </p>
          {@render link(j + 6, j === 2 ? group.result : group.labels[j + 1])}
        </div>
      </div>
    </Panel>
  {/each}
  <Panel index={8} design="show">
    <div class="frame result">
      <div class="headline">
        <div class="capline">{site.name} <i></i> {format}</div>
        <h2>{group.result}</h2>
        {#if selected.length}<p>{receipt.report}</p>{/if}
        <div class="result-actions">
          {#if selected.length}
            <button class="prompt export" onclick={download}>
              Save {site.sector === 12 ? "CSV" : group.result.toLowerCase()} <span>↓</span>
            </button>
          {:else}
            {@render link(1, tagline)}
          {/if}
          {#if selected.length}
            <button class="textlink svg-save" onclick={exportArt} aria-label="Save artwork as SVG">
              SVG ↓
            </button>
          {/if}
          <button class="textlink" onclick={() => go(1)}>Edit</button>
        </div>
        <small role="status">
          {saved || "Personal copy · Saved on this device when available"}
        </small>
      </div>
      <div class="receipt">
        <div class="capline">
          {site.mark} {site.name} <i></i> {String(site.id + 1).padStart(3, "0")}
        </div>
        {#each selected as j (j)}
          <button onclick={() => go(2 + j)}>
            {site.offers[j]}<span>{detail(site, j)} ↗</span>
          </button>
        {:else}
          <p>Choose at least one {group.unit.toLowerCase()} to save.</p>
        {/each}
        {#each receipt.params as value, j (j)}
          <button onclick={() => go(5 + j)}>{group.labels[j]}<span>{value} ↗</span></button>
        {/each}
      </div>
    </div>
  </Panel>
  <Panel index={9} design="show">
    <div role="contentinfo" class="frame directory" aria-label={site.name + " footer"}>
      <div class="capline">{site.subject} <i></i> © 2026</div>
      <h2 style:--chars={Math.max(6, site.name.length)}>{site.name} {site.mark}</h2>
      <div class="jump">
        {#each site.chapters.slice(0, 9) as title, i (title)}
          <button onclick={() => go(i)}><small>{number(i)}</small>{title}</button>
        {/each}
      </div>
      <div class="endrow">
        <button onclick={reset}>Start over ↺</button><button
          onclick={() => void goto("/motion/#" + studies[site.art[0]].key)}
        >
          Motion ↗
        </button><a href={address(next)}>{next.name} ↗</a>
      </div>
    </div>
  </Panel>
</div>
