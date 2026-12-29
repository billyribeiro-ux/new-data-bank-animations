<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Forma from "#lib/forma/Forma.svelte";
</script>

<Forma replace={(path) => void goto(path, { state: page.state, shallow: true, replace: true })} />
