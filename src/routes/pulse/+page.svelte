<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Pulse from "#lib/pulse/Pulse.svelte";
</script>

<Pulse replace={(path) => void goto(path, { state: page.state, shallow: true, replace: true })} />
