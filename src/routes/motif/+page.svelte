<script lang="ts">
  import "#lib/base.css";
  import { rooms, two } from "#lib/motif/catalog";
</script>

<svelte:head>
  <title>Motif — Six design studios</title>
</svelte:head>
<main>
  <nav>
    <strong>↯ MOTIF</strong><a href="/sections/?bank=calibre">Section library ↗</a><a
      href="/motif/lab/"
    >
      Motion lab ↗
    </a>
  </nav>
  <header>
    <h1>Objects <em>in motion</em></h1>
    <p>
      Six studios, 1,440 studies.<br />Step inside a collection to direct the camera and make a
      poster.
    </p>
  </header>
  <div class="rooms">
    {#each rooms as item, i (item.key)}
      <a href={"/motif/" + item.key + "/"}>
        <img src={"/motif/" + (240 * i + [5, 120, 34, 51, 183, 123][i]) + ".webp"} alt="" />
        <small>{two(i + 1)} / {item.subject}</small>
        <div>{item.name}<span>↗</span></div>
      </a>
    {/each}
  </div>
  <footer>
    <a href="/florica/">← Florica</a><a href="/afterlight/">Afterlight ↗</a><a href="/#sites">
      Originals ↗
    </a>
  </footer>
</main>

<style>
  header,
  footer {
    position: static;
    height: auto;
    padding: 0;
    pointer-events: auto;
    color: inherit;
    font-weight: 500;
  }
  main {
    background: #121213;
    color: #f7f3e8;
    padding: 0 4vw;
    min-height: 100dvh;
  }
  nav,
  footer,
  header,
  .rooms a div {
    display: flex;
    align-items: center;
    gap: 2vw;
  }
  nav,
  footer {
    font: clamp(11px, 1.1vw, 15px) var(--mono);
    padding: 12px 0;
    border-bottom: 1px solid #fff4;
  }
  strong {
    margin-right: auto;
    letter-spacing: 0.08em;
  }
  footer,
  header,
  .rooms a div {
    justify-content: space-between;
  }
  header {
    margin: 4vh 0 5vh;
  }
  h1 {
    font: 400 clamp(58px, 8vw, 173px)/0.95 var(--serif);
    letter-spacing: -0.04em;
  }
  em,
  span {
    color: #ffd783;
  }
  p {
    max-width: 31ch;
    line-height: 1.55;
  }
  .rooms {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 3vw 1.5vw;
    margin-bottom: 5vh;
  }
  .rooms a {
    position: relative;
    display: block;
    overflow: hidden;
    background: black;
    isolation: isolate;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    object-fit: cover;
  }
  .rooms a {
    aspect-ratio: 1.43;
  }
  .rooms a div {
    position: absolute;
    inset: auto 0 0;
    font: 400 3.8vw var(--serif);
    padding: 10% 6% 4%;
    background: linear-gradient(transparent, #08080bd9);
  }
  small {
    display: inline-block;
    margin: 5%;
    font: 12px var(--mono);
    text-shadow: 0 1px 6px black;
  }
  span {
    font: 22px Manrope;
  }
  @media (prefers-reduced-motion: no-preference) {
    img {
      transition: transform 1.25s cubic-bezier(0.2, 0.9, 0.3, 1);
    }
    .rooms a:hover img {
      transform: scale(1.1);
    }
  }
  @media (max-width: 860px) {
    header {
      display: block;
    }
    p {
      margin-top: 16px;
    }
    .rooms {
      grid-template-columns: 1fr 1fr;
    }
    .rooms a div {
      font-size: 7vw;
    }
  }
  @media (max-width: 570px) {
    .rooms {
      grid-template-columns: 1fr;
      gap: 22px;
    }
    .rooms a div {
      font-size: 13vw;
    }
    nav {
      flex-wrap: wrap;
    }
  }
</style>
