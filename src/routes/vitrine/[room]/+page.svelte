<script lang="ts">
  import FilmGallery from "#lib/FilmGallery.svelte";
  import * as catalog from "#lib/vitrine/catalog";
  let { data }: { data: { r: number } } = $props();
</script>

<FilmGallery
  {catalog}
  {data}
  path="/vitrine/"
  label="Vitrine"
  intro="turn a piece in the light and compose a triptych"
/>
