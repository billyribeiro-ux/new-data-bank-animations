<script lang="ts">
  import { type Collection, summary, detail } from "./collection";
  let { site, choices, selected }: { site: Collection; choices: number[]; selected: number[] } =
    $props();
  const sector = $derived(site.sector);
  const values = $derived(summary(site, selected, choices));
  const n = $derived(Number(values.params[2]));
  const tone = $derived(sector === 0 ? ["#161512", "#d23717", "#2638ba"][choices[0]] : site.ink);
  const paper = $derived(sector === 0 ? ["#eee7ce", "#fff8df", "#cfbf9e"][choices[1]] : site.color);
  const v = $derived(choices[1]);
  const plot = $derived(
    values.content
      .split("\n")
      .slice(1)
      .map((row) => row.split(",").slice(1).map(Number)),
  );
  const angle = $derived(choices[0] * 15 + v * 3);
</script>

<svg
  class="proof"
  xmlns="http://www.w3.org/2000/svg"
  width="800"
  height="800"
  viewBox="0 0 800 800"
  role="img"
  aria-label={site.name + " · " + values.report}
  font-family="Arial, sans-serif"
  fill={tone}
>
  <rect width="800" height="800" fill={paper} />
  <g font-family="monospace" font-size="22" letter-spacing="2">
    <text x="42" y="62">{site.subject.toUpperCase()}</text>
    <text x="758" y="62" text-anchor="end">{String(site.id + 1).padStart(3, "0")} / 200</text>
  </g>
  <path d="M42 89H758 M42 655H758" stroke={tone} stroke-width="2" />
  <g transform="translate(400 367)" text-anchor="middle">
    {#if sector === 0}
      {#each Array(n) as _, i (i)}
        <rect
          transform={"rotate(" + ((i * 360) / n + angle) + ")"}
          x="-7"
          y="-260"
          width={n > 30 ? 13 : 21}
          height={72 + 54 * Math.cos(i * (1 + site.order))}
        />
      {/each}
      <text
        font-weight="bold"
        y="18"
        letter-spacing="-4"
        font-size={Math.min(96, 560 / site.name.length)}
      >
        {site.name}
      </text>
    {:else if sector === 1}
      <g transform={"rotate(" + (v - 1) * 6 + ")"}>
        <rect x="-313" y="-195" width="626" height="390" rx="16" fill={tone} />
        <g fill={paper} text-anchor="start">
          <text x="-268" y="-111" font-size="36">{values.params[0]} / {values.params[1]}</text>
          <text x="-268" y="9" font-size={Math.min(105, 770 / site.name.length)} font-weight="bold">
            {site.name}
          </text>
          {#each Array(58) as _, i (i)}
            <rect x={-268 + i * 7} y="60" width={2 + ((i * 13 + site.id) % 4)} height="84" />
          {/each}
          <text x="182" y="135" font-size="68">{n}×</text>
        </g>
      </g>
    {:else if sector === 2}
      {#each Array(11) as _, i (i)}
        <ellipse
          rx={290 - i * 16}
          ry={200 - i * 12}
          transform={"translate(" + (i * 4 - 26) + " 0) rotate(" + (-23 + i * 2 + angle) + ")"}
          fill="none"
          stroke={tone}
          stroke-width="2"
          opacity=".4"
        />
      {/each}
      <path
        d="M-265 122 Q-41 209 -36 -12 T248 -159"
        stroke={tone}
        stroke-width="7"
        stroke-dasharray={9 + v * 8}
        fill="none"
      />
      {#each selected as i (i)}
        <circle cx={[-265, -36, 248][i]} cy={[122, -12, -159][i]} r="17" />
        <text
          x={[-233, -36, 220][i]}
          y={[174, -51, -205][i]}
          font-size="24"
          stroke={paper}
          stroke-width="9"
          paint-order="stroke"
        >
          {site.offers[i]}
        </text>
      {/each}
    {:else if sector === 3}
      <circle r="226" fill="none" stroke={tone} stroke-width="3" />
      <circle r="194" fill="none" stroke={tone} />
      <path
        d="M-280 -155v292m-21 -292v80q21 44 42 0v-80m535 292v-300q50 60 12 158h-12"
        stroke={tone}
        stroke-width="8"
        fill="none"
        stroke-linecap="round"
      />
      <text y="-65" font-family="Georgia,serif" font-style="italic" font-size="36">
        {values.params[0]}
      </text>
      {#each selected as i, j (i)}<text y={j * 45 + 3} font-size="29">{site.offers[i]}</text>{/each}
    {:else if sector === 4 || sector === 6}
      {#each Array(9) as _, i (i)}
        <path d={"M" + (-304 + 76 * i) + " -204v406"} stroke={tone} opacity=".32" />
      {/each}
      {#each selected as i, j (i)}
        <rect
          x={-302 + j * 76}
          y={-158 + 128 * j}
          width={267 + v * 42 + choices[2] * 33}
          height="75"
          rx={sector === 6 ? 38 : 0}
          fill={tone}
        />
        <text x={-276 + j * 76} y={-112 + 128 * j} text-anchor="start" font-size="27" fill={paper}>
          {site.offers[i]}
        </text>
      {/each}
    {:else if sector === 5}
      {#each Array(n) as _, i (i)}
        <g
          transform={
            "translate(" +
            ((i % 3) - (Math.min(3, n) - 1) / 2) * 213 +
            " " +
            (n > 3 ? Math.floor(i / 3) * 222 - 110 : 0) +
            ")"
          }
        >
          <path
            d="M-92 -41L0 -92 92 -41V44L0 97 -92 44Z M-92 -41L0 12 92 -41M0 12V97"
            stroke={tone}
            stroke-width="5"
            fill="none"
          />
          <text x="-47" y="28" font-size="42">{site.mark}</text>
        </g>
      {/each}
    {:else if sector === 7}
      <g transform={"rotate(" + angle + ")"}>
        {#each Array(18) as _, i (i)}
          <ellipse
            rx="44"
            ry="107"
            cy="-131"
            transform={"rotate(" + i * 20 + ")"}
            stroke={tone}
            stroke-width="2"
            fill="none"
          />
        {/each}
      </g>
      <circle r="107" fill={paper} />
      <text y="14" font-size="50">×{n}</text>
    {:else if sector === 8}
      <rect x="-303" y="-202" width="606" height="404" stroke={tone} stroke-width="8" fill="none" />
      {#each selected as i, j (i)}
        <g transform={"translate(" + (-300 + (600 * (j + 0.5)) / selected.length) + " 0)"}>
          <path
            d={"M" + 300 / selected.length + " -200v280m0 74v46"}
            stroke={tone}
            stroke-width="6"
          />
          <text y="-22" font-size="22">{site.offers[i]}</text>
          <text y="28" font-size="32">{(n / selected.length).toFixed(1)} m²</text>
        </g>
      {/each}
      <text y="247" font-size="20" letter-spacing="5">
        {values.params[0].toUpperCase()} / {values.params[1].toUpperCase()}
      </text>
    {:else if sector === 9}
      {#each Array(7) as _, j (j)}
        {#each Array(11) as _, i (i)}
          <rect
            x={i * 58 - 313}
            y={j * 59 - 206}
            width="43"
            height="46"
            rx="10"
            fill={j === 1 + choices[0] * 2 && i >= 3 && i < 3 + n ? tone : "none"}
            stroke={tone}
            stroke-width="3"
          />
        {/each}
      {/each}
    {:else if sector === 10}
      {#each Array(n) as _, i (i)}
        <g transform={"translate(" + (i - (n - 1) / 2) * 130 + " 0)"}>
          <circle r={n === 1 ? 165 : 60} fill={tone} />
          <circle r={n === 1 ? 163 : 57} cx={n === 1 ? 58 : 21} cy="-24" fill={paper} />
        </g>
      {/each}
      <text y="221" font-size="32" font-family="Georgia,serif">
        {site.offers[selected[0]] || "Select room"} · {values.params[1]}
      </text>
    {:else if sector === 11}
      <circle r="219" stroke={tone} stroke-width="4" fill="none" />
      {#each Array(60) as _, i (i)}
        <rect
          x="-2"
          y="-208"
          width="4"
          height={i % 5 === 0 ? 24 : 8}
          transform={"rotate(" + 6 * i + ")"}
        />
      {/each}
      <path d="M0 0V-172" stroke-width="10" stroke={tone} transform={"rotate(" + n * 6 + ")"} />
      <path
        d="M0 0V-108"
        stroke-width="17"
        stroke={tone}
        transform={"rotate(" + Number(values.params[0].slice(0, 2)) * 30 + ")"}
      />
      <circle r="14" />
    {:else if sector === 12}
      {#each Array(6) as _, i (i)}
        <path d={"M-323 " + (i * 80 - 200) + "h646"} stroke={tone} opacity=".3" />
      {/each}
      {#each selected as i, j (i)}
        <polyline
          points={plot
            .map((r, x) => -306 + (612 * x) / (plot.length - 1) + "," + (125 - r[j] * 2))
            .join(" ")}
          stroke={tone}
          stroke-width="7"
          opacity={1 - 0.28 * j}
          fill="none"
        />
        <text y={251} x={-210 + 210 * j} font-size="22">{site.offers[i]}</text>
      {/each}
    {:else}
      {#each selected as i, j (i)}
        <g
          transform={
            "translate(" + (j - (selected.length - 1) / 2) * 162 + " 0) rotate(" + (j - 1) * 9 + ")"
          }
        >
          <rect
            x="-131"
            y="-176"
            width="262"
            height="352"
            fill={paper}
            stroke={tone}
            stroke-width="4"
          />
          <rect x="-108" y="-151" width="216" height="244" fill={tone} />
          <text fill={paper} font-size="105" y="10">0{i + 1}</text>
          <text font-size="22" y="141">{detail(site, i)}</text>
        </g>
      {/each}
    {/if}
  </g>
  <g font-size="26">
    <text x="42" y="708" font-weight="bold">{site.name}</text>
    <text x="758" y="708" text-anchor="end">{values.report}</text>
    <text x="42" y="762" font-size="22">{values.params.join("   /   ")}</text>
    <text x="758" y="762" text-anchor="end" font-size="18">PERSONAL STUDY</text>
  </g>
</svg>

<style>
  .proof {
    display: block;
    width: 100%;
    height: 100%;
    max-width: 100%;
    translate: 0 calc(var(--offset) * 6dvh);
    rotate: calc(var(--offset) * -9deg);
  }
</style>
