<script lang="ts">
  import { edition, intro, total } from "#lib/meridian/catalog";
  import Story from "#lib/overture/Story.svelte";
  import Lab from "#lib/meridian/Lab.svelte";
  import "#lib/meridian/style.css";
  let { data }: { data: { id: number } } = $props();
  const s = $derived(edition(data.id));
</script>

<svelte:head>
  <title>{s.heading} · Meridian</title>
  <meta name="description" content={s.topic.story + " " + s.program.description} />
</svelte:head>
{#key s.slug}
  <Story {s} nextSite={intro((s.id + 37117) % total)} librarySize={total}>
    {#snippet extra(role, progress, quiet)}<Lab {s} {role} {progress} {quiet} />{/snippet}
  </Story>
{/key}
