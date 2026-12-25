<script lang="ts">
  import "#lib/base.css";
  import { edition } from "#lib/relief/catalog";
  import Expedition from "#lib/relief/Expedition.svelte";
  let { data }: { data: { id: number } } = $props();
  const site = $derived(edition(data.id));
</script>

<svelte:head>
  <title>{site.title} — Relief</title>
  <meta name="description" content={site.place.description + " " + site.route.brief} />
</svelte:head>
{#key site.id}<Expedition {site} />{/key}
