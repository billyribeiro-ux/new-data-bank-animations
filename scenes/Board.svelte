<script lang="ts">
  import { line, curveMonotoneX } from "d3-shape";
  import { flip } from "svelte/animate";
  import { clock, estimate, duration } from "./plans";
  let {
    id,
    values,
    selected,
    progress,
    elapsed,
    quiet,
  }: {
    id: string;
    values: string[];
    selected: number[];
    progress: number;
    elapsed: number;
    quiet: boolean;
  } = $props();
  const n = $derived(values.map((x) => parseFloat(x)));
  const path = line<[number, number]>().curve(curveMonotoneX);
  const curve = $derived(
    path(
      Array.from({ length: 25 }, (_, i): [number, number] => [
        i * 20,
        330 -
          280 *
            Math.min(1, estimate(n, selected[5]).energy / 35) *
            Math.exp(-(((i - 12) / (1 + n[1])) ** 2)),
      ]),
    ),
  );
  const stops = [
    [46, 75],
    [138, 75],
    [225, 162],
    [225, 248],
    [291, 314],
    [380, 314],
    [443, 377],
  ];
  const names = ["Pier", "Park", "Market", "Oak", "Museum", "Square", "Quay"];
  const sides = ["front", "back", "left", "right", "top", "bottom"];
  const sorted = $derived(
    [0, 1, 2].sort((a, b) => Number(b === selected[5]) - Number(a === selected[5])),
  );
  const step = $derived(Math.round(progress));
  const poses = [
    [
      [250, 346],
      [130, 230],
      [370, 230],
      [215, 150],
      [285, 150],
    ],
    [
      [250, 370],
      [62, 98],
      [438, 98],
      [108, 265],
      [392, 265],
    ],
    [
      [210, 364],
      [271, 282],
      [273, 211],
      [269, 135],
      [255, 68],
    ],
  ];
  const tips = [
    [400, 90],
    [230, 94],
    [85, 230],
  ];
  const segments = $derived.by(() => {
    if (id !== "tempo") return [];
    const parts = [{ name: "Warmup", length: n[3] }];
    for (let i = 0; i < n[0]; i++) {
      parts.push({ name: "Work " + (i + 1), length: n[1] });
      if (i < n[0] - 1) parts.push({ name: "Recover", length: n[2] });
    }
    return [...parts, { name: "Finish", length: n[4] }];
  });
  const segment = $derived.by(() => {
    let t = elapsed;
    for (const s of segments) {
      if (t < s.length) return s.name;
      t -= s.length;
    }
    return "Complete";
  });
</script>

{#if id === "gridline" && step === 1}
  <div class="panels">
    {#each Array(n[0]) as _, i (i)}
      <div style:translate={"0 " + (quiet ? 0 : Math.sin(progress * Math.PI) * i * 3) + "px"}></div>
    {/each}
  </div>
{:else if id === "gridline" && step === 5}
  <div class="storage">
    <b>{estimate(n, selected[5]).stored.toFixed(1)} kWh</b>
    <div style:--charge={(estimate(n, selected[5]).stored / (n[4] || 1)) * 100 + "%"}></div>
    <small>End of day / {values[4]}</small>
  </div>
{:else if id === "metro" && step >= 3 && step <= 5}
  <div class="pass">
    <b>{values[2]} → {clock(parseInt(values[2]) * 60 + 4 * (4 + selected[1] - selected[0]))}</b>
    <strong>{values[0]}<br />↘ {values[1]}</strong>
    <div>{values[4]} / {values[3]} × Single</div>
    <div class="barcode"></div>
  </div>
{:else if id === "parcel" && [1, 2, 3, 7].includes(step)}
  <svg viewBox="0 0 500 440" aria-label="Box dimensions">
    <g
      transform={"translate(" + (250 - 6 * n[0]) + " " + (220 - 6 * n[1]) + ")"}
      stroke="var(--ink)"
      stroke-width="1.4"
      fill={["#ff9256", "#548879", "#b2a3ed"][selected[3]]}
    >
      <rect width={12 * n[0]} height={12 * n[1]} />
      <rect width={12 * n[0]} height={9 * n[2]} y={-9 * n[2]} />
      <rect width={12 * n[0]} height={9 * n[2]} y={12 * n[1]} />
      <rect width={9 * n[2]} height={12 * n[1]} x={-9 * n[2]} />
      <rect width={9 * n[2]} height={12 * n[1]} x={12 * n[0]} />
      <rect
        width={12 * n[0]}
        height={12 * n[1]}
        fill="none"
        stroke="white"
        stroke-width="3"
        stroke-dasharray="6 5"
      />
      <g stroke="none" fill="#171716" text-anchor="middle" font-size="19">
        <text x={6 * n[0]} y={-4 * n[2]}>{values[2]}</text>
        <text x={6 * n[0]} y={6 * n[1]}>{values[0]} × {values[1]}</text>
      </g>
    </g>
  </svg>
{:else if id === "tempo" && [1, 2, 3].includes(step)}
  <div class="blocks">
    <b>{clock(duration(n))}</b>
    {#each Array(n[0]) as _, i (i)}
      <div style:--length={(100 * n[1]) / (n[1] + (i === n[0] - 1 ? 0 : n[2])) + "%"}>0{i + 1}</div>
    {/each}
  </div>
{:else if id === "desk" && step === 5}
  <div class="days">
    <b>{values[4]} available</b>
    {#each [1, 2, 3] as k (k)}
      <div>
        {#each Array(n[k]) as _, j (j)}
          <div style:background={["#cec8ff", "#ffbf84", "#c4edad"][k - 1]}>
            {["D", "B", "R"][k - 1]}
          </div>
        {/each}
      </div>
    {/each}
  </div>
{:else if id === "garden" && [3, 4].includes(step)}
  <div class="seed">
    <b>Patch · Seeds</b><span>
      {step === 3 ? ["✸", "✥", "●"][selected[2]] : ["✼", "✿", "❋"][selected[3]]}
    </span>{values[step - 1]}
  </div>
{:else if id === "pressroom" && [3, 4].includes(step)}
  <div class="stocks">
    {#each
      step === 3
        ? ["#203dcc", "#c93d2c", "#244d39"]
        : ["#efebcf", "#fafafa", "#ffd7cb"] as tone, i (tone)
    }
      <div
        style:background={tone}
        style:rotate={(i - 1) * 18 + "deg"}
        style:translate={"0 " + (selected[step - 1] === i ? -12 : 0) + "cqw"}
      >
        {selected[step - 1] === i ? "●" : "○"}
      </div>
    {/each}
  </div>
{:else if id === "gridline"}
  <div class="energy">
    <svg viewBox="0 0 480 420" aria-label="Modelled power by hour">
      <defs>
        <linearGradient id="fill" x2="0" y2="1">
          <stop stop-color="currentColor" />
          <stop offset="1" stop-color="currentColor" stop-opacity=".04" />
        </linearGradient>
      </defs>
      {#each [90, 150, 210, 270, 330] as y (y)}
        <path d={"M0 " + y + "h480"} stroke="currentColor" opacity=".24" />
      {/each}
      <path d={curve + "L480 330H0Z"} fill="url(#fill)" opacity=".6" />
      <path
        d={curve ?? ""}
        pathLength="1"
        fill="none"
        stroke="currentColor"
        stroke-width="5"
        stroke-dasharray="1"
        stroke-dashoffset={0.45 * Math.sin(progress * Math.PI) ** 2}
      />
      <path d={"M0 " + (330 - n[3] * 6) + "h480"} stroke="#eee" stroke-dasharray="6 8" />
      {#each [0, 6, 12, 18, 24] as hour (hour)}
        <text fill="currentColor" y="370" x={hour * 18 + 10}>{hour}h</text>
      {/each}
    </svg>
    <strong>{estimate(n, selected[5]).energy.toFixed(1)} kWh</strong>
    <small>MODEL / 400 W MODULES</small>
  </div>
{:else if id === "metro"}
  <svg viewBox="0 0 500 460" aria-label="Seven station route">
    {#each [0, 1, 2, 3, 4, 5] as k (k)}
      <path
        d={"M-20 " + (k * 78 + 50) + "l240 -100 270 90"}
        stroke="currentColor"
        fill="none"
        opacity=".14"
        stroke-width="4"
      />
    {/each}
    <polyline
      points={stops.join(" ")}
      fill="none"
      stroke="#aaa8"
      stroke-width="18"
      stroke-linejoin="round"
    />
    <polyline
      points={stops.slice(selected[0], selected[1] + 5).join(" ")}
      fill="none"
      stroke="currentColor"
      stroke-width="18"
      pathLength="1"
      stroke-dasharray="1"
      stroke-dashoffset={quiet ? 0 : 0.65 * Math.sin(progress * Math.PI) ** 2}
      stroke-linejoin="round"
    />
    {#each stops as xy, i (i)}
      <circle
        cx={xy[0]}
        cy={xy[1]}
        r="11"
        stroke="currentColor"
        fill="var(--ink)"
        stroke-width="5"
      />
      <text
        x={xy[0] + (i === 3 ? -57 : i === 5 ? -40 : 0)}
        y={xy[1] + (i === 4 || i === 6 ? 48 : -25)}
        text-anchor="middle"
        fill="white"
        font-size="19"
      >
        {names[i]}
      </text>
    {/each}
  </svg>
{:else if id === "parcel"}
  <div
    class="box"
    style:--w={(n[0] / 24) * 63 + "cqw"}
    style:--h={(n[2] / 12) * 37 + "cqw"}
    style:--d={(n[1] / 20) * 52 + "cqw"}
    style:--board={["#ff9256", "#548879", "#b2a3ed"][selected[3]]}
    style:--tape={["#ed3823", "#feebc6", "#292129"][selected[4]]}
    style:transform={
      "rotateX(" + (-23 + 6 * Math.sin(progress)) + "deg) rotateY(" + (progress * 41 - 33) + "deg)"
    }
  >
    {#each sides as side (side)}
      <div class={side}>{#if side === "front"}◇ Parcel{/if}</div>
    {/each}
  </div>
{:else if id === "tempo"}
  <svg viewBox="0 0 480 480" aria-label="Interval clock">
    {#each Array(60) as _, i (i)}
      <line
        x1="240"
        x2="240"
        y1="9"
        y2={i % 5 ? 22 : 33}
        stroke="currentColor"
        opacity={i % 5 ? 0.54 : 1}
        stroke-width="4"
        transform={"rotate(" + (i * 6 + progress * 30) + " 240 240)"}
      />
    {/each}
    <circle
      cx="240"
      cy="240"
      r="193"
      stroke="currentColor"
      fill="none"
      pathLength="1"
      stroke-width="10"
      stroke-dasharray="1"
      stroke-dashoffset={elapsed / duration(n)}
      transform="rotate(-90 240 240)"
    />
    <text
      text-anchor="middle"
      x="240"
      y="255"
      font-size="104"
      fill="white"
      font-family="Barlow Condensed"
    >
      {clock(duration(n) - Math.floor(elapsed))}
    </text>
    <text text-anchor="middle" x="240" y="310" font-size="24" fill="currentColor">
      {elapsed ? segment : "Total time"}
    </text>
  </svg>
{:else if id === "desk"}
  <div class="cards">
    <b>{values[0]} / Sprint 01</b>
    {#each sorted as k (k)}
      <div
        animate:flip={{ duration: quiet ? 0 : 560 }}
        class="task"
        style:transform={"translateX(" + (quiet ? 0 : 5 * Math.sin(progress + k)) + "%)"}
        style:background={["#cec8ff", "#ffbf84", "#c4edad"][k]}
      >
        <small>0{k + 1} / {values[k + 1]}</small>
        <strong>{["Design", "Build", "Review"][k]}</strong>
        <i style:width={Math.min(100, (n[k + 1] / n[4]) * 100) + "%"}></i>
      </div>
    {/each}
  </div>
{:else if id === "courts"}
  <svg viewBox="0 0 500 450" aria-label="Half court tactics">
    <g fill="none" stroke="#ffebcc" opacity=".6" stroke-width="3">
      <rect x="18" y="16" width="464" height="410" />
      <path d="M170 16V184H330V16 M47 16V111 A208 208 0 0 0 453 111 V16 M211 54H289" />
      <circle cx="250" cy="184" r="57" />
      <circle cx="250" cy="66" r="12" />
    </g>
    <g transform={selected[4] ? "translate(500 0) scale(-1 1)" : ""}>
      {#each poses[selected[0]] as point, i (i)}
        {@render player(point, i)}
      {/each}
    </g>
  </svg>
{:else if id === "garden"}
  <div class="bed" style:--cols={n[1]} style:rotate={(quiet ? 0 : Math.sin(progress) * 5) + "deg"}>
    {#each Array(n[0] * n[1]) as _, i (i)}
      <div
        style:transform={
          "scale(" +
          (quiet
            ? 1
            : 1 -
              0.2 *
                Math.sin(progress * Math.PI + i * 0.3) ** 2 *
                Math.sin(progress * Math.PI) ** 2) +
          ")"
        }
      >
        {#if
          (selected[4] === 0
            ? Math.floor(i / n[1])
            : selected[4] === 1
              ? i % n[1]
              : Math.floor(i / n[1]) + (i % n[1])) % 2
        }
          <span style:color={["#cfffc5", "#92c879", "#e8d5ff"][selected[3]]}>
            {["✼", "✿", "❋"][selected[3]]}
          </span>
        {:else}
          <span style:color={["#ffad57", "#e2dc64", "#ff7484"][selected[2]]}>
            {["✸", "✥", "●"][selected[2]]}
          </span>
        {/if}
      </div>
    {/each}
  </div>
{:else}
  <div
    class="book"
    style:--stock={["#efebcf", "#fafafa", "#ffd7cb"][selected[3]]}
    style:--jacket={["#203dcc", "#c93d2c", "#244d39"][selected[2]]}
    style:transform={"rotateY(" + (-19 + Math.sin(progress) * 12) + "deg) rotateZ(-6deg)"}
    style:box-shadow={n[4] / 13 + "px 3px 0 var(--stock), 4cqw 6cqw 7cqw #0005"}
  >
    <div class="page">
      {values[0]}
      <hr />
      Folio {values[1]}<br />{values[4]} pages
    </div>
    <div
      class="jacket"
      style:transform={"rotateY(" + -110 * Math.sin(Math.PI * progress) ** 2 + "deg)"}
    >
      <small>FOLIO / {values[1]}</small>
      <strong>{values[0]}</strong>
      <i>✳</i>
      <small>{values[4]} pp.</small>
    </div>
  </div>
{/if}
{#snippet player(point: number[], i: number)}
  <g
    transform={
      "translate(" + ((point[0] - 250) * (0.82 + selected[3] * 0.18) + 250) + " " + point[1] + ")"
    }
  >
    {#if i === 1 || i === 3}
      <path
        d={
          "M0 0 Q28 85 " +
          ((i === 1 ? tips[selected[1]][0] : 250) - point[0]) +
          " " +
          ((i === 1 ? tips[selected[1]][1] : 110 + selected[2] * 126) - point[1])
        }
        stroke="currentColor"
        fill="none"
        stroke-width="4"
        stroke-dasharray="8 6"
      />
    {/if}
    {#if i === 1 || i === 3}
      <circle
        r="17"
        fill={i === 1 ? "#ff6b36" : "currentColor"}
        cx={
          56 * (1 - elapsed) * elapsed +
          ((i === 1 ? tips[selected[1]][0] : 250) - point[0]) * elapsed ** 2
        }
        cy={
          170 * (1 - elapsed) * elapsed +
          ((i === 1 ? tips[selected[1]][1] : 110 + selected[2] * 126) - point[1]) * elapsed ** 2
        }
      />
    {:else}
      <circle r="17" fill="#fff" />
    {/if}
  </g>
{/snippet}

<style>
  .storage,
  .pass,
  .blocks,
  .days,
  .seed {
    width: 86%;
    display: grid;
    gap: 3cqw;
    align-content: center;
    font: 4cqw var(--mono);
  }
  .storage b,
  .pass strong,
  .blocks b,
  .days b {
    font: 600 9cqw/1 "Space Grotesk";
    letter-spacing: -0.05em;
  }
  .storage div {
    border: 2px solid currentColor;
    height: 40cqw;
    padding: 4px;
    background: linear-gradient(90deg, currentColor var(--charge), transparent var(--charge));
  }
  .panels {
    transform: rotateX(38deg) rotateZ(-20deg);
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1cqw;
    width: 85%;
  }
  .panels div {
    height: 23cqw;
    background:
      repeating-linear-gradient(90deg, transparent 0 3cqw, #bbff8445 3cqw 3.3cqw),
      linear-gradient(45deg, #17664b, #112519);
    border: 2px solid;
  }
  .pass {
    padding: 6cqw;
    color: var(--ink);
    background: var(--accent);
    transform: rotate(-5deg);
    box-shadow: 2cqw 2cqw 0 #fff;
  }
  .barcode {
    height: 12cqw;
    background: repeating-linear-gradient(
      90deg,
      currentColor 0 1cqw,
      transparent 1cqw 2cqw,
      currentColor 2cqw 2.4cqw,
      transparent 2.4cqw 3cqw
    );
  }
  .blocks {
    gap: 1.2cqw;
  }
  .blocks div {
    background: linear-gradient(90deg, currentColor var(--length), #fff4 var(--length));
    font: 3cqw/1.8 var(--mono);
    text-indent: 3cqw;
    -webkit-text-fill-color: var(--ink);
  }
  .days {
    color: var(--ink);
  }
  .days > div {
    display: flex;
    gap: 1cqw;
  }
  .days > div > div {
    width: 13cqw;
    height: 13cqw;
    display: grid;
    place-items: center;
    border-radius: 2cqw;
  }
  .seed {
    width: 58%;
    text-align: center;
    background: var(--accent);
    color: var(--ink);
    height: 73cqw;
    transform: rotate(8deg);
    box-shadow: 2cqw 2cqw #1116;
  }
  .seed span {
    font: 39cqw/1 Arial;
  }
  .stocks {
    display: grid;
    place-items: center;
  }
  .stocks > div {
    position: absolute;
    bottom: 9cqw;
    transform-origin: center bottom;
    width: 40cqw;
    height: 69cqw;
    box-shadow: 0 1cqw 3cqw #0004;
    padding: 3cqw;
    font-size: 7cqw;
    color: var(--accent);
    transition: translate 0.5s;
  }
  svg {
    width: 100%;
    display: block;
    overflow: visible;
  }
  .energy {
    width: 96%;
    position: relative;
    font: 18px var(--mono);
  }
  .energy strong {
    position: absolute;
    top: 0;
    left: 0;
    font: 600 10cqw/1 "Space Grotesk";
    letter-spacing: -0.07em;
    color: white;
  }
  .energy small {
    font-size: 2.7cqw;
    letter-spacing: 0.2em;
  }
  .box {
    position: relative;
    transform-style: preserve-3d;
    display: grid;
    place-items: center;
  }
  .box div {
    position: absolute;
    width: var(--w);
    height: var(--h);
    background: var(--board);
    color: var(--ink);
    display: grid;
    place-items: center;
    font: 600 5cqw "Space Grotesk";
    border: 1px solid #2223;
  }
  .front {
    transform: translateZ(calc(var(--d) / 2));
  }
  .back {
    transform: rotateY(180deg) translateZ(calc(var(--d) / 2));
  }
  .box .left,
  .box .right {
    width: var(--d);
    filter: brightness(0.78);
  }
  .left {
    transform: rotateY(-90deg) translateZ(calc(var(--w) / 2));
  }
  .right {
    transform: rotateY(90deg) translateZ(calc(var(--w) / 2));
  }
  .box .top,
  .box .bottom {
    height: var(--d);
    background:
      linear-gradient(transparent 40%, var(--tape) 40% 60%, transparent 60%), var(--board);
    filter: brightness(1.1);
  }
  .top {
    transform: rotateX(90deg) translateZ(calc(var(--h) / 2));
  }
  .bottom {
    transform: rotateX(-90deg) translateZ(calc(var(--h) / 2));
  }
  .cards {
    width: 90%;
    display: grid;
    gap: 2cqw;
  }
  .cards b {
    color: var(--ink);
    font: 3.3cqw var(--mono);
  }
  .task {
    display: grid;
    gap: 1cqw;
    border-radius: 3cqw;
    padding: 3cqw 5cqw;
    color: var(--ink);
    font-size: 4cqw;
  }
  .task strong {
    font: 600 7cqw "Space Grotesk";
  }
  .task i {
    background: currentColor;
    height: 1cqw;
  }
  .bed {
    width: 92%;
    display: grid;
    grid-template-columns: repeat(var(--cols), 1fr);
    gap: 1.2cqw;
  }
  .bed div {
    display: grid;
    place-items: center;
    background: #ffffff14;
    border-radius: 20%;
    height: 14cqw;
    font: 14cqw/1 Arial;
  }
  .book {
    position: relative;
    width: 61%;
    height: 84%;
    background: var(--stock);
    transform-style: preserve-3d;
  }
  .page {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    color: #19150e;
    text-align: center;
    font: 4cqw "Bodoni Moda";
    overflow-wrap: anywhere;
  }
  .jacket {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    padding: 5cqw;
    background: var(--jacket);
    transform-origin: left;
    color: var(--stock);
    box-shadow: inset 2cqw 0 3cqw #0003;
  }
  .jacket strong {
    font: 9cqw/1 "Bodoni Moda";
    overflow-wrap: anywhere;
    max-width: 100%;
  }
  .jacket small {
    font: 3cqw var(--mono);
  }
  .jacket i {
    font: 26cqw/1 Arial;
  }
</style>
