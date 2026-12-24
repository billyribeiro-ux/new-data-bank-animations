<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go, progress }: { go: (n: number) => void; progress: number } = $props();
  let projects = [
    [
      "Air form",
      "Objects",
      "Chrome petals for a kinetic identity. A flower that works as a sculpture, a sign and a tiny app icon.",
    ],
    [
      "After sun",
      "Campaign",
      "Cycling optics under hard noon light. A colour system borrowed from the road and the sky.",
    ],
    [
      "Zip",
      "Identity",
      "A wordmark that wraps from the shop shelf to the crushed can. One shape at every scale.",
    ],
    [
      "Tube 04",
      "Objects",
      "A three-bend chair for a travelling design show. One line ties the posters to the furniture.",
    ],
  ];
  let current = $state(0);
  let brief = $state("Identity");
  let name = $state("");
  let start = 0;
  let drag = $state(0);
  function capture(e: PointerEvent & { currentTarget: HTMLButtonElement }) {
    start = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function shift(index: number) {
    current = (index + 4) % 4;
    drag = 0;
  }
  function end() {
    if (Math.abs(drag) > 38) shift(current + (drag < 0 ? 1 : -1));
    else drag = 0;
  }
  function build() {
    saveFile(
      "offset-brief.txt",
      [name, brief, "Creative direction: " + projects[current][0], projects[current][2]].join(
        "\n\n",
      ),
    );
  }
</script>

<Panel index={0} design="offset-home">
  <div class="safe agency">
    <h1>Offset<sup>®</sup></h1>
    <button
      class="flower"
      aria-label="Explore projects"
      onclick={() => go(1)}
      style:transform={"rotate(" + (-8 + progress * 33) + "deg)"}
    >
      <img src="/images/work0.webp" alt="Mirrored chrome flower on vermilion" />
    </button>
    <p>Art direction, identity<br />and objects. Amsterdam.</p>
    <button class="action" onclick={() => go(1)}>Work index</button>
  </div>
</Panel>
<Panel index={1} design="project-index">
  <div class="safe index">
    <div class="eyebrow">Selected commissions</div>
    {#each projects as project, i (project[0])}
      <button
        onclick={() => {
          shift(i);
          go(2);
        }}
      >
        <img src={"/images/work" + i + ".webp"} alt="" />{project[0]}<small>
          {project[1]}
        </small><span>↗</span>
      </button>
    {/each}
  </div>
</Panel>
<Panel index={2} design="campaign">
  <div class="safe carousel">
    <button
      class="art"
      aria-label="Drag artwork or open next project"
      onpointerdown={capture}
      onpointermove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) drag = e.clientX - start;
      }}
      onpointerup={end}
      onpointercancel={() => (drag = 0)}
      onclick={(e) => {
        if (!e.detail || Math.abs(e.clientX - start) < 6) shift(current + 1);
      }}
    >
      {#key current}
        <img
          draggable="false"
          style:translate={drag + "px 0"}
          src={"/images/work" + current + ".webp"}
          alt={projects[current][0]}
        />
      {/key}
    </button>
    <div class="caption">
      <h2>{projects[current][0]}</h2>
      <p>{projects[current][2]}</p>
      <div class="tabs">
        <button aria-label="Previous project" onclick={() => shift(current - 1)}>←</button><button
          aria-label="Next project"
          onclick={() => shift(current + 1)}
        >
          →
        </button><button onclick={() => go(4)}>Brief us</button>
      </div>
    </div>
  </div>
</Panel>
<Panel index={3} design="object">
  <div class="safe objects">
    <img src="/images/work3.webp" alt="Cobalt tube chair and orange sphere" />
    <div>
      <div class="eyebrow">Studio process</div>
      <h2>Shape<br />first.</h2>
      <p>
        We prototype in three dimensions before we draw the identity. Our Amsterdam workshop builds
        the first object by hand.
      </p>
    </div>
  </div>
</Panel>
<Panel index={4} design="brief">
  <form
    class="safe"
    onsubmit={(e) => {
      e.preventDefault();
      build();
    }}
  >
    <h2>Let’s work.</h2>
    <input
      type="text"
      aria-label="Project name"
      placeholder="Name your project"
      required
      pattern=".*\S.*"
      maxlength="72"
      bind:value={name}
    />
    <div class="tabs">
      {#each ["Identity", "Campaign", "Objects"] as type (type)}
        <button type="button" aria-pressed={type === brief} onclick={() => (brief = type)}>
          {type}
        </button>
      {/each}
    </div>
    <button class="line" type="button" onclick={() => go(2)}>
      Reference · {projects[current][0]}
    </button>
    <button class="action">Download brief</button>
  </form>
</Panel>

<style>
  :global(.offset) {
    --display: "Archivo Black", sans-serif;
  }
  :global(.offset .panel) {
    color: #171614;
    background: #f1efe9;
  }
  .agency {
    justify-content: space-between;
    padding: 3vh 0;
    gap: 0;
  }
  @font-face {
    font-family: "Offset fallback";
    src: local("Arial"), local("Liberation Sans");
    size-adjust: 126%;
  }
  h1 {
    font-family: "Archivo Black", "Offset fallback", sans-serif;
    font-size: 22vw;
    letter-spacing: -0.1em;
    line-height: 0.85;
  }
  sup {
    font-size: 0.23em;
    vertical-align: top;
    line-height: 1.3;
  }
  .flower {
    width: 76%;
    height: 37vh;
    align-self: center;
    box-shadow: 0 8px 36px #3c100c1a;
  }
  .flower img {
    width: 100%;
    height: 100%;
    transition: scale 0.45s;
  }
  .agency p {
    font-weight: 700;
    letter-spacing: -0.04em;
    font-size: clamp(16px, 1.6vw, 32px);
    line-height: 1.2;
  }
  .agency .action {
    background: #171614;
    color: white;
    position: absolute;
    right: 0;
    bottom: 3vh;
    gap: 12px;
    padding: 10px 16px;
  }
  :global(.offset .project-index) {
    background: #dbfc47;
  }
  .index {
    gap: 0;
  }
  .index .eyebrow {
    margin-bottom: 22px;
  }
  .index button {
    width: 100%;
    display: flex;
    gap: 4vw;
    align-items: center;
    padding: 2vh 0;
    border-top: 1px solid;
    font: clamp(25px, 6vw, 10vh) var(--display);
    letter-spacing: -0.075em;
  }
  .index img {
    width: 15%;
    height: 9vh;
  }
  .index span {
    margin-left: auto;
  }
  .index small {
    display: none;
  }
  :global(.offset .campaign) {
    background: #ffcfe0;
  }
  .art {
    height: 36vh;
    width: 100%;
    overflow: hidden;
    touch-action: pan-y;
    cursor: grab;
  }
  .art img {
    width: 100%;
    height: 100%;
    animation: slide 0.42s ease-out;
  }
  @keyframes slide {
    from {
      transform: translateY(12%);
      opacity: 0.3;
    }
  }
  .caption,
  .objects div {
    display: grid;
    gap: 2.5vh;
  }
  h2 {
    font-size: clamp(44px, min(12vw, 10vh), 136px);
    letter-spacing: -0.08em;
  }
  .objects img {
    align-self: center;
    height: 32vh;
  }
  :global(.offset .brief) {
    background: #dbfc47;
    --accent: #111;
    --ink: #fff;
  }
  form input {
    width: 65ch;
    font-size: clamp(20px, 3vw, 55px);
  }
  @media (min-width: 760px) {
    .flower {
      position: absolute;
      width: 33vw;
      height: 42vh;
      top: 38%;
      left: 43%;
    }
    .agency h1 {
      font-size: min(24vw, 38vh);
    }
    .index small {
      display: block;
      letter-spacing: 0;
      font: 15px var(--mono);
    }
    .index img {
      height: 11vh;
    }
    .carousel,
    .objects {
      display: grid;
      grid-template-columns: 55% 40%;
      gap: 5%;
      align-items: center;
    }
    .art {
      height: 60vh;
    }
    .objects img {
      height: auto;
      width: 100%;
    }
    .objects {
      direction: rtl;
    }
    .objects div {
      direction: ltr;
    }
  }
  @media (hover: hover) and (pointer: fine) {
    .index button:hover img {
      transform: rotate(-6deg) scale(1.07);
    }
    .flower:hover img {
      scale: 1.06;
    }
  }
  @media (max-height: 540px) {
    .flower {
      height: 32vh;
      position: absolute;
      right: 2%;
      top: 14%;
      width: 32%;
    }
    .agency h1 {
      font-size: 30vh;
    }
    .carousel,
    .objects {
      flex-direction: row;
      align-items: center;
    }
    .art {
      width: 50%;
      flex-shrink: 0;
    }
  }
</style>
