<script lang="ts">
  import { onNavigate } from "$app/navigation";
  import { editions } from "#lib/catalog";
  import Stage from "#lib/Stage.svelte";
  import House from "../../../scenes/House.svelte";
  import Driver from "../../../scenes/Driver.svelte";
  import Ocean from "../../../scenes/Ocean.svelte";
  import Alpine from "../../../scenes/Alpine.svelte";
  import Agency from "../../../scenes/Agency.svelte";
  import Perfume from "../../../scenes/Perfume.svelte";
  import Light from "../../../scenes/Light.svelte";
  import Savings from "../../../scenes/Savings.svelte";
  import "#lib/base.css";
  import Editorial from "../../../scenes/Editorial.svelte";
  import Studio from "../../../scenes/Studio.svelte";
  import Workshop from "../../../scenes/Workshop.svelte";
  import Showcase from "../../../scenes/Showcase.svelte";
  import Closing from "../../../scenes/Closing.svelte";
  let switching: ViewTransition | undefined;
  onNavigate((navigation) => {
    switching?.skipTransition();
    if (
      navigation.willUnload ||
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector(".stage.quiet")
    )
      return;
    return new Promise<void>((resolve) => {
      switching = document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
      void switching.ready.catch(() => resolve());
    });
  });
  let { data }: { data: { id: number } } = $props();
  const site = $derived(editions[data.id]);
  const Story = $derived([House, Driver, Ocean, Alpine, Agency, Perfume, Light, Savings][data.id]);
</script>

<svelte:head>
  <title>{site.name} — {site.subject}</title>
  <meta name="description" content={site.chapters.join(" · ")} />
  {#if site.image}<link rel="preload" as="image" href={"/images/" + site.image + ".webp"} />{/if}
</svelte:head>
{#key site.slug}
  <Stage {site}>
    {#snippet children(progress, go)}
      {#if "collection" in site}
        <Showcase {site} {go} {progress} />
      {:else if "family" in site}
        {#if site.family === "Editorial"}
          <Editorial {site} {go} {progress} />
        {:else if site.family === "Studios"}
          <Studio {site} {go} {progress} />
        {:else}
          <Workshop {site} {go} {progress} />
        {/if}
        <Closing {site} {go} />
      {:else}
        <Story {progress} {go} />
      {/if}
    {/snippet}
  </Stage>
{/key}
