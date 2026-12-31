<script lang="ts">
  import { collection } from "#lib/editions/volume";
  import type { Factory } from "#lib/editions/catalog";
  const factory: Factory = async (canvas) =>
    (await import("#lib/editions/machines")).volume(canvas);
  import Gallery from "#lib/editions/Gallery.svelte";
</script>

<Gallery c={collection} {factory} />
