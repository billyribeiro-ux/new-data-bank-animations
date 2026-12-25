<script lang="ts">
  import "#lib/base.css";
  import Book from "#lib/atlas/Book.svelte";
  import { catalog } from "#lib/atlas/books";
  let { data }: { data: { id: number } } = $props();
</script>

<svelte:head>
  <title>{catalog[data.id].title} — Atlas</title>
</svelte:head>
{#key data.id}<Book book={catalog[data.id]} />{/key}
