<script lang="ts">
  import { railMotion } from "../rail";
  import { saveFile } from "../catalog";
  import { chapters, serial, link, prints, spec, sample, designs, type Site } from "./collection";
  import { shot, cut, transition, glyph, clamp } from "./motion";
  import Cloth from "./Cloth.svelte";
  import "./press.css";
  let { site, pin }: { site: Site; pin: number } = $props();
  let rail: HTMLDivElement, host: HTMLElement;
  let time = $state(0.32),
    pos = $state(0),
    quiet = $state(false),
    paused = $state(false),
    lean = $state(0);
  let count = $state(1),
    scale = $state(20),
    by = $state(""),
    zoom = $state(1.5);
  const active = $derived(Math.round(pos)),
    base = $derived(Math.floor(pos)),
    phase = $derived(pos - base);
  const design = $derived(site.design),
    piece = $derived(site.product),
    ink = $derived(site.color);
  const plan = $derived(spec(site, count, scale, by));
  const last = chapters.length - 1;
  const nums = $derived(phase === 0 ? [base] : [base, base + 1]);
  const titles = $derived([
    design.name,
    design.family,
    "In motion",
    ink.name,
    prints[site.pattern],
    scale + " cm",
    piece.cloth,
    piece.name,
    "Close up",
    "The edge",
    "In place",
    String(count).padStart(2, "0"),
    "Signed",
    design.name,
    "Imprint",
    "Pleat",
  ]);
  const captions = $derived([
    ink.name +
      " on " +
      piece.cloth.toLowerCase() +
      (piece.name === "Apron" ? ". An " : ". A ") +
      piece.name.toLowerCase() +
      " study in " +
      prints[site.pattern].toLowerCase() +
      ".",
    design.story,
    "Trace the outer line as the fabric turns. Move your pointer to tilt the cloth.",
    "Three tones carry the print from shadow to light.",
    "The motif follows the cloth through each fold.",
    "Set the distance between repeats.",
    "A cut of " + piece.cloth.toLowerCase() + " for the " + piece.name.toLowerCase() + ".",
    piece.w + " × " + piece.h + " cm per cut, before finishing.",
    "Inspect the intersections of warp and weft.",
    piece.finish,
    piece.display,
    plan.area + " m² of cloth for this run.",
    "Add a name to the production sheet.",
    "",
    "Save the current fold as a transparent print.",
    "A textile study by " + plan.by + ".",
  ]);
  const num = (i: number) => String(i + 1).padStart(2, "0");
  const go = railMotion({
    rail: () => rail,
    pin: () => pin,
    last,
    paused: () => paused,
    rate: 0.00031,
    frame: (position, delta, tilt, reduce) => {
      pos = position;
      time += delta;
      lean = tilt;
      quiet = reduce;
    },
  });
  function save() {
    const cv = host.querySelector<HTMLCanvasElement>("section:not([inert]) canvas");
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL();
    a.download = design.slug + "-" + serial(site.id) + ".png";
    a.click();
  }
  const frames = $derived(
    nums.map((i) => ({ i, tr: transition(cut(site.id, base), phase, i > base) })),
  );
</script>

<div aria-hidden="true" bind:this={rail} style:height={pin < 0 ? "1600dvh" : "100dvh"}></div>
<main
  class="press"
  bind:this={host}
  data-pleat={site.id}
  data-active={active}
  style:--dye={ink.colors[0]}
>
  {#each frames as { i, tr } (i)}
    <section
      class={{
        light: i % 2 === 1,
        reverse: [2, 5, 10, 12].includes(i),
        wide: [2, 8, 14].includes(i),
      }}
      style:clip-path={tr.mask}
      data-scene={i}
      aria-label={chapters[i]}
      inert={active !== i}
    >
      <div class="object" style:transform={tr.art}>
        <Cloth
          frame={{
            id: shot(site.id, i),
            ink: site.ink,
            variant: design.variant,
            time: time + i * 0.72 + (i - pos) * 0.82,
            pitch: lean,
            scale,
            zoom: i === 8 ? zoom : i === 0 ? 1.06 : i === 2 ? 1.2 : 0.96,
          }}
        />
      </div>
      <div class="copy" style:transform={tr.text} style:opacity={tr.opacity}>
        <small><b></b>{num(i)} &nbsp; / &nbsp; {i ? chapters[i] : "Textile studies"}</small>
        <h1
          class={{ hero: i === 0 || i === 15 }}
          aria-label={titles[i]}
          style:--len={Math.max(5, titles[i].length)}
        >
          {#each Array.from(titles[i]) as c, j (j)}
            <span aria-hidden="true" style:transform={glyph(tr.reveal, j, tr.offset)}>
              {c === " " ? "\u00a0" : c}
            </span>
          {/each}
        </h1>
        {#if captions[i]}<p>{captions[i]}</p>{/if}
        {#if i === 0}
          <div class="code">
            {serial(site.id)} &nbsp; / &nbsp; {design.family} №{num(design.variant)}
          </div>
        {:else if i === 3}
          <div class="swatches">
            {#each ink.colors as color (color)}
              <div>
                <div style:background={color}></div>
                {color}
              </div>
            {/each}
          </div>
        {:else if i === 4}
          <div class="ruler" style:background-size={scale + "px 100%"}></div>
        {:else if i === 5}
          <input
            type="range"
            min="6"
            max="40"
            step="2"
            bind:value={scale}
            aria-label="Repeat in centimetres"
          />
        {:else if i === 6}
          <div class="code">{ink.name} / {prints[site.pattern]}</div>
        {:else if i === 7}
          <div
            class="pattern"
            style:aspect-ratio={Math.max(0.45, Math.min(3, piece.w / piece.h))}
            style:background-size={scale + "px " + scale + "px"}
          ></div>
        {:else if i === 8}
          <input
            type="range"
            min="1"
            max="3"
            step=".05"
            bind:value={zoom}
            aria-label="Detail zoom"
          />
        {:else if i === 11}
          <div class="qty">
            <button aria-label="Remove one" disabled={count === 1} onclick={() => count--}>
              −
            </button>
            {count} {count === 1 ? "piece" : "pieces"}
            <button aria-label="Add one" disabled={count === 99} onclick={() => count++}>+</button>
          </div>
        {:else if i === 12}
          <input
            type="text"
            placeholder="Your name"
            aria-label="Signature"
            maxlength="32"
            bind:value={by}
          />
        {:else if i === 13}
          <dl>
            <dt>{piece.name} × {count}</dt>
            <dd>{piece.w} × {piece.h} cm</dd>
            <dt>{piece.cloth}</dt>
            <dd>{plan.area} m²</dd>
            <dt>{prints[site.pattern]}</dt>
            <dd>{scale} cm repeat</dd>
            <dt>By</dt>
            <dd>{plan.by}</dd>
          </dl>
          <button
            class="action"
            onclick={() =>
              saveFile(design.slug + ".json", JSON.stringify(plan, null, 2), "application/json")
            }
          >
            Save specification ↓
          </button>
        {:else if i === 14}
          <button class="action" onclick={save}>Download PNG ↓</button>
        {:else if i === 15}
          <div class="out">
            <a href={link(sample((site.d + 37) % designs.length))}>Next design ↗</a><a
              href="/pleat/"
            >
              Index ↗
            </a><a href={"/sections/?bank=pleat&id=" + site.id}>Sections ↗</a>
          </div>
        {/if}
      </div>
    </section>
  {/each}
  {#if pin < 0}
    <header>
      <a href="/pleat/" class="sign">✳ Pleat</a><small>
        {design.family} &nbsp; / &nbsp; {piece.name}
      </small>
      <div>
        <a href={"/sections/?bank=pleat&id=" + site.id + "&s=" + active}>Sections</a><a
          href={
            "/pleat/lab/?m=" +
            shot(site.id, active) +
            "&c=" +
            cut(site.id, Math.min(active, 14)) +
            "&ink=" +
            site.ink +
            "&v=" +
            design.variant
          }
        >
          Lab ↗
        </a>
        <button disabled={quiet} onclick={() => (paused = !paused)}>
          {quiet ? "Still" : paused ? "Play" : "Pause"}
        </button>
      </div>
    </header>
    <nav aria-label="Textile chapters">
      <button aria-label="Previous chapter" disabled={!active} onclick={() => go(active - 1)}>
        ↑
      </button>
      <select aria-label="Chapter" value={active} onchange={(e) => go(+e.currentTarget.value)}>
        {#each chapters as label, i (label)}<option value={i}>{num(i)} / {label}</option>{/each}
      </select>
      <div>
        {#each chapters as label, i (label)}
          <button
            aria-label={label}
            aria-current={active === i ? "step" : undefined}
            onclick={() => go(i)}
          >
            <i style:transform={"scaleX(" + clamp(pos - i + 1) + ")"}></i>
          </button>
        {/each}
      </div>
      <button onclick={() => go(active === last ? 0 : active + 1)}>
        {active === last ? "Restart ↑" : active === 0 ? "Scroll to unfold ↓" : "Next ↓"}
      </button>
    </nav>
  {/if}
</main>
