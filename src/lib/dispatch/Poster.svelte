<script lang="ts">
  import type { Site } from "./catalog";
  let { site, amount = 45 }: { site: Site; amount?: number } = $props();
  const id = $derived(site.id + 1);
  const kind = $derived((site.field.index + site.m) % 6);
</script>

<svg
  class="poster-art"
  viewBox="-200 -200 400 400"
  role="img"
  aria-label={site.name + " motion study"}
  stroke="currentColor"
  fill="none"
>
  <g class="orbit">
    {#each Array(34) as _, j}
      {#if kind === 0}
        <ellipse
          rx={58 + amount * 0.65}
          ry={33 + j * 2}
          cx={48 + site.j * 2}
          transform={"rotate(" + ((j * 360) / 34 + id * 3) + ")"}
        />
      {:else if kind === 1}
        <rect
          x={-162 + j * 4}
          y={-162 + j * 4}
          width={324 - j * 8}
          height={324 - j * 8}
          transform={"rotate(" + (j * amount * 0.095 + id) + ")"}
        />
      {:else if kind === 2}
        <circle
          cx={Math.sin(j * 0.17 + id) * amount}
          cy={Math.cos(j * 0.24 + id) * 32}
          r={12 + j * 3.2}
        />
      {:else if kind === 3}
        <path
          stroke-width={1 + (j % 4)}
          d={
            "M-170 " +
            (j * 9 - 144) +
            " Q0 " +
            Math.sin(j * 0.23 + id) * amount * 3 +
            " 170 " +
            (146 - j * 9)
          }
        />
      {:else if kind === 4}
        <path
          transform={"rotate(" + (j * 360) / 34 + ")"}
          fill="currentColor"
          d={"M0 10 L" + (10 + amount / 9) + " 142 L0 " + (160 + Math.cos(j * 3 + id) * 20) + "Z"}
        />
      {:else}
        <ellipse
          transform={"rotate(" + (amount + id) + ")"}
          rx={Math.sqrt(1 - ((j - 17) / 18) ** 2) * 150}
          cy={j * 8 - 136}
          ry={10 + amount * 0.35}
        />
      {/if}
    {/each}
  </g>
</svg>
