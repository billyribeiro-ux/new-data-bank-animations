<script lang="ts">
  import { sites } from "#lib/flagships/catalog";
  import Site from "#lib/flagships/Site.svelte";
  let { data }: { data: { id: number; solo: number } } = $props();
  const s = $derived(sites[data.id]);
</script>

<svelte:head>
  <title>{s.name} — {s.chapters[data.solo]?.title ?? s.subject}</title>
  <meta name="description" content={s.copy} />
</svelte:head>
{#key s.slug + data.solo}<Site {s} solo={data.solo} />{/key}
