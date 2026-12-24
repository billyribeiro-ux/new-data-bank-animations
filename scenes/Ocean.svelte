<script lang="ts">
  import { onMount } from "svelte";
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go, progress }: { go: (n: number) => void; progress: number } = $props();
  const entries = [
    [
      "Humpback",
      "Megaptera novaeangliae",
      "Look beneath the surface. A long white fin turns the whole silhouette as it passes the light.",
      "Surface",
    ],
    [
      "Sea nettle",
      "Chrysaora",
      "Follow the bell as it draws in water. The tentacles take a moment to catch up after each pulse.",
      "Drifters",
    ],
    [
      "Silver shoal",
      "Sardina pilchardus",
      "Pick one fish at the edge and watch the curve travel through a thousand small changes of direction.",
      "Swarms",
    ],
    [
      "Manta",
      "Mobula birostris",
      "The tips of the fins curl at the end of each stroke. Even from below you can read the turn.",
      "Gliders",
    ],
  ];
  let notes = $state<number[]>([]);
  let canvas: HTMLCanvasElement;
  function toggle(i: number) {
    notes = notes.includes(i) ? notes.filter((n) => n !== i) : [...notes, i];
  }
  onMount(() => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let x = 0.5,
      y = 0.5,
      raf = 0;
    const dust = Array.from({ length: 115 }, (_, i) => ({
      x: (i * 0.05739) % 1,
      y: (i * 0.7321) % 1,
      r: ((i % 5) + 1) * 0.39,
    }));
    function move(e: PointerEvent) {
      x = e.clientX / innerWidth;
      y = e.clientY / innerHeight;
    }
    function draw(time: number) {
      if (!ctx) return;
      if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!canvas.closest(".quiet") && progress < 3.97 && !document.hidden) {
        for (const d of dust) {
          const u = d.x + Math.sin(d.y * 70 + time * 0.0003) * 0.021;
          const v = (d.y + 10 - time * 0.000018 * d.r - progress * 0.4 * d.r) % 1;
          const light = Math.max(0, 1 - Math.hypot(x - u, y - v) * 4);
          ctx.fillStyle = "rgba(175,243,255," + (0.24 + light * 0.7) + ")";
          ctx.beginPath();
          ctx.arc(u * innerWidth, v * innerHeight, d.r * (1 + light), 0, 2 * Math.PI);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    }
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  });
</script>

{#each entries as animal, i (animal[0])}
  <Panel index={i} design="shade ocean">
    <img class="backdrop" src={"/images/tide" + i + ".webp"} alt={animal[0]} />
    <div class={["safe water", { deep: i > 0 }]}>
      <span class="eyebrow">
        {i ? animal[3] + " / " + animal[1] : "Ocean encounters · Field guide"}
      </span>
      {#if i === 0}<h1>Pelagic</h1>{:else}<h2>{animal[0]}</h2>{/if}
      <p>{animal[2]}</p>
      <button class="line" aria-pressed={notes.includes(i)} onclick={() => toggle(i)}>
        {notes.includes(i) ? "Remove from notebook" : "Save " + animal[0].toLowerCase()}
      </button>
    </div>
  </Panel>
{/each}
<Panel index={4} design="notebook">
  <div class="safe log">
    <span class="eyebrow">Personal log / {notes.length} saved</span>
    <h2>Field notes</h2>
    <div class="species">
      {#each entries as entry, i (entry[0])}
        <div>
          <button onclick={() => go(i)}>
            <img src={"/images/tide" + i + ".webp"} alt="" />{entry[0]}
          </button><button
            aria-label={"Save " + entry[0]}
            aria-pressed={notes.includes(i)}
            onclick={() => toggle(i)}
          >
            {notes.includes(i) ? "✓" : "+"}
          </button>
        </div>
      {/each}
    </div>
    <button
      class="action"
      onclick={() =>
        saveFile(
          "pelagic.txt",
          (notes.length ? notes : [0, 1, 2, 3])
            .map((n) => entries[n].slice(0, 3).join("\n"))
            .join("\n\n"),
        )
      }
    >
      {notes.length ? "Download saved notes" : "Download full guide"}
    </button>
  </div>
</Panel>
<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .water {
    justify-content: end;
    padding-bottom: 5vh;
    gap: 2vh;
  }
  .water:before {
    content: "";
    position: absolute;
    inset: -15vh -10vw;
    z-index: -1;
    background: linear-gradient(0deg, #031526b3, transparent 75%);
  }
  h1 {
    font-size: min(27vw, 23vh);
    font-style: italic;
    letter-spacing: -0.035em;
  }
  :global(.notebook) {
    background: radial-gradient(at top right, #11405a, #021825);
  }
  .species {
    width: 100%;
    max-width: 690px;
  }
  .species > div {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #fff4;
    align-items: center;
  }
  .species button {
    display: flex;
    align-items: center;
    gap: 18px;
    justify-content: center;
    font: clamp(22px, 3vw, 42px) var(--serif);
    padding: 1vh 0;
  }
  .species img {
    width: clamp(68px, 9vw, 124px);
    height: 7vh;
    border-radius: 50%;
  }
  .species [aria-pressed="true"] {
    color: #8fe;
  }
  .log {
    align-items: center;
    gap: 2vh;
  }
  @media (min-width: 800px) {
    .water {
      padding-left: 4vw;
    }
    .water.deep {
      padding-left: 0;
      justify-content: center;
    }
    .water p {
      max-width: 36ch;
    }
    .water.deep:before {
      background: linear-gradient(90deg, #001126c9, transparent 82%);
    }
  }
  @media (max-height: 550px) {
    .species {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0 24px;
    }
    .log {
      gap: 6px;
    }
  }
</style>
