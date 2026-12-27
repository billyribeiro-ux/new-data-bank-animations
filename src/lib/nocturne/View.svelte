<script lang="ts">
  import FilmCanvas from "../FilmCanvas.svelte";
  import { paint, type Frame } from "./render";
  let { frame }: { frame: Frame } = $props();
</script>

<FilmCanvas {frame} {paint} />
