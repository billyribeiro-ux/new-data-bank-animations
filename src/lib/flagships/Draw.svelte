<script lang="ts">
  import { type Site, type Plan } from "./catalog";
  import { save } from "./files";
  let { s, plan = $bindable() }: { s: Site; plan: Plan } = $props();
  let active = false,
    stroke = $state("");
  function dot(e: PointerEvent) {
    const b = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    return (
      Math.round((800 * (e.clientX - b.left)) / b.width) +
      "," +
      Math.round((360 * (e.clientY - b.top)) / b.height)
    );
  }
  function start(e: PointerEvent) {
    if (!e.isPrimary || plan.drawing.length >= 30) return;
    (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    stroke = dot(e);
    active = true;
  }
  function move(e: PointerEvent) {
    if (active && e.isPrimary && stroke.length < 5940) stroke += " " + dot(e);
  }
  function end() {
    if (!active) return;
    if (stroke.includes(" ")) plan.drawing = [...plan.drawing, stroke];
    stroke = "";
    active = false;
  }
  function exportSVG() {
    const paths = plan.drawing
      .map(
        (line, i) =>
          '<polyline pathLength="1" style="animation-delay:' +
          i * 0.4 +
          's" points="' +
          line +
          '"/>',
      )
      .join("");
    save(
      s.slug + ".svg",
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" stroke="' +
        s.color +
        '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><style>@media(prefers-reduced-motion:no-preference){polyline{stroke-dasharray:1;animation:pen .5s both}@keyframes pen{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}}</style>' +
        paths +
        "</svg>",
      "image/svg+xml",
    );
  }
</script>

<svg
  class="sf-paper"
  viewBox="0 0 800 360"
  preserveAspectRatio="none"
  role="img"
  aria-label="Sketch pad"
  stroke="currentColor"
  stroke-width="5"
  fill="none"
  stroke-linecap="round"
  onpointerdown={start}
  onpointermove={move}
  onpointerup={end}
  onpointercancel={end}
>
  {#each [...plan.drawing, stroke] as points}<polyline {points} />{/each}
</svg>
<div class="sf-set">
  <button
    onclick={() => (plan.drawing = plan.drawing.slice(0, -1))}
    disabled={!plan.drawing.length}
  >
    Undo
  </button><button onclick={exportSVG} disabled={!plan.drawing.length}>Animate SVG ↓</button>
</div>
