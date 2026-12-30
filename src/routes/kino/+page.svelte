<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Kino from "#lib/kino/Kino.svelte";
</script>

<Kino replace={(path) => void goto(path, { state: page.state, shallow: true, replace: true })} />
