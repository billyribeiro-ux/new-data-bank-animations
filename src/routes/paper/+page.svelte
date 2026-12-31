<script lang="ts">
  import { collection } from "#lib/editions/paper";
  import type { Factory } from "#lib/editions/catalog";
  const factory: Factory = async (canvas) =>
    (await import("#lib/editions/landscapes")).paper(canvas);
  import Gallery from "#lib/editions/Gallery.svelte";
</script>

<Gallery c={collection} {factory} />
