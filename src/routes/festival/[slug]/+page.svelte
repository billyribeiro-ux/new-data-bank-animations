<script lang="ts">
  import Feature from "#lib/festival/Feature.svelte";
  import { subjects } from "#lib/festival/catalog";
  let { data }: { data: { id: number } } = $props();
</script>

{#key data.id}<Feature site={subjects[data.id]} />{/key}
