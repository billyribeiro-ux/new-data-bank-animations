<script lang="ts">
  import FilmGallery from "#lib/FilmGallery.svelte";
  import * as catalog from "#lib/cutaway/catalog";
  let { data }: { data: { r: number } } = $props();
</script>

<FilmGallery
  {catalog}
  {data}
  path="/cutaway/"
  label="Cutaway"
  intro="visit a model and design a presentation board"
/>
