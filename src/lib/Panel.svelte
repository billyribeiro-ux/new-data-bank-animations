<script lang="ts">
  import { getContext, type Snippet } from "svelte";
  import { compose } from "../../transitions/stage";
  import type { Cut, Edition } from "./catalog";
  let {
    index,
    children,
    design = "",
  }: { index: number; children: Snippet; design?: string } = $props();
  const stage = getContext<{ position: number; reduced: boolean; cut: Cut; site: Edition }>(
    "stage",
  );
  let distance = $derived(index - stage.position);
</script>

<section
  class={"panel " + design}
  inert={Math.round(stage.position) !== index}
  aria-label={stage.site.chapters[index]}
  style={compose(stage.cut, distance, stage.reduced)}
  style:--offset={distance}
  style:--distance={Math.abs(distance)}
>
  {@render children()}
</section>
