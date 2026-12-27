<script lang="ts">
  import FilmGallery from "#lib/FilmGallery.svelte";
  import * as catalog from "#lib/nocturne/catalog";
  let { data }: { data: { r: number } } = $props();
</script>

<FilmGallery
  {catalog}
  {data}
  path="/nocturne/"
  label="Nocturne"
  intro="direct a light study and save a triptych"
/>
