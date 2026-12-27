<script lang="ts">
  import FilmGallery from "#lib/FilmGallery.svelte";
  import * as catalog from "#lib/wildlight/catalog";
  let { data }: { data: { r: number } } = $props();
</script>

<FilmGallery
  {catalog}
  {data}
  path="/wildlight/"
  label="Wildlight"
  intro="cross a landscape and build a three-frame travelogue"
/>
