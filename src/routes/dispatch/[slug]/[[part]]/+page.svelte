<script lang="ts">
  import { sites } from "#lib/dispatch/catalog";
  import Reader from "#lib/dispatch/Reader.svelte";
  let { data }: { data: { id: number; part: number } } = $props();
  const site = $derived(sites[data.id]);
</script>

<svelte:head>
  <title>{site.name} · {site.chapters[data.part]?.label ?? site.topic.subject}</title>
  <meta
    name="description"
    content={site.format.tag + " " + site.topic.subject + ". " + site.field.brief}
  />
</svelte:head>
{#key site.slug + data.part}<Reader {site} solo={data.part} />{/key}
