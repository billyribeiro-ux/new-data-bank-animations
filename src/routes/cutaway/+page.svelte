<script lang="ts">
  import "#lib/base.css";
  import { worlds, two } from "#lib/cutaway/catalog";
</script>

<svelte:head>
  <title>Cutaway — Six districts</title>
</svelte:head>
<main>
  <nav>
    <a href="/cutaway/plans/">Plan finder ↗</a> <a href="/nocturne/">← Nocturne</a><a
      href="/overdrive/"
    >
      Overdrive ↗
    </a><a href="/sections/">Sections ↗</a><a href="/cutaway/lab/">Motion lab ↗</a>
  </nav>
  <article>
    <h1>Cutaway<span>◩</span></h1>
    <p>Six animated districts.<br />Explore a miniature city and draw up a presentation board.</p>
  </article>
  <div class="grid">
    {#each worlds as room, r}
      <a href={"/cutaway/" + room.key + "/"}>
        <img
          src={"/cutaway/" + (240 * r + [80, 43, 81, 124, 74, 191][r]) + ".webp"}
          alt=""
        /><small>{two(r + 1)} / {room.subject}</small><strong>{room.name}</strong><b>↗</b>
      </a>
    {/each}
  </div>
</main>

<style>
  main {
    min-height: 100dvh;
    background: #fcf8eb;
    color: #243135;
    padding: 0 4vw 5vh;
  }
  nav,
  article {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2.3vw;
  }
  nav,
  small {
    font: clamp(10px, 1vw, 16px) var(--mono);
    text-transform: none;
  }
  nav {
    min-height: 8vh;
    border-bottom: 2px solid;
  }
  nav a:first-child {
    margin-right: auto;
  }
  article {
    padding: 1vh 0 3vh;
  }
  h1 {
    font: 400 clamp(60px, min(18vh, 15vw), 210px)/1.14 var(--serif);
    text-transform: none;
    letter-spacing: -0.035em;
  }
  span {
    font-size: 0.78em;
    color: #ef4828;
    vertical-align: top;
    margin-left: 0.09em;
  }
  p {
    font-size: clamp(15px, 1.34vw, 25px);
    font-weight: 700;
    line-height: 1.32;
    max-width: 31ch;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.3vw;
  }
  .grid a {
    position: relative;
    isolation: isolate;
    aspect-ratio: 1.6;
    overflow: hidden;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    transition: transform 1.35s;
    filter: saturate(1.06);
  }
  .grid a:hover img,
  .grid a:focus-visible img {
    transform: scale(1.05);
  }
  small,
  b,
  strong {
    position: absolute;
    left: 5%;
    top: 7%;
  }
  small {
    font-size: clamp(9px, 0.86vw, 18px);
    padding: 2px 4px;
    background: #fcf8eb;
  }
  strong {
    top: 33%;
    font:
      400 4.75vw/1 var(--serif),
      sans-serif;
    text-transform: none;
    letter-spacing: -0.05em;
  }
  b {
    top: auto;
    bottom: 23%;
    font-size: 2vw;
  }
  @media (max-width: 940px) {
    .grid {
      grid-template-columns: repeat(2, 1fr);
    }
    strong {
      font-size: 8vw;
    }
    b {
      font-size: 3vw;
    }
  }
  @media (max-width: 640px) {
    article {
      display: block;
    }
    .grid {
      grid-template-columns: 1fr;
      gap: 14px;
    }
    p {
      max-width: 37ch;
    }
    .grid a {
      width: 100%;
    }
    strong {
      font-size: 12vw;
    }
    b {
      font-size: 6vw;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .grid a img {
      transition: none;
    }
  }
</style>
