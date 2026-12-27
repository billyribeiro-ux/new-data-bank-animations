<script lang="ts">
  import { type Site, art, pad } from "./catalog";
  let { s, lazy = false }: { s: Site; lazy?: boolean } = $props();
  const size = $derived(Math.min(22, 145 / s.topic.name.length));
</script>

<div
  class={"vcover c" + s.m}
  style:--paper={s.theme.paper}
  style:--ink={s.theme.ink}
  style:--accent={s.theme.accent}
  style:--size={size + "cqw"}
>
  <div class="vphoto"><img src={art(s)} alt="" loading={lazy ? "lazy" : "eager"} /></div>
  {#if [2, 4, 7, 8, 12].includes(s.m)}
    <div class="vphoto secondary">
      <img src={art(s, 1)} alt="" loading={lazy ? "lazy" : "eager"} />
    </div>
  {/if}
  {#if [3, 5, 6, 9, 11, 13].includes(s.m)}
    <svg
      viewBox="-200 -200 400 400"
      class="traces"
      fill="none"
      stroke="currentColor"
      stroke-width=".7"
      aria-hidden="true"
    >
      {#each Array(26) as _, k}
        {#if s.m === 9}
          <path d={"M -210 " + (k * 12 - 170) + "q100 " + (-130 + k * 6) + " 210 5t210 10"} />
        {:else if s.m === 11}
          <path transform={"rotate(" + (k * 360) / 26 + ")"} d="M0 -190V-166" stroke-width="3" />
        {:else}
          <ellipse
            rx={192 - k * (s.m === 13 ? 4 : 1)}
            ry={s.m === 3 ? 190 - k * 2 : s.m === 6 ? 50 : 110}
            transform={"rotate(" + (k * (s.m === 5 ? 3 : 7) + (s.seed % 20)) + ")"}
          />
        {/if}
      {/each}
    </svg>
  {/if}
  <div class="word">
    <div class="vkicker"><b></b>{s.theme.name} {s.studio.title} <span>/ {pad(s.m + 1)}</span></div>
    <div class="vname">{s.topic.name}</div>
    <div class="vsubject">{s.topic.subject} <i>✳</i> {s.studio.label}</div>
  </div>
  {#if s.m === 1}<div class="speed">///</div>{/if}
  {#if s.m === 0}
    <svg class="carto" viewBox="0 0 200 250" fill="none" stroke="currentColor" aria-hidden="true">
      <path
        d="M26 221 C12 155 209 196 81 120 S208 84 162 27"
        stroke-width="2"
        stroke-dasharray="5 5"
      />
      <circle cx="26" cy="221" r="6" fill="currentColor" />
      <circle cx="162" cy="27" r="7" fill="currentColor" />
      <circle cx="162" cy="27" r="18" />
    </svg>
  {/if}
</div>

<style>
  .vcover {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
    background: var(--paper);
    color: var(--ink);
    container-type: size;
    isolation: isolate;
  }
  .vphoto,
  .vphoto img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    inset: 0;
    overflow: hidden;
  }
  .vphoto {
    z-index: -2;
  }
  .vphoto img {
    transition: scale 1.6s cubic-bezier(0.19, 1, 0.22, 1);
  }
  :global(a:hover) .vphoto img {
    scale: 1.06;
  }
  .word {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
  .vname {
    font:
      400 min(var(--size), 43cqh)/0.95 "Instrument Serif",
      serif;
    letter-spacing: -0.057em;
    margin: 0.05em 0 0.13em;
  }
  .vkicker,
  .vsubject {
    font:
      400 min(1.1cqw, 2.4cqh)/1.3 "Space Mono",
      monospace;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    display: flex;
    gap: 0.9em;
    align-items: center;
  }
  .vkicker b {
    width: 0.8em;
    height: 0.8em;
    background: currentColor;
    border-radius: 50%;
  }
  .vsubject i {
    font-size: 1.4em;
    font-style: normal;
  }
  .traces,
  .carto {
    position: absolute;
    height: 96%;
    top: 2%;
    width: 100%;
    pointer-events: none;
  }
  .carto {
    width: 24%;
    height: 56%;
    left: 71%;
    top: 17%;
    color: var(--paper);
  }
  .c0,
  .c4,
  .c7,
  .c12,
  .c13 {
    color: white;
    background: #121616;
  }
  :is(.c0, .c4, .c7, .c12, .c13) .vphoto:after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(110deg, #0008, transparent 80%), linear-gradient(0deg, #0008, transparent 58%);
  }
  .c0 .word,
  .c2 .word,
  .c4 .word,
  .c13 .word {
    align-items: flex-start;
    padding-left: 5%;
  }
  .c0 .vname {
    font-style: italic;
  }
  .c1 .vphoto {
    clip-path: polygon(36% 0, 100% 0, 100% 100%, 22% 100%);
    filter: grayscale(100%);
  }
  .c1 .word {
    mix-blend-mode: difference;
    color: white;
  }
  .c1 .vname,
  .c8 .vname,
  .c12 .vname {
    font-family: "Barlow Condensed";
    font-weight: 700;
    text-transform: uppercase;
    transform: skew(-10deg);
  }
  .speed {
    position: absolute;
    font: bold italic 9cqw/0.75 Manrope;
    letter-spacing: -0.13em;
    top: 9%;
    left: 4%;
  }
  .c2 .vphoto {
    left: 48%;
    top: 8%;
    width: 42%;
    height: 76%;
  }
  .c2 .secondary {
    left: 79%;
    top: 53%;
    width: 18%;
    height: 39%;
    outline: 1cqw solid var(--paper);
  }
  .c2 .vname {
    font-size: min(var(--size) * 0.51, 36cqh);
  }
  .c3 .vphoto,
  .c5 .vphoto,
  .c11 .vphoto,
  .c6 .vphoto {
    width: auto;
    max-width: 90%;
    aspect-ratio: 1;
    inset: 0;
    margin: auto;
    height: 78%;
    border-radius: 50%;
  }
  .c3 .vphoto {
    box-shadow: 0 0 0 3cqw var(--ink);
    height: 65%;
  }
  .c3 .word,
  .c6 .word,
  .c11 .word {
    mix-blend-mode: difference;
    color: white;
    z-index: 1;
  }
  .c3 .vname,
  .c7 .vname,
  .c9 .vname {
    font: 400 min(var(--size) * 0.74, 32cqh)/1 "Archivo Black";
    letter-spacing: -0.1em;
  }
  .c4 .vphoto {
    width: 66%;
  }
  .c4 .secondary {
    width: 34%;
    left: 66%;
    filter: grayscale(100%);
  }
  .c4 .vname {
    font-family: "Bodoni Moda";
    font-size: min(var(--size) * 0.75, 36cqh);
  }
  .c5 .vphoto {
    height: 42%;
    filter: brightness(0.67);
  }
  .c5 .word {
    z-index: 1;
    text-shadow: 0 0 2cqw #0007;
  }
  .c5 .vname {
    font-size: min(var(--size) * 0.65, 30cqh);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .c5 .traces {
    opacity: 0.62;
  }
  .c6 .vphoto {
    border-radius: 50% 50% 6% 6%;
  }
  .c6 .traces {
    height: 100%;
    top: 0;
  }
  .c6 .vname {
    font-style: italic;
  }
  .c7 .vphoto {
    inset: 12% 51% 12% 1%;
    width: 48.5%;
    height: 76%;
  }
  .c7 .secondary {
    left: 50.5%;
  }
  .c7 .word {
    color: #fff8dc;
  }
  .c8 .vphoto {
    height: 56%;
    width: 34%;
    top: 22%;
    left: 10%;
    transform: rotate(-11deg);
    border: 0.55cqw solid var(--ink);
  }
  .c8 .secondary {
    left: 56%;
    transform: rotate(11deg);
  }
  .c8 .word {
    color: white;
    mix-blend-mode: difference;
  }
  .c8 .vname {
    transform: none;
    font-size: min(var(--size) * 1.1, 51cqh);
  }
  .c9 .vphoto {
    height: 58%;
    top: 42%;
    border-radius: 50% 50% 0 0/28% 28% 0 0;
  }
  .c9 .word {
    justify-content: flex-start;
    padding-top: 8cqh;
  }
  .c9 .vname {
    font-size: min(var(--size) * 0.6, 22cqh);
  }
  .c9 .traces {
    top: 40%;
    color: white;
    opacity: 0.7;
  }
  .c10 .vphoto {
    left: 7%;
    width: 39%;
    top: 10%;
    height: 80%;
    border-radius: 50% 50% 2% 2% / 42% 42% 2% 2%;
  }
  .c10 .word {
    left: 43%;
  }
  .c10 .vname {
    font-style: italic;
    font-size: min(var(--size) * 0.54, 29cqh);
  }
  .c11 .vphoto {
    height: 60%;
    box-shadow: 0 0 0 1px var(--ink);
  }
  .c11 .vname {
    font-family: "Space Mono";
    font-size: min(var(--size) * 0.62, 26cqh);
  }
  .c12 .vphoto {
    clip-path: polygon(12% 0, 32% 0, 82% 100%, 0 100%);
  }
  .c12 .secondary {
    clip-path: polygon(68% 0, 88% 0, 100% 100%, 18% 100%);
    mix-blend-mode: screen;
  }
  .c12 .vname {
    transform: none;
    letter-spacing: 0.025em;
  }
  .c13 .traces {
    left: 38%;
    width: 70%;
  }
  .c13 .vname {
    font-family: "Space Grotesk";
    font-weight: 600;
    font-size: min(var(--size) * 0.62, 30cqh);
  }
  @container (aspect-ratio < 1) {
    .vkicker,
    .vsubject {
      font-size: 2.4cqw;
    }
    .vname {
      font-size: calc(var(--size) * 1.2);
    }
    .c2 .vphoto,
    .c10 .vphoto {
      height: 46%;
      width: 80%;
      left: 10%;
      top: 5%;
    }
    .c2 .secondary {
      width: 25%;
      height: 22%;
      top: 34%;
      left: 68%;
    }
    :is(.c2, .c10) .word {
      left: 0;
      top: 54%;
      align-items: center;
      padding: 0;
    }
    :is(.c2, .c10) .vname {
      font-size: var(--size);
    }
    .c1 .vphoto {
      clip-path: polygon(0 26%, 100% 10%, 100% 90%, 0 82%);
    }
    .c3 .vphoto,
    .c6 .vphoto,
    .c5 .vphoto,
    .c11 .vphoto {
      width: 75%;
      height: auto;
    }
    .c5 .vphoto {
      width: 55%;
    }
    .c4 .vname {
      font-size: calc(var(--size) * 0.79);
    }
    .carto {
      width: 30%;
      top: 2%;
      height: 30%;
      left: 65%;
    }
    .c8 .vphoto {
      width: 50%;
      height: 37%;
      left: 11%;
      top: 9%;
    }
    .c8 .secondary {
      left: 39%;
      top: 55%;
    }
    .c9 .word {
      padding-top: 14cqh;
    }
    .c7 .vphoto {
      width: 98%;
      height: 48%;
      top: 1%;
    }
    .c7 .secondary {
      left: 1%;
      top: 51%;
    }
    .c13 .traces {
      left: 15%;
      top: 1%;
      height: 38%;
    }
  }
</style>
