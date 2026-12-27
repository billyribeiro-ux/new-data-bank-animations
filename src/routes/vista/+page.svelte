<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Vista from "#lib/vista/Vista.svelte";
</script>

<Vista
  changeAddress={(path) => void goto(path, { state: page.state, shallow: true, replace: true })}
/>
