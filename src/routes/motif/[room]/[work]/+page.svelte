<script lang="ts">
  import "#lib/base.css";
  import { page } from "$app/state";
  import { browser } from "$app/environment";
  import { read, edition } from "#lib/motif/catalog";
  import { selected } from "#lib/isolated";
  import Studio from "#lib/motif/Studio.svelte";
  let { data }: { data: { r: number; d: number } } = $props();
  const q = $derived(browser ? page.url.searchParams : new URLSearchParams());
  const site = $derived(edition(data.r, read(data.r, data.d, q)));
  const pin = $derived(selected(q, site.room.labels.length));
</script>

<svelte:head>
  <title>{site.title} — Motif</title>
</svelte:head>
{#key data.r + ":" + site.id + ":" + pin}<Studio {site} {pin} />{/key}
