<script lang="ts">
  import Player from "#lib/duet/Player.svelte";
  import { sites } from "#lib/duet/catalog";
  let { data }: { data: { id: number } } = $props();
</script>

{#key data.id}<Player s={sites[data.id]} />{/key}
