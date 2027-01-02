<script lang="ts">
  import { day, stocks, inks, type Job } from "./press";
  let {
    job,
    black = false,
    missing = false,
  }: { job: Job; black?: boolean; missing?: boolean } = $props();
  const stock = $derived(stocks[job.stock][1]);
  const spot = $derived(black ? stock : inks[job.ink][1]);
  const ink = "#191915";
  const first = $derived(job.top * 2.65);
  const length = $derived(389 + job.width * 1.08);
  const axis = $derived('"wght" ' + job.weight + ', "wdth" ' + job.width + ', "opsz" 86');
  const burst = Array.from({ length: 60 }, (_, i) => {
    const radius = i % 2 ? 96 : 113;
    return [Math.sin((i * Math.PI) / 30) * radius, Math.cos((i * Math.PI) / 30) * radius].join(",");
  }).join(" ");
</script>

<svg
  viewBox="0 0 600 840"
  class="bill"
  font-family="Broad,Arial,sans-serif"
  font-weight="790"
  fill={ink}
  aria-label={job.first + " " + job.last + ", " + job.place + ", " + day(job.date)}
  role="img"
  style="isolation:isolate"
>
  <rect width="600" height="840" fill={black ? "#f8f5e9" : stock} />
  <path d="M21 42H579 M21 720H579 M21 799H579" stroke={ink} stroke-width="3" />
  <g font-size="19" letter-spacing="1">
    <text x="21" y="30">LIVE IN CONCERT</text>
    <text x="579" y="30" text-anchor="end">DOORS {job.time || "TBC"}</text>
    {#each Array(7) as _, i}
      <circle cx={246 + i * 18} cy="23" r="6.5" fill={i > 3 ? spot : ink} />
    {/each}
  </g>
  {#each [job.first, job.last] as word, i}
    {const height = $derived(i === 0 ? first : 265 - first)}
    {const bottom = $derived(i === 0 ? first + 52 : 326)}
    <g text-anchor="middle" font-size={height * 1.37} style:font-variation-settings={axis}>
      {#if !black}
        <text
          x={300 + job.offset}
          y={bottom + 5}
          textLength={length}
          lengthAdjust="spacingAndGlyphs"
          fill={spot}
        >
          {word.trim().toUpperCase() || "TBC"}
        </text>
      {/if}
      <text x="300" y={bottom} textLength={length} lengthAdjust="spacingAndGlyphs">
        {word.trim().toUpperCase() || "TBC"}
      </text>
    </g>
  {/each}
  <svg x="0" y="341" viewBox="0 0 600 366" width="600" height="366" overflow="hidden">
    <g transform={"translate(300,183) scale(" + job.zoom / 100 + ") translate(-300,-183)"}>
      {#if job.plate === 0 && !missing}
        {#if !black}
          <polygon
            points={burst}
            transform={"translate(" + (404 + job.offset) + ",130) scale(1.45)"}
            fill={spot}
          />
        {/if}
        <image
          href="/broadsheet/brass.webp"
          width="600"
          height="366"
          preserveAspectRatio="xMidYMid slice"
          style="mix-blend-mode:multiply"
        />
      {:else if job.plate === 1}
        {#if !black}<circle cx={246 + job.offset} cy="180" r="157" fill={spot} />{/if}
        {#each Array(26) as _, i}
          <ellipse
            cx="305"
            cy="183"
            rx="267"
            ry="88"
            fill="none"
            stroke={ink}
            stroke-width="5"
            transform={"rotate(" + (i * 3.2 - 40) + ",305,183)"}
          />
        {/each}
      {:else}
        {#if !black}<circle cx={420 + job.offset} cy="135" r="128" fill={spot} />{/if}
        {#each Array(17) as _, i}
          <path
            d={
              "M-5 " +
              (50 + i * 17) +
              " Q150 " +
              (-40 + i * 17) +
              " 300 " +
              (81 + i * 17) +
              " T605 " +
              (63 + i * 17)
            }
            stroke={ink}
            stroke-width={6 + i * 0.55}
            fill="none"
          />
        {/each}
      {/if}
    </g>
  </svg>
  <text
    x="19"
    y="787"
    textLength="558"
    lengthAdjust="spacingAndGlyphs"
    font-size="77"
    font-weight="940"
  >
    {job.place.trim().toUpperCase() || "TBC"}
  </text>
  <text x="21" y="826" font-size="23" textLength="253" lengthAdjust="spacingAndGlyphs">
    {day(job.date)}
  </text>
  <text
    x="579"
    y="826"
    font-size="23"
    text-anchor="end"
    textLength="230"
    lengthAdjust="spacingAndGlyphs"
  >
    {job.city.trim().toUpperCase() || "TBC"}
  </text>
</svg>
