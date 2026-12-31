<script lang="ts">
  import { onMount } from "svelte";
  import type { Book } from "./catalog";
  import { download } from "../overture/exports";
  let { s, role, progress, quiet }: { s: Book; role: string; progress: number; quiet: boolean } =
    $props();
  const mode = $derived(role.slice(4));

  const { sin, cos, PI } = Math;
  const settings: Record<string, [string, string]> = {
    route: ["Route stop", "Jump between the three rooms."],
    vanish: ["Depth", "Pull the walls toward a single point."],
    crop: ["Frame width", "Mask the edges of the composition."],
    horizon: ["Elevation", "Change the skyline behind the field."],
    letter: ["Tracking", "Move the letters closer together."],
    pace: ["Acceleration", "Shape the travel time across the graph."],
    wheel: ["Hue", "Rotate the twelve ink samples."],
    duo: ["Split", "Move the seam between the two prints."],
    weave: ["Thread count", "Interlace horizontal and vertical bands."],
    stamp: ["Rays", "Build a radial maker’s mark."],
    light: ["Light position", "Move the source to cast longer shadows."],
    balance: ["Balance", "Shift the weight between both ends."],
    cards: ["Selected frame", "Pick a frame from the contact sheet."],
    echo: ["Intervals", "Change the gap between echoes."],
    path: ["Harmonics", "Trace a new curve with two linked oscillators."],
    fold: ["Fold angle", "Fold the strip into alternating planes."],
    frames: ["Frame", "Scrub a bouncing ball through one cycle."],
    proof: ["Ink coverage", "Compare the same mark at four strengths."],
  };
  const options = $derived(
    mode === "route"
      ? s.order.map((i) => s.topic.field.stops[i])
      : mode === "cards"
        ? Array.from({ length: 6 }, (_, i) => "0" + (i + 1))
        : null,
  );
  const storage = $derived("meridian:plate:" + s.slug + ":" + mode);
  let value = $state(50),
    ready = $state(false),
    plate: SVGSVGElement;
  const u = $derived(value / 100),
    selection = $derived(options ? Math.round(u * (options.length - 1)) : 0);
  const count = $derived(mode === "wheel" ? 12 : 5 + Math.round(u * 30)),
    n = $derived(4 + Math.round(u * 12));
  function folds(factor: number) {
    return Array.from({ length: 10 }, (_, i) => (i % 2 ? 1 : -1) * factor * 43);
  }
  function depth(factor: number) {
    return Array.from({ length: 23 }, (_, i) => (1 - i / 25) ** (0.5 + factor * 2));
  }
  const angle = $derived((quiet ? 0 : progress - Math.round(progress)) * 36);
  const ink = $derived(s.look.accent),
    paper = $derived(s.look.bg),
    alt = $derived(s.look.second),
    fg = $derived(s.look.fg);
  onMount(() => {
    try {
      const raw = localStorage.getItem(storage);
      if (raw !== null && /^([0-9]{1,2}|100)$/.test(raw)) value = +raw;
    } catch {
      /* storage is optional */
    }
    ready = true;
  });
  function choose(n: number) {
    value = n;
    try {
      localStorage.setItem(storage, String(value));
    } catch {
      /* Session only. */
    }
  }
  function save() {
    const copy = plate.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "1200");
    copy.setAttribute("height", "600");
    download(
      s.slug + "-" + mode + ".svg",
      new XMLSerializer().serializeToString(copy),
      "image/svg+xml",
    );
  }
  function line(n: number, fn: (x: number) => [number, number]) {
    return Array.from({ length: n + 1 }, (_, i) =>
      fn(i / n)
        .map(Math.round)
        .join(","),
    ).join(" ");
  }
  const balls = $derived(
    Array.from({ length: 13 }, (_, i) => ({
      x: 30 + 35 * i,
      y: 195 - ((155 * 4 * i) / 12) * (1 - i / 12),
    })),
  );
</script>

<svg
  class="md-art"
  viewBox="0 0 480 240"
  bind:this={plate}
  role="img"
  aria-label={settings[mode][0] + " study"}
  stroke-linejoin="round"
>
  <rect width="480" height="240" fill={paper} />
  <g transform={"rotate(" + angle + " 240 120)"}>
    {#if mode === "route"}
      <path
        d="M68 159 Q160 15 240 70 T412 155"
        stroke={ink}
        fill="none"
        stroke-width="3"
        stroke-dasharray="7 5"
      />
      {#each [68, 240, 412] as x, i}
        <circle
          cx={x}
          cy={i === 1 ? 70 : 159}
          r={selection === i ? 36 : 21}
          fill={selection === i ? ink : alt}
        />
        <text {x} y={i === 1 ? 77 : 166} fill={paper} font-size="21" text-anchor="middle">
          0{i + 1}
        </text>
      {/each}
    {:else if mode === "vanish"}
      {#each depth(u) as f, i (f + "-" + i)}
        <rect
          x={240 - 230 * f}
          y={120 - 112 * f}
          width={460 * f}
          height={224 * f}
          fill="none"
          stroke={i % 3 ? ink : alt}
          stroke-width="2"
          transform={"rotate(" + i * u * 2 + " 240 120)"}
        />
      {/each}
    {:else if mode === "crop" || mode === "duo"}
      {#each Array(26) as _, i}
        <circle
          cx={i * 20}
          cy={115 + 42 * sin(i * 0.46 + s.seed * 6)}
          r={74}
          stroke={i / 26 < u ? alt : ink}
          stroke-width="3"
          fill="none"
        />
      {/each}
      {#if mode === "crop"}
        {#each [0, 300 + 170 * u] as x}
          <rect {x} width={180 - 170 * u} height="240" fill={fg} opacity=".7" />
        {/each}
      {:else}
        <path d={"M" + 480 * u + " 0v240"} stroke={fg} stroke-width="5" />
      {/if}
    {:else if mode === "horizon"}
      <circle cx="300" cy={174 - u * 128} r="46" fill={alt} />
      {#each Array(12) as _, i}
        <polygon
          points={
            "0,245 " +
            line(65, (x) => [
              480 * x,
              114 + i * 10 - 30 * u + 24 * sin(x * 8 + i * 0.36 + s.seed * 7),
            ]) +
            " 480,245"
          }
          stroke={ink}
          fill={paper}
          stroke-width="2"
        />
      {/each}
    {:else if mode === "letter"}
      {#each [0, 1, 2] as i}
        <text
          x="240"
          y={68 + i * 68}
          font-size="65"
          font-family={i === 1 ? "Georgia" : "Arial"}
          font-style={i === 1 ? "italic" : "normal"}
          letter-spacing={u * 19 - 4}
          text-anchor="middle"
          textLength={270 + 180 * u}
          lengthAdjust="spacingAndGlyphs"
          fill={i === 1 ? ink : fg}
        >
          {s.topic.title}
        </text>
      {/each}
    {:else if mode === "pace"}
      <path d="M38 24V209H444" stroke={fg} fill="none" />
      <polyline
        points={line(80, (x) => [40 + x * 400, 206 - 174 * x ** (0.25 + u * 4)])}
        stroke={ink}
        fill="none"
        stroke-width="4"
      />
      {#each Array(11) as _, i}
        <circle cx={40 + 400 * (i / 10) ** (0.25 + 4 * u)} cy="218" r="6" fill={alt} />
      {/each}
    {:else if mode === "wheel" || mode === "stamp"}
      {#each Array(count) as _, i}
        <g transform={"rotate(" + ((i * 360) / count + u * 180) + " 240 120)"}>
          <rect
            x={mode === "wheel" ? 224 : 237}
            y="10"
            width={mode === "wheel" ? 32 : 6}
            rx="4"
            height="64"
            fill={
              mode === "wheel"
                ? "hsl(" + ((i * 30 + u * 360) % 360) + " 72% 52%)"
                : i % 2
                  ? alt
                  : ink
            }
          />
        </g>
      {/each}
      <text x="240" y="133" fill={fg} text-anchor="middle" font-size="40">{s.topic.title[0]}</text>
    {:else if mode === "weave"}
      {#each Array(n) as _, j}
        <rect x={(j * 480) / n} y="0" width={290 / n} height="240" fill={ink} />
      {/each}
      {#each Array(n) as _, j}
        {#each Array(n) as _, i}
          <rect
            x={(i * 480) / n + ((j + i) % 2 ? 0 : 300 / n)}
            y={(j * 240) / n}
            width={(j + i) % 2 ? 480 / n : 180 / n}
            height={150 / n}
            fill={alt}
          />
        {/each}
      {/each}
    {:else if mode === "light"}
      {#each [120, 220, 320] as x}
        <path
          d={"M" + x + " 145 l" + (x - 480 * u) * 0.65 + " 62 h40 L" + (x + 40) + " 145Z"}
          fill={fg}
          opacity=".26"
        />
        <rect {x} y="95" width="40" height="50" fill={ink} />
      {/each}
      <circle cx={30 + 420 * u} cy="33" r="21" fill={alt} />
    {:else if mode === "balance"}
      <path d="M240 119l-51 101h102Z" fill={alt} />
      <g transform={"rotate(" + (u - 0.5) * 44 + " 240 119)"}>
        <rect x="58" y="112" width="364" height="7" fill={fg} />
        <circle cx="110" cy={75 + u * 26} r={37 - u * 26} fill={ink} />
        <circle cx="370" cy={101 - u * 26} r={11 + u * 26} fill={ink} />
      </g>
    {:else if mode === "cards"}
      {#each Array(6) as _, i}
        <g
          transform={"translate(" + ((i % 3) * 158 + 8) + " " + (Math.floor(i / 3) * 110 + 8) + ")"}
        >
          <rect
            width="146"
            height="99"
            stroke={i === selection ? ink : fg}
            stroke-width={i === selection ? 5 : 1}
            fill="none"
          />
          {#each Array(9) as _, j}
            <ellipse
              cx="73"
              cy="50"
              rx="39"
              ry={4 + j * 3}
              transform={"rotate(" + j * i * 4 + " 73 50)"}
              fill="none"
              stroke={i === selection ? ink : alt}
            />
          {/each}
        </g>
      {/each}
    {:else if mode === "echo"}
      {#each Array(21) as _, i}
        <ellipse
          cx={116 + i * 12}
          cy="120"
          rx={6 + i * (0.8 + u * 4)}
          ry={7 + i * 5}
          stroke={i % 4 ? ink : alt}
          fill="none"
          stroke-width="2"
        />
      {/each}
    {:else if mode === "path"}
      <polyline
        points={line(800, (x) => [
          240 + 210 * sin(x * PI * 2 * (2 + Math.round(u * 9)) + 0.5),
          120 + 100 * cos(x * PI * 6),
        ])}
        stroke={ink}
        stroke-width="2.5"
        fill="none"
      />
    {:else if mode === "fold"}
      {#each folds(u) as shift, i (shift + "-" + i)}
        <polygon
          points={
            i * 46 +
            10 +
            "," +
            (70 + shift) +
            " " +
            (i * 46 + 56) +
            "," +
            (70 - shift) +
            " " +
            (i * 46 + 56) +
            "," +
            (170 - shift) +
            " " +
            (i * 46 + 10) +
            "," +
            (170 + shift)
          }
          fill={i % 2 ? ink : alt}
        />
      {/each}
    {:else if mode === "frames"}
      {#each balls as ball, i}
        <circle
          cx={ball.x}
          cy={ball.y}
          r={Math.round(u * 12) === i ? 23 : 11}
          fill={Math.round(u * 12) === i ? ink : alt}
          opacity={Math.round(u * 12) === i ? 1 : 0.4}
        />
      {/each}
    {:else}
      {#each Array(4) as _, i}
        <rect
          x={i * 120 + 4}
          y="12"
          width="112"
          height="216"
          fill={ink}
          opacity={0.12 + (0.88 * (i + 1) * u) / 4}
        />
        <text x={60 + i * 120} y="144" font-size="66" text-anchor="middle" fill={fg}>
          {s.topic.title[0]}
        </text>
      {/each}
    {/if}
  </g>
</svg>
{#if options}
  <div class="ov-row">
    {#each options as option, i}
      <button
        aria-pressed={selection === i}
        onclick={() => choose(Math.round((i * 100) / (options.length - 1)))}
      >
        {option}
      </button>
    {/each}
  </div>
{:else}
  <label>
    {settings[mode][0]}　{value}<input
      type="range"
      aria-label={settings[mode][0]}
      min="0"
      max="100"
      {value}
      oninput={(e) => choose(Number(e.currentTarget.value))}
    />
  </label>
{/if}
<div class="ov-row">
  <button onclick={() => choose(50)}>Reset</button><button disabled={!ready} onclick={save}>
    Save SVG ↓
  </button>
</div>
<small>{settings[mode][1]}</small>
