<script lang="ts">
  import { edition } from "#lib/overture/catalog";
  import Story from "#lib/overture/Story.svelte";
  let { data }: { data: { id: number } } = $props();
  const s = $derived(edition(data.id));
</script>

<svelte:head>
  <title>{s.heading} · Overture</title>
  <meta name="description" content={s.topic.story + " " + s.program.description} />
</svelte:head>
{#key s.slug}<Story {s} />{/key}
