<script lang="ts">
  import { type Plan } from "./catalog";
  import { download } from "./exports";
  let { plan = $bindable(), slug }: { plan: Plan; slug: string } = $props();
  let pencil = $state("");
  function point(e: PointerEvent) {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    return (
      Math.round(((e.clientX - r.x) * 800) / r.width) +
      "," +
      Math.round(((e.clientY - r.y) * 360) / r.height)
    );
  }
  function start(e: PointerEvent) {
    if (!e.isPrimary || plan.strokes.length >= 24) return;
    (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    pencil = point(e);
  }
  function move(e: PointerEvent) {
    if (pencil && e.isPrimary && pencil.length < 5950) pencil += " " + point(e);
  }
  function end() {
    if (pencil.includes(" ")) plan.strokes.push(pencil);
    pencil = "";
  }
  function save() {
    download(
      slug + ".svg",
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" stroke="#191919" stroke-width="4" fill="none"><style>@media(prefers-reduced-motion:no-preference){polyline{stroke-dasharray:1;animation:ink 1s both}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}}</style>' +
        plan.strokes
          .map(
            (x, i) =>
              '<polyline pathLength="1" style="animation-delay:' +
              i * 0.5 +
              's" points="' +
              x +
              '"/>',
          )
          .join("") +
        "</svg>",
      "image/svg+xml",
    );
  }
</script>

<p>Draw a gesture to layer over your print.</p>
<svg
  role="img"
  aria-label="Drawing area"
  class="ov-pad"
  viewBox="0 0 800 360"
  preserveAspectRatio="none"
  stroke="currentColor"
  stroke-width="5"
  fill="none"
  stroke-linecap="round"
  onpointerdown={start}
  onpointermove={move}
  onpointerup={end}
  onpointercancel={end}
>
  {#each [...plan.strokes, pencil] as points}<polyline {points} />{/each}
</svg>
<div class="ov-row">
  <button disabled={!plan.strokes.length} onclick={() => plan.strokes.pop()}>Undo</button><button
    disabled={!plan.strokes.length}
    onclick={save}
  >
    Animated SVG ↓
  </button>
</div>
