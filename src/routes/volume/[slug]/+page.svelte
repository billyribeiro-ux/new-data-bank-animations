<script lang="ts">
  import { collection } from "#lib/editions/volume";
  import type { Factory } from "#lib/editions/catalog";
  const factory: Factory = async (canvas) =>
    (await import("#lib/editions/machines")).volume(canvas);
  import Story from "#lib/editions/Story.svelte";
  let { data }: { data: { id: number } } = $props();
</script>

{#key data.id}<Story c={collection} id={data.id} {factory} />{/key}
