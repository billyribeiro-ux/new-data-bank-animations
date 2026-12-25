<script lang="ts">
  import "#lib/base.css";
  import Theatre from "#lib/cinema/Theatre.svelte";
  import { select } from "#lib/cinema/catalog";
  let { data }: { data: { id: number } } = $props();
  const site = $derived(select(data.id));
</script>

<svelte:head>
  <title>{site.title} — Kinoscope</title>
  <meta name="description" content={site.story.pitch} />
</svelte:head>
{#key site.id}<Theatre {site} />{/key}
