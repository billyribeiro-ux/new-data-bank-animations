<script lang="ts">
  import "#lib/base.css";
  import { worlds, two } from "#lib/playbill/catalog";
</script>

<svelte:head>
  <title>Playbill — Six events</title>
</svelte:head>
<main>
  <nav>
    <a href="/nocturne/">Nocturne ↗</a> <a href="/afterlight/">← Afterlight</a><a href="/sections/">
      Sections ↗
    </a><a href="/playbill/lab/">Motion lab ↗</a>
  </nav>
  <article>
    <h1>Playbill<span>✳</span></h1>
    <p>Six fictional events.<br />Scroll the programme, pick your sessions and print a souvenir.</p>
  </article>
  <div class="grid">
    {#each worlds as room, r}
      <a href={"/playbill/" + room.key + "/"}>
        <img
          src={"/playbill/" + (240 * r + [1, 43, 81, 124, 74, 191][r]) + ".webp"}
          alt=""
        /><small>{two(r + 1)} / {room.subject}</small><strong>{room.name}</strong><b>↗</b>
      </a>
    {/each}
  </div>
</main>

<style>
  main {
    min-height: 100dvh;
    background: #f3f0e6;
    color: #14131a;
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
    text-transform: uppercase;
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
    font:
      700 clamp(76px, min(19vh, 16vw), 240px)/1.1 "Barlow Condensed",
      sans-serif;
    text-transform: uppercase;
    letter-spacing: -0.035em;
  }
  span {
    font-size: 0.78em;
    color: #f24423;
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
    transition: transform 0.9s;
  }
  .grid a:hover img {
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
    background: #f3f0e6;
  }
  strong {
    top: 33%;
    font:
      700 5.2vw/0.95 "Barlow Condensed",
      sans-serif;
    text-transform: uppercase;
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
      font-size: 16vw;
    }
    b {
      font-size: 6vw;
    }
  }
</style>
