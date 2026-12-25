<script lang="ts">
  import "#lib/base.css";
  import { page } from "$app/state";
  import { browser } from "$app/environment";
  import { read, edition, labels } from "#lib/line/atlas";
  import { selected } from "#lib/isolated";
  import Ride from "#lib/line/Ride.svelte";
  let { data }: { data: { d: number } } = $props();
  const q = $derived(browser ? page.url.searchParams : new URLSearchParams());
  const site = $derived(edition(read(data.d, q)));
  const pin = $derived(selected(q, labels.length));
</script>

<svelte:head>
  <title>{site.title} — Nightline</title>
</svelte:head>
{#key site.id + ":" + pin}<Ride {site} {pin} />{/key}
