<script lang="ts">
  import "#lib/base.css";
  import { worlds, two } from "#lib/afterlight/catalog";
</script>

<svelte:head>
  <title>Afterlight — Six journeys</title>
</svelte:head>
<main>
  <nav>
    <a href="/motif/">◒ Sakae</a><a href="/playbill/">Playbill ↗</a><a href="/sections/">
      Sections ↗
    </a><a href="/afterlight/lab/">Motion lab ↗</a>
  </nav>
  <article>
    <h1>After<i>light</i></h1>
    <p>Six journeys through imagined places.<br />Choose a world and scroll to travel.</p>
  </article>
  <div>
    {#each worlds as world, i}
      <a href={"/afterlight/" + world.key + "/"}>
        <img
          src={"/afterlight/" + (240 * i + [14, 92, 189, 57, 96, 30][i]) + ".webp"}
          alt=""
        /><small>0{two(i + 1)} / {world.subject}</small><span>{world.name} ↗</span>
      </a>
    {/each}
  </div>
</main>

<style>
  main {
    background: #090a0f;
    min-height: 100dvh;
    padding: 0 4vw 5vh;
    color: ivory;
  }
  a {
    text-decoration: none;
    color: inherit;
  }
  nav,
  article {
    display: flex;
    align-items: center;
    gap: 2.5vw;
    justify-content: space-between;
  }
  nav,
  small {
    font: clamp(11px, 1vw, 16px) var(--mono);
  }
  nav {
    height: 9vh;
    border-bottom: 1px solid #fff4;
  }
  nav a:first-child {
    margin-right: auto;
  }
  article {
    padding: 3vh 0 4vh;
  }
  h1 {
    margin: 0;
    font: clamp(72px, min(16vh, 14vw), 230px)/1 var(--serif);
    letter-spacing: -0.04em;
  }
  i {
    color: #ffb675;
  }
  p {
    font-size: clamp(14px, 1.35vw, 24px);
    line-height: 1.5;
  }
  div {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5vw;
  }
  div a {
    position: relative;
    min-height: 27vh;
    overflow: hidden;
    isolation: isolate;
    aspect-ratio: 1.65;
    width: 100%;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    transition: transform 1.35s;
  }
  a:hover img {
    transform: scale(1.13);
  }
  small,
  span {
    position: absolute;
    left: 6%;
    text-shadow: 0 1px 6px black;
  }
  small {
    top: 8%;
  }
  span {
    bottom: 6%;
    font: clamp(36px, 3.6vw, 90px) var(--serif);
  }
  @media (max-width: 850px) {
    div {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (max-width: 600px) {
    div {
      grid-template-columns: 1fr;
      gap: 18px;
    }
    article {
      display: block;
      padding-bottom: 1vh;
    }
  }
</style>
