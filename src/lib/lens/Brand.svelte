<script lang="ts">
  let { href = "/lens/" }: { href?: string } = $props();
</script>

<a class="lens-brand" {href} aria-label="Lens gallery" data-sveltekit-reload>
  <svg viewBox="-18 -18 36 36" width="32" height="32" fill="currentColor" aria-hidden="true">
    {#each Array(8) as _, i}
      <path d="M-2-17Q5-17 9-14L1-6L-9-6Z" transform={"rotate(" + i * 45 + ")"} />
    {/each}
  </svg>Lens
</a>
