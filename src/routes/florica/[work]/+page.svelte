<script lang="ts">
  import "#lib/base.css";
  import { page } from "$app/state";
  import { browser } from "$app/environment";
  import { read, edition, labels } from "#lib/florica/catalog";
  import { selected } from "#lib/isolated";
  import Studio from "#lib/florica/Studio.svelte";
  let { data }: { data: { d: number } } = $props();
  const q = $derived(browser ? page.url.searchParams : new URLSearchParams());
  const site = $derived(edition(read(data.d, q)));
  const pin = $derived(selected(q, labels.length));
</script>

<svelte:head>
  <title>{site.title} — Florica</title>
</svelte:head>
{#key site.id + ":" + pin}<Studio {site} {pin} />{/key}
