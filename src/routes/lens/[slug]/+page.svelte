<script lang="ts">
  import Film from "#lib/lens/Film.svelte";
  import { sites } from "#lib/lens/editorial/index.ts";
  let { data }: { data: { id: number } } = $props();
</script>

{#key data.id}<Film s={sites[data.id]} />{/key}
