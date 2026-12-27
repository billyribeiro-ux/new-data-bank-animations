<script lang="ts">
  import FilmGallery from "#lib/FilmGallery.svelte";
  import * as catalog from "#lib/overdrive/catalog";
  let { data }: { data: { r: number } } = $props();
</script>

<FilmGallery
  {catalog}
  {data}
  path="/overdrive/"
  label="Overdrive"
  intro="choose a course and direct a race sequence"
/>
