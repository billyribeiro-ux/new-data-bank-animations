<script lang="ts">
  import { sections } from "#lib/broadsheet/press";
  import { chapters } from "#lib/atlas50/post/route";
  import { titles } from "#lib/atlas50/theatre/programme";
  import { scenes } from "#lib/carbon/station";
  import "@fontsource/space-grotesk/latin-500.css";
  import "@fontsource/space-mono/latin-400.css";
  const books = [
    {
      id: "063",
      kind: "New stack",
      name: "Carbon Copies",
      url: "/carbon/",
      art: "/carbon/desk.webp",
      tag: "Type a lost property report in triplicate. Match the telegram and dispatch the parcel.",
      scenes,
    },
    {
      id: "006",
      kind: "Site 02",
      name: "Broadsheet",
      url: "/broadsheet/",
      art: "/broadsheet/brass.webp",
      tag: "Set a gig poster, pull two inks into register and take home the print.",
      scenes: sections,
    },
    {
      id: "015",
      kind: "Rebuild",
      name: "Return Address",
      url: "/atlas50/return-address/",
      art: "",
      tag: "Trace a letter back through the slot. Choose the sorting route and follow it to the airfield.",
      scenes: chapters(0).map((v) => v.title),
    },
    {
      id: "016",
      kind: "Rebuild",
      name: "Dress Circle",
      url: "/atlas50/dress-circle/",
      art: "/atlas50/theatre/solo.webp",
      tag: "Take a seat for the rehearsal. The view changes with your row.",
      scenes: titles,
    },
    {
      id: "013",
      kind: "Exchange study",
      name: "Backstretch",
      url: "/backstretch-pass/",
      art: "/atlas50/relay/pass/pursuit.webp",
      tag: "Step through Eli’s handoff to Mara in six photographic stills.",
      scenes: ["Eli", "Approach", "Reach", "Contact", "Release", "Mara"],
    },
  ];
</script>

<svelte:head>
  <title>Motion studies · Sakae</title>
</svelte:head>
<div id="top" class="desk" data-sveltekit-reload>
  <header><b>SAKAE</b><small>Motion bank　 /　 02 Jan 2027</small></header>
  <main>
    <h1>Study desk<span>.</span></h1>
    <p>
      Four site builds and one exchange study for review. Open a scene in context or choose Solo to
      try it on its own.
    </p>
    {#each books as book}
      <article>
        <a class="cover" href={book.url} aria-label={"Open " + book.name}>
          {#if book.art}
            <img src={book.art} alt="" class={{ print: book.id === "006" }} />
          {:else}
            <div class="letter"><i>Via air</i>Mr Linus Bell<br />6 Sparrow Lane</div>
          {/if}
        </a>
        <div class="info">
          <small>Stack {book.id}　 /　 {book.kind}</small>
          <h2><a href={book.url}>{book.name} ↗</a></h2>
          <p>{book.tag}</p>
          <details>
            <summary>{book.scenes.length} {book.id === "013" ? "frames" : "scenes"}</summary>
            {#each book.scenes as name, i}
              <div class="links">
                <a href={book.url + "#s" + (i + 1)}>{String(i + 1).padStart(2, "0")}　{name}</a>
                <a href={book.url + "?solo=" + (i + 1)} aria-label={"Solo " + name}>Solo ↗</a>
              </div>
            {/each}
          </details>
        </div>
      </article>
    {/each}
  </main>
  <footer>
    <a href="/atlas50/">Review desk ↗</a><a href="/proofs/">Approved pilots ↗</a><a href="#top">
      Top ↑
    </a>
  </footer>
</div>

<style>
  :global(body:has(.desk)) {
    margin: 0;
    background: #f5f3ef;
    color: #1a1a1a;
  }
  .desk {
    width: min(92%, 1240px);
    margin: auto;
    font:
      500 17px/1.4 "Space Grotesk",
      sans-serif;
  }
  * {
    margin: 0;
    box-sizing: border-box;
  }
  header,
  footer,
  .links {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header,
  footer {
    padding: 25px 0;
    font-size: 14px;
  }
  header {
    border-bottom: 1px solid;
  }
  header b {
    font-size: 25px;
    letter-spacing: -0.08em;
  }
  small,
  summary,
  .links {
    font:
      400 12px/1.4 "Space Mono",
      monospace;
  }
  small,
  summary {
    text-transform: uppercase;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a:hover,
  summary:hover,
  h1 span {
    color: #bd3717;
  }
  h1 {
    font-size: clamp(48px, 9vw, 130px);
    margin: 6vh 0 18px;
  }
  h1,
  h2 {
    font-weight: 500;
    letter-spacing: -0.073em;
    line-height: 1;
  }
  h2 {
    font-size: clamp(30px, 4vw, 65px);
    margin: 0.3em 0 0.28em;
  }
  main > p {
    margin-bottom: 7vh;
    max-width: 52ch;
    font-size: clamp(17px, 1.5vw, 24px);
  }
  p {
    max-width: 48ch;
  }
  article {
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    gap: 4vw;
    padding: 34px 0;
    border-top: 1px solid #0007;
    align-items: start;
  }
  .cover {
    display: grid;
    align-items: center;
    justify-items: center;
    aspect-ratio: 2/1;
    background: #802e22;
    overflow: hidden;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    min-height: 0;
    transition: scale 0.4s;
  }
  @media (prefers-reduced-motion: no-preference) {
    .cover:hover img {
      scale: 1.03;
    }
  }
  .print {
    background: #ffd744;
  }
  .letter {
    font:
      italic 1.8vw/1.1 Georgia,
      serif;
    background:
      linear-gradient(#f8ecd4, #f6edd9) padding-box,
      repeating-linear-gradient(
          115deg,
          #953120 0 4%,
          #eee4d4 4% 8%,
          #224457 8% 12%,
          #eee4d4 12% 16%
        )
        border-box;
    border: 0.55vw solid transparent;
    width: 60%;
    padding: 7% 5%;
    transform: rotate(-11deg);
    box-shadow: 0 0.5em 1.5em #2009;
    text-align: center;
  }
  .letter i {
    display: block;
    text-align: left;
    font: 400 10px monospace;
    text-transform: uppercase;
  }
  summary {
    cursor: pointer;
    margin-top: 1.6em;
    padding: 0.8em 0;
  }
  .links {
    border-top: 1px solid #0003;
    gap: 1em;
  }
  .links a {
    padding: 12px 0;
  }
  .links a + a {
    white-space: nowrap;
  }
  footer {
    border-top: 1px solid;
  }
  @media (max-width: 700px) {
    article {
      grid-template-columns: 1fr;
    }
    summary {
      margin-top: 0.7em;
    }
    .letter {
      font-size: 5vw;
      border-width: 1.5vw;
    }
    small {
      font-size: 10px;
    }
  }
</style>
