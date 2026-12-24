<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go }: { go: (n: number) => void; progress: number } = $props();
  const rooms = [
    [
      "Light court",
      "A single opening in the roof traces the hours across a floor of pale stone. Come at noon to stand inside the circle.",
      "12:00",
      "Oculus",
    ],
    [
      "Sea passage",
      "A long, shaded threshold narrows the view to a strip of Atlantic. The tide sets the rhythm of the room.",
      "15:00",
      "Horizon",
    ],
    [
      "Reading room",
      "A place to linger with the island’s artists, architects and naturalists. The west window catches the last sun.",
      "17:00",
      "Library",
    ],
  ];
  let slot = $state(0);
  let day = $state("");
  let minDay = $state("");
  function plan() {
    saveFile(
      "casa-lume.txt",
      [
        "Casa Lume · Madeira",
        day,
        rooms[slot][2] + "  " + rooms[slot][0],
        rooms[slot][1],
        "Self-guided itinerary · Allow 90 minutes.",
      ].join("\n"),
    );
  }
</script>

<Panel index={0} design="shade">
  <img
    class="backdrop facade"
    src="/images/coast.webp"
    alt="A stone museum suspended over the Atlantic with an opening to the sea"
  />
  <div class="safe hero">
    <div class="eyebrow">Museum of light & landscape</div>
    <h1>Casa <em>Lume</em></h1>
    <button class="line" onclick={() => go(4)}>Plan your visit</button>
  </div>
  <span class="location eyebrow">Madeira, Portugal</span>
</Panel>
{#each rooms as room, i (room[0])}
  <Panel index={i + 1} design="shade">
    <img src={"/images/house" + i + ".webp"} class="backdrop" alt={room[0]} />
    <div class={["safe room", { right: i === 1 }]}>
      <span class="eyebrow">{room[2]} · {room[3]}</span>
      <h2>{room[0]}</h2>
      <p>{room[1]}</p>
      <button
        class="line"
        onclick={() => {
          slot = i;
          go(4);
        }}
      >
        Visit at {room[2]}
      </button>
    </div>
  </Panel>
{/each}
<Panel index={4} design="visit">
  <div class="safe visitgrid">
    <img src="/images/house3.webp" alt="Atlantic shore" />
    <div class="planner">
      <span class="eyebrow">Self-guided · 90 minutes</span>
      <h2>Plan a <em>visit</em></h2>
      <p>Choose a day and the light you’d like to see first.</p>
      <form
        onsubmit={(e) => {
          e.preventDefault();
          plan();
        }}
      >
        <label>
          Visit date<input
            required
            min={minDay}
            type="date"
            bind:value={day}
            {@attach () => {
              minDay = new Date().toLocaleDateString("sv-SE");
            }}
          />
        </label>
        <div class="tabs">
          {#each rooms as room, i (room[2])}
            <button type="button" aria-pressed={slot === i} onclick={() => (slot = i)}>
              {room[2]}
            </button>
          {/each}
        </div>
        <button class="action">Save itinerary</button>
      </form>
    </div>
  </div>
</Panel>

<style>
  .hero {
    justify-content: end;
    padding-bottom: 4vh;
    gap: 2.4vh;
    transform: translateY(calc(var(--distance) * -50%));
  }
  /* Match the title width while Instrument Serif loads. */
  @font-face {
    font-family: "House fallback";
    src: local("Arial"), local("Liberation Sans");
    size-adjust: 69%;
  }
  .hero h1 {
    font-family: "Instrument Serif", "House fallback", serif;
    white-space: nowrap;
    font-size: clamp(70px, min(19vw, 23vh), 320px);
    line-height: 0.88;
    letter-spacing: -0.055em;
  }
  em {
    font-weight: 400;
  }
  .location {
    display: none;
  }
  .room {
    justify-content: end;
    padding-bottom: 6vh;
    text-shadow: 0 2px 32px #000;
  }
  .room:before {
    content: "";
    position: absolute;
    inset: -15vh -10vw;
    background: linear-gradient(0deg, #090500a8, transparent 90%);
    z-index: -1;
  }
  :global(.visit) {
    background: #eee9dd;
    color: #29261e;
    --accent: #25241b;
    --ink: #fff;
  }
  .visitgrid {
    display: grid;
    align-items: center;
  }
  .visitgrid img {
    width: 100%;
    height: 18vh;
    border-radius: 100% 100% 0 0;
  }
  .planner,
  form {
    display: grid;
    gap: 2vh;
    justify-items: start;
  }
  form label {
    display: flex;
    gap: 20px;
    align-items: center;
  }
  @media (min-width: 760px) {
    .hero {
      flex-direction: row;
      flex-wrap: wrap;
      align-content: flex-end;
      align-items: end;
      justify-content: space-between;
      padding-bottom: 5vh;
    }
    .hero .eyebrow {
      width: 100%;
    }
    .hero button {
      margin-bottom: 1vh;
    }
    .location {
      display: block;
      position: absolute;
      top: calc(var(--head) / 2);
      left: 50%;
      transform: translate(-50%, -50%);
    }
    .room.right {
      padding-left: 51%;
    }
    .visitgrid {
      grid-template-columns: 42% 1fr;
      gap: 8vw;
    }
    .visitgrid img {
      height: 66vh;
    }
    .planner h2 {
      font-size: min(9vw, 13vh);
    }
  }
  @media (max-height: 550px) {
    .visitgrid img,
    .planner p {
      display: none;
    }
    .visitgrid {
      display: flex;
    }
    .planner {
      gap: 5px;
    }
    form {
      display: flex;
      flex-wrap: wrap;
    }
  }
</style>
