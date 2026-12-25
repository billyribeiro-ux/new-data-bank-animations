<script lang="ts">
  import "#lib/base.css";
  import { page } from "$app/state";
  import { browser } from "$app/environment";
  import { read, edition, chapters } from "#lib/pleat/collection";
  import { selected } from "#lib/isolated";
  import Show from "#lib/pleat/Show.svelte";
  let { data }: { data: { d: number } } = $props();
  const search = $derived(browser ? page.url.searchParams : new URLSearchParams());
  const site = $derived(edition(read(data.d, search)));
  const pin = $derived(selected(search, chapters.length));
</script>

<svelte:head>
  <title>{site.title} — Pleat</title>
</svelte:head>
{#key site.id + ":" + pin}<Show {site} {pin} />{/key}
