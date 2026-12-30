<script lang="ts">
  import { onDestroy } from "svelte";
  import Frame from "./Frame.svelte";
  import {
    type Site,
    pad,
    title,
    works,
    worlds,
    program,
    featured,
    url,
    cameras,
    colors,
    cuts,
    weather,
    formats,
  } from "./catalog";
  import { defaultSettings, type Settings, type Stroke } from "./view";
  import { download, csv } from "./io";
  let {
    s,
    k,
    o = $bindable(),
    go,
    pack,
    quiet,
  }: {
    s: Site;
    k: number;
    o: Settings;
    go: (k: number) => void;
    pack: (single: boolean) => void;
    quiet: boolean;
  } = $props();
  const film = $derived(k < 150 ? k : k >= 165 ? (k - 165) * 10 + (s.work % 10) : s.work),
    work = $derived(works[film]),
    world = $derived(worlds[work.world]),
    color = $derived(colors[o.color]),
    mode = $derived(k === 150 ? s.format : (s.format + film) % 6);
  let box: HTMLDivElement,
    padEl = $state<SVGSVGElement>()!;
  let drawing = false,
    hand = $state<Stroke>([]),
    status = $state("");
  let clip: MediaRecorder | undefined, timer: ReturnType<typeof setTimeout>;
  const name = $derived("kino-" + s.id + "-" + pad(k + 1));
  function point(e: PointerEvent): [number, number] {
    const b = padEl.getBoundingClientRect();
    return [
      Math.round((1200 * (e.clientX - b.left)) / b.width),
      Math.round((750 * (e.clientY - b.top)) / b.height),
    ];
  }
  function start(e: PointerEvent) {
    if (!e.isPrimary || o.ink.length >= 100) return;
    padEl.setPointerCapture(e.pointerId);
    hand = [point(e)];
    drawing = true;
  }
  function draw(e: PointerEvent) {
    if (drawing && e.isPrimary && hand.length < 1200) hand.push(point(e));
  }
  function end(e: PointerEvent) {
    if (!drawing || !e.isPrimary) return;
    drawing = false;
    if (hand.length > 1) o.ink = [...o.ink, hand];
    hand = [];
  }
  function svg(animated = false) {
    const step = Math.min(0.8, 8 / o.ink.length);
    const css = animated
      ? "<style>@media(prefers-reduced-motion:no-preference){polyline{stroke-dasharray:1;animation:trace " +
        step +
        "s ease both}@keyframes trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}}</style>"
      : "";
    const body = o.ink
      .map(
        (p, i) =>
          '<polyline points="' +
          p.map((v) => v.join(",")).join(" ") +
          '" pathLength="1" style="animation-delay:' +
          i * step +
          's"/>',
      )
      .join("");
    const b = padEl.getBoundingClientRect();
    download(
      name + (animated ? "-trace" : "") + ".svg",
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        Math.round(b.width) +
        '" height="' +
        Math.round(b.height) +
        '" viewBox="0 0 1200 750" preserveAspectRatio="none" fill="none" stroke="#fff5b6" stroke-linecap="round" stroke-linejoin="round" stroke-width="6">' +
        css +
        body +
        "</svg>",
      "image/svg+xml",
    );
  }
  function png() {
    const c = box.querySelector("canvas");
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = name + ".png";
    a.click();
  }
  function record() {
    const c = box.querySelector("canvas");
    if (!c || clip) return;
    try {
      const stream = c.captureStream(30),
        parts: Blob[] = [];
      clip = new MediaRecorder(stream);
      clip.ondataavailable = (e) => parts.push(e.data);
      clip.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!clip) return;
        const blob = new Blob(parts, { type: clip.mimeType }),
          a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name + (blob.type.includes("mp4") ? ".mp4" : ".webm");
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        clip = undefined;
        status = "";
      };
      clip.start();
      status = "Capturing 6 seconds…";
      timer = setTimeout(() => clip?.stop(), 6000);
    } catch {
      clip = undefined;
      status = "Recording unavailable. Use PNG or offline HTML.";
    }
  }
  onDestroy(() => {
    clearTimeout(timer);
    if (clip?.state === "recording") clip.stop();
    clip = undefined;
  });
</script>

{#snippet next(id: number, label: string)}
  <button class="ki-button" onclick={() => go(id)}>{label}　↗</button>
{/snippet}
{#snippet slider(key: "zoom" | "rate" | "duration", label: string, min: number, max: number)}
  <label>
    {label}　{o[key].toFixed(2)}<input
      aria-label={label}
      type="range"
      {min}
      {max}
      step=".05"
      bind:value={o[key]}
    />
  </label>
{/snippet}
{#snippet buttons(key: "color" | "camera" | "air" | "cut", items: string[])}
  <div class="ki-options">
    {#each items as item, i}
      <button aria-pressed={o[key] === i} onclick={() => (o[key] = i)}>
        {#if key === "color"}<i style:background={colors[i].sky}></i>{/if}{item}
      </button>
    {/each}
  </div>
{/snippet}
<div
  class="ki-scene"
  bind:this={box}
  style:--accent={color.haze}
  style:--dark={color.ink}
  data-role={k}
>
  {#if k <= 150}
    <div class={"ki-exhibit ki-layout-" + mode}>
      <div class="ki-art">
        <Frame
          {s}
          k={film}
          settings={o}
          look={mode === 0 ? 1 : mode === 3 ? -1 : 0}
          still={quiet}
        />
      </div>
      <div class="ki-copy">
        <small><i></i> {k === 150 ? s.client.name : world.name}　/　{pad(film + 1)}</small>
        <h1 style:--letters={work.name.length}>{work.name}</h1>
        <p>
          {k === 150 ? s.client.subject + " · " + formats[s.format] + " / 180 chapters" : work.line}
        </p>
        {#if k === 150}
          {@render next(s.work, "Begin film")}
        {:else}
          <div class="ki-options">
            <button onclick={png}>Still ↓</button><button
              disabled={quiet || !!status}
              onclick={record}
            >
              Film ↓
            </button><button onclick={() => pack(true)}>Offline ↓</button>
          </div>
          {#if status}<small role="status">{status}</small>{/if}
        {/if}
      </div>
    </div>
  {:else if k >= 165}
    <div class="ki-act">
      <div class="ki-art"><Frame {s} k={film} settings={o} still={quiet} /></div>
      <div class="ki-copy">
        <small>LOCATION　/　{pad(work.world + 1)}</small>
        <h2>
          {#each world.name.split("") as letter, i}
            <span style:--i={i}>{letter === " " ? " " : letter}</span>
          {/each}
        </h2>
        <p>{world.note}</p>
      </div>
    </div>
  {:else if k === 154}
    <div class="ki-contact">
      {#each
        program(s.id)
          .filter((v) => v < 150 && v % 10 === s.work % 10)
          .slice(0, 6) as v
      }
        <a href={url(s.id, program(s.id).indexOf(v), true)}>
          <Frame {s} k={v} settings={o} thumb still={quiet} /><small>{works[v].name} ↗</small>
        </a>
      {/each}
    </div>
  {:else if k === 155}
    <div class="ki-text">
      {#each [s.client.name, s.client.subject, world.name] as line}
        <div>{#each Array(12) as _}{line} ✳{/each}</div>
      {/each}
    </div>
  {:else}
    <div class={"ki-edit " + (k % 2 ? "ki-reverse" : "")}>
      <div class="ki-art">
        <Frame {s} k={film} settings={o} still={quiet || k === 159} />
        {#if k === 159}
          <svg
            role="img"
            aria-label="Sketch over the scene"
            bind:this={padEl}
            class="ki-pad"
            viewBox="0 0 1200 750"
            preserveAspectRatio="none"
            onpointerdown={start}
            onpointermove={draw}
            onpointerup={end}
            onpointercancel={end}
            stroke="#fff5b6"
            fill="none"
            stroke-width="6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            {#each [...o.ink, hand] as stroke}
              <polyline points={stroke.map((p) => p.join(",")).join(" ")} />
            {/each}
          </svg>
        {/if}
      </div>
      <div class="ki-copy">
        <small>{s.client.name}　 /　 {title(k)}</small>
        {#if k === 151}
          <h2>{s.client.subject}</h2>
          <p>{s.client.brief}</p>
          {@render next(152, "Read synopsis")}
        {:else if k === 152}
          <h2>{world.name}</h2>
          <p>{work.line} {world.note}</p>
          {@render next(153, "Scout locations")}
        {:else if k === 153}
          <h2>Locations</h2>
          <div class="ki-options">
            {#each worlds as w, i}<button onclick={() => go(i + 165)}>{w.name}</button>{/each}
          </div>
        {:else if k === 156}
          <h2>Pigments</h2>
          {@render buttons(
            "color",
            colors.map((c) => c.name),
          )}{@render next(157, "Move camera")}
        {:else if k === 157}
          <h2>Camera</h2>
          {@render buttons("camera", cameras)}{@render slider(
            "zoom",
            "Zoom",
            0.6,
            1.4,
          )}{@render next(158, "Cut film")}
        {:else if k === 158}
          <h2>Transitions</h2>
          {@render buttons("cut", cuts)}{@render slider("duration", "Seconds", 1.6, 6)}
          <p>
            The selected cut opens the first chapter. Each chapter advances three places in the
            sequence.
          </p>
          {@render next(150, "Back to opening")}
        {:else if k === 159}
          <h2>Ink a path</h2>
          <p>Draw over the still. Save your marks as a separate SVG layer.</p>
          <div class="ki-options">
            <button disabled={!o.ink.length} onclick={() => (o.ink = o.ink.slice(0, -1))}>
              Undo
            </button><button disabled={!o.ink.length} onclick={() => (o.ink = [])}>
              Clear
            </button><button disabled={!o.ink.length} onclick={() => svg()}>
              Ink SVG ↓
            </button><button disabled={!o.ink.length} onclick={() => svg(true)}>
              Animated SVG ↓
            </button><button onclick={png}>Backdrop ↓</button>
          </div>
          <small>{o.ink.length} / 100 strokes</small>
        {:else if k === 160}
          <h2>Projection</h2>
          {@render buttons("air", weather)}{@render slider("rate", "Speed", 0.2, 2)}{@render slider(
            "duration",
            "Seconds",
            1.6,
            6,
          )}
          <div class="ki-options">
            <button onclick={() => go(156)}>Palette ↗</button><button onclick={() => go(157)}>
              Camera ↗
            </button><button onclick={() => go(158)}>Cuts ↗</button><button
              onclick={() => (o = { ...defaultSettings(s), note: o.note, ink: o.ink })}
            >
              Reset motion
            </button>
          </div>
        {:else if k === 161}
          <h2>Journal</h2>
          <textarea
            aria-label="Notes"
            maxlength="1200"
            rows="5"
            bind:value={o.note}
            placeholder="A scene to revisit…"
          ></textarea>
          <button class="ki-button" onclick={() => download(name + ".txt", o.note, "text/plain")}>
            Notes ↓
          </button>
        {:else if k === 162}
          <h2>Downloads</h2>
          <p>
            Keep the complete edition with your notes and drawings, or take the lead image and scene
            links.
          </p>
          <div class="ki-options">
            <button onclick={png}>Still ↓</button><button onclick={() => csv(s)}>
              Chapter CSV ↓
            </button><button onclick={() => pack(false)}>Offline site ↓</button>
          </div>
        {:else if k === 163}
          <h2>Colophon</h2>
          <p>{s.client.field}　/　{s.client.subject}</p>
          <p>
            {formats[s.format]} · {colors[o.color].name} · {cameras[o.camera]} · {cuts[o.cut]} ·
            {weather[o.air]}
          </p>
          {@render next(164, "End credits")}
        {:else}
          <h2>Fin.</h2>
          <p>
            {s.client.name} presents {work.name}. An illustrated film in fifteen acts, drawn in the
            browser by Kino.
          </p>
          <div class="ki-options">
            <button onclick={() => go(150)}>Replay</button><a
              href={url(featured[(s.work + 1) % 150].id)}
            >
              Next film ↗
            </a><a href="#/">Index ↗</a>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>
