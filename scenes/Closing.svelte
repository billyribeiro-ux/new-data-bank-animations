<script lang="ts">
  import { editions, address } from "#lib/catalog";
  import type { Addition } from "./editions";
  import Panel from "#lib/Panel.svelte";
  let { site, go }: { site: Addition; go: (i: number) => void } = $props();
  const next = $derived(editions[(editions.indexOf(site) + 1) % editions.length]);
</script>

<Panel index={8} design="closing">
  <div class="end" role="contentinfo" aria-label={site.name + " footer"}>
    <div class="eyebrow">{site.subject} &nbsp; / &nbsp; {site.chapters[8]}</div>
    <h2>{site.name}<i>{site.mark}</i></h2>
    <div class="links">
      {#each site.chapters.slice(0, 8) as title, i (title)}
        <button onclick={() => go(i)}><small>0{i + 1}</small>{title}</button>
      {/each}
    </div>
    <div class="bottom">
      <span>© 2026 {site.name}</span><a href={address(next)}>Explore {next.name} ↗</a>
    </div>
  </div>
</Panel>

<style>
  :global(.panel.closing) {
    background: var(--ink);
    color: var(--accent);
    z-index: 4;
  }
  .end {
    height: 100%;
    padding: var(--head) var(--g) var(--foot);
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
  }
  h2 {
    font-size: clamp(52px, min(16vw, 25dvh), 340px);
    letter-spacing: -0.07em;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transform: translateX(calc(var(--offset) * 14vw));
  }
  i {
    font: normal 0.64em Arial;
    transform: rotate(calc(var(--offset) * 160deg));
  }
  .links {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0 3vw;
  }
  button {
    display: flex;
    gap: 1vw;
    align-items: center;
    text-align: left;
    border-top: 1px solid color-mix(in srgb, currentColor 42%, transparent);
    font-size: clamp(13px, 1.6vw, 26px);
    height: 6dvh;
  }
  small {
    font: 11px var(--mono);
    opacity: 0.7;
  }
  .bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: clamp(12px, 1.2vw, 18px);
  }
  @media (min-width: 720px) {
    .links {
      grid-template-columns: repeat(4, 1fr);
    }
    button {
      height: 9dvh;
    }
  }
  @media (hover: hover) and (pointer: fine) {
    button:hover,
    a:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
  }
</style>
