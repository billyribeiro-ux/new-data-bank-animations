<script lang="ts">
  import { kinetic } from "./kinetic";
  import Cover from "./Cover.svelte";
  import {
    type Site,
    type Plan,
    type Role,
    art,
    label,
    pad,
    download,
    fresh,
    link,
    features,
  } from "./catalog";
  import { print } from "./print";
  let {
    s,
    role,
    i,
    p = $bindable(),
    go,
  }: { s: Site; role: Role; i: number; p: Plan; go: (role: Role) => void } = $props();
  let x = $state(52),
    idx = $state(0);
  const f = $derived(s.field),
    t = $derived(s.theme),
    u = $derived(s.studio),
    topic = $derived(s.topic);
  const shape = $derived(print(s, p));
  const range = $derived(Number(role.at(-1)));
  const isStep = $derived(role.startsWith("param"));
  const study = $derived(f.studies[range]);
  const total = $derived(
    role === "index" ? 8 : role === "grid" ? 9 : role === "strip" ? 5 : role === "stack" ? 3 : 6,
  );
  const caption = $derived(label(s, role));
  const slide = $derived(Math.min(7, Math.floor((x * 8) / 101)));
  function exportText() {
    download(
      s.slug + ".txt",
      [
        s.name,
        topic.subject,
        u.intro,
        t.prompt,
        ...u.steps.map((q, j) => q.name + "  " + p.values[j]),
        "Rotation  " + p.rotation + "°",
        "Palette  " +
          [t.paper, t.ink, t.accent].join(" / ") +
          " · " +
          ["Original", "Reverse", "Spot"][p.tone],
        p.note,
      ].join("\n\n"),
      "text/plain",
    );
  }
</script>

{#snippet pic(k: number)}
  <img alt="" src={art(s, k)} draggable="false" />
{/snippet}
{#snippet vector()}
  <div class="vvector">{@html role === "save" || role === "shape" ? kinetic(s, shape) : shape}</div>
{/snippet}
{#snippet fieldset(j: number)}
  {@const step = u.steps[j]}
  <label class="vrange">
    <span>{step.name} <b>{p.values[j]}</b></span><input
      aria-label={step.name}
      type="range"
      min={step.min}
      max={step.max}
      bind:value={p.values[j]}
    />
  </label>
{/snippet}
{#snippet button(role: Role, name: string)}
  <button class="vbutton" onclick={() => go(role)}>{name} <span>↗</span></button>
{/snippet}
<div
  class={"vscene " + role}
  data-role={role}
  style:--amount={x + "%"}
  style:--blur={(100 - x) / 6 + "px"}
  style:--zoom={1 + x / 30}
  style:--tilt={x * 3.6 + "deg"}
>
  {#if role === "cover"}
    <Cover {s} />
  {:else if isStep || ["tone", "frame", "review", "save", "proof", "shape", "line"].includes(role)}
    <div class="vsplit">
      <div class="vsheet">{@render vector()}</div>
      <div class="vcopy">
        <small>{u.product} / {caption}</small>
        {#if isStep}
          <h2>{u.steps[range].name}</h2>
          <p>{u.steps[range].help}</p>
          {@render fieldset(range)}
          {@render button((["param1", "param2", "tone"] as const)[range], "Next setting")}
        {:else if role === "tone"}
          <h2>Ink test</h2>
          <p>Change the ground of your {u.product}.</p>
          <div class="voptions">
            {#each ["Original", "Reverse", "Spot"] as n, j}
              <button aria-pressed={p.tone === j} onclick={() => (p.tone = j)}>
                <i style:background={[t.paper, t.ink, t.accent][j]}></i>{n}
              </button>
            {/each}
          </div>
          {@render button("frame", "Set orientation")}
        {:else if role === "frame"}
          <h2>Which way up?</h2>
          <div class="voptions">
            {#each [0, 90, 180, 270] as n}
              <button aria-pressed={p.rotation === n} onclick={() => (p.rotation = n)}>{n}°</button>
            {/each}
          </div>
          {@render button("review", "Review print")}
        {:else if role === "review"}
          <h2>Fine tune</h2>
          {#each u.steps as _, j}{@render fieldset(j)}{/each}
          <div class="voptions">
            <button
              onclick={() => {
                const start = fresh(s);
                p.values = start.values;
                p.tone = 0;
                p.rotation = 0;
              }}
            >
              Reset print
            </button><button onclick={() => go("save")}>Finish ↗</button>
          </div>
        {:else if role === "save"}
          <h2>Take it home.</h2>
          <p>{s.name} · {u.product}<br />Scalable vector artwork</p>
          <button class="vbutton" onclick={() => download(s.slug + ".svg", shape, "image/svg+xml")}>
            Save SVG ↓
          </button>
          <button
            class="vbutton"
            onclick={() => download(s.slug + "-loop.svg", kinetic(s, shape), "image/svg+xml")}
          >
            Save animated SVG ↓
          </button>
          <button class="vbare" onclick={exportText}>Download settings & notes ↓</button>
        {:else if role === "proof"}
          <h2>Artist’s proof</h2>
          {#each u.steps as step, j}
            <button class="vrow" onclick={() => go(("param" + j) as Role)}>
              {step.name}<b>{p.values[j]} ↗</b>
            </button>
          {/each}
          {@render button("review", "Adjust print")}
        {:else if role === "shape"}
          <h2>{u.product}</h2>
          <p>{t.prompt}</p>
          {@render button("tone", "Try another colour")}
        {:else}
          <h2>Line by line.</h2>
          <p>{u.intro}</p>
          {@render button("param0", u.cta)}
        {/if}
      </div>
    </div>
  {:else if role === "letter" || role === "poster" || role === "type"}
    <div class="vtext">
      <small>{role === "letter" ? s.name : caption + " / " + t.name}</small>
      {#if role === "type"}
        <div class="vticker">
          {#each Array(3) as _, k}
            <div class="vband">
              {#each Array(5) as _}{k === 1 ? topic.subject : topic.name} ✳{/each}
            </div>
          {/each}
        </div>
      {:else if role === "poster"}
        <h2>{t.title}</h2>
        <p>{t.prompt}</p>
      {:else}
        <blockquote>{f.brief}</blockquote>
        <small>From the {f.field.toLowerCase()} desk</small>
      {/if}
    </div>
  {:else if role.startsWith("study") || role === "brief" || role === "note" || role === "palette"}
    <div class="vsplit">
      <figure class="vplate">{@render pic(role.startsWith("study") ? range : i)}</figure>
      <div class="vcopy">
        <small>{f.field} / {topic.subject}</small>
        {#if role === "brief"}
          <h2>{u.cta}</h2>
          <p>{u.intro}</p>
          {@render button("param0", "Start designing")}
        {:else if role === "note"}
          <h2>On paper.</h2>
          <label>
            {t.prompt}<textarea
              bind:value={p.note}
              maxlength="600"
              placeholder="Write a note for your print…"
            ></textarea>
          </label>
          <button class="vbare" onclick={exportText}>Save notes ↓</button>
        {:else if role === "palette"}
          <h2>{t.name}</h2>
          <div class="vswatches">
            {#each [t.paper, t.ink, t.accent] as color}
              <span><i style:background={color}></i>{color}</span>
            {/each}
          </div>
          {@render button("tone", "Print colours")}
        {:else}
          <h2>{study.title}</h2>
          <p>{study.body}</p>
          <small>Observation {pad(range + 1)} / 03</small>
        {/if}
      </div>
    </div>
  {:else if
    ["compare", "crop", "scrub", "detail", "focus", "hinge", "spin", "depth"].includes(role)
  }
    <div class="voptical">
      <figure class="vview">
        {@render pic(role === "scrub" ? slide : i)}
        {#if ["compare", "hinge", "depth"].includes(role)}{@render pic(i + 1)}{/if}
      </figure>
      <label class="vrange">
        <span>{caption}<b>{role === "scrub" ? pad(slide + 1) + " / 08" : x + "%"}</b></span><input
          aria-label={caption}
          type="range"
          min="0"
          max="100"
          bind:value={x}
        />
      </label>
    </div>
  {:else if
    role === "mirror" ||
    role === "pair" ||
    role === "diptych" ||
    role === "ink" ||
    role === "panorama"
  }
    <div class="vwide">
      <figure>{@render pic(i)}</figure>
      {#if role !== "panorama"}
        <figure>{@render pic(role === "mirror" || role === "ink" ? i : i + 1)}</figure>
      {/if}
      <div>
        <small>{caption} / {pad(i + 1)}</small>
        <h2>{role === "panorama" ? topic.subject : topic.name}</h2>
      </div>
    </div>
  {:else if role === "footer"}
    <footer class="vtext">
      <small>{s.name} / End of visit</small>
      <h2>{topic.name}<i>✳</i></h2>
      <div class="voptions">
        {@render button("cover", "Replay")} {@render button("save", "Get print")}
        <a class="vbutton" href={link(features[(s.m + 1) % features.length])}>Next studio ↗</a>
      </div>
      <a href="#/" class="vbare">Back to Vista</a>
    </footer>
  {:else}
    <div class="vmatrix">
      <div class="vtiles">
        {#each Array(total) as _, k}
          <button
            aria-label={"Plate " + (k + 1)}
            aria-pressed={idx === k}
            onclick={() => (idx = k === idx ? (idx + 1) % total : k)}
            style:--j={k}
            style:--dist={(k - idx + total) % total}
            style:--offset={k - idx}
          >
            {@render pic(i + k)}
          </button>
        {/each}
      </div>
      <div class="vcount">
        <small>{caption} · {pad(idx + 1)} / {pad(total)}</small>
        <button aria-label="Previous image" onclick={() => (idx = (idx + total - 1) % total)}>
          ←
        </button><button aria-label="Next image" onclick={() => (idx = (idx + 1) % total)}>
          →
        </button>
      </div>
    </div>
  {/if}
</div>
