<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  let mark = $state(0),
    season = $state(0),
    answer = $state(""),
    note = $state("");
  const features = [
    "A narrow red bill, sharp enough to take small fish at the surface.",
    "Long, pointed wings fold in before a plunge.",
    "Two streamers form a deep fork in the tail.",
  ];
  const stops = [
    "Northern nesting grounds",
    "Atlantic passage",
    "Southern feeding grounds",
    "The return north",
  ];
</script>

<Folio id={3}>
  <section id="s1" aria-label="Front cover" tabindex="-1" class="pin fly">
    <div class="stage">
      <small>✳ &nbsp; Coastal field guides　 /　 № 03</small>
      <h1>Borrowed<br /><i>Wings</i></h1>
      <div class="photo q0"></div>
      <svg class="tern" aria-hidden="true" viewBox="0 0 500 300">
        <path
          pathLength="1"
          d="M15 183Q40 166 67 147Q93 114 159 125Q260 26 481 13Q422 35 360 100L234 173L451 215L352 211L470 252Q265 202 174 211Q102 211 68 168Z"
        />
        {#each Array(18) as _, i}
          <path
            pathLength="1"
            d={
              "M" +
              (452 - i * 6) +
              " " +
              (22 + i * 4) +
              " Q333 " +
              (50 + i * 3) +
              " " +
              (197 + i * 2) +
              " " +
              (130 + i * 2)
            }
          />
        {/each}
        <path pathLength="1" d="M127 124Q83 35 21 23Q32 97 90 144M54 160L80 148L114 153" />
      </svg>
      <aside>Fig. 1<br />Sterna paradisaea</aside>
      <small>Arctic tern　 ·　 Scroll to unfold ↓</small>
    </div>
  </section>
  <section id="s2" aria-label="Observation" tabindex="-1" class="note">
    <b>01</b>
    <h2>One bird.<br /><i>Two summers.</i></h2>
    <p>
      On the longest day the bird faces into the wind. By our winter it will have found another long
      day at the other end of the earth.
    </p>
  </section>
  <section id="s3" aria-label="Anatomy" tabindex="-1" class="pin diagram">
    <div class="stage">
      <div class="photo q0"></div>
      <div>
        <small>Identification key</small>
        <h2>Look closely</h2>
        {#each ["Bill", "Wing", "Tail"] as part, i}
          <button class="act" aria-pressed={i === mark} onclick={() => (mark = i)}>{part}</button>
        {/each}
        <p>{features[mark]}</p>
      </div>
    </div>
  </section>
  <section id="s4" aria-label="Feather" tabindex="-1" class="study">
    <div>
      <small>Study 01</small>
      <h2>A shaft that bends</h2>
      <p>
        Long outer feathers cut a narrow point in the air. The inner feathers overlap like tiles.
      </p>
    </div>
    <svg viewBox="0 0 400 210" aria-hidden="true">
      {#each Array(24) as _, j}
        <path
          pathLength="1"
          d={"M20 " + (165 - j * 2) + " Q180 " + (0 + j * 3) + " 240 " + (30 + j * 6) + " T380 110"}
        />
      {/each}
    </svg>
  </section>
  <section id="s5" aria-label="Hover" tabindex="-1" class="study">
    <div>
      <small>Study 02</small>
      <h2>Holding still</h2>
      <p>
        Watch the angle of the tail. A tiny adjustment keeps the bill fixed over a patch of water.
      </p>
    </div>
    <svg viewBox="0 0 400 210" aria-hidden="true">
      {#each Array(24) as _, j}
        <path
          pathLength="1"
          d={
            "M20 " + (165 - j * 2) + " Q180 " + (90 + j * 3) + " 240 " + (30 + j * 6) + " T380 110"
          }
        />
      {/each}
    </svg>
  </section>
  <section id="s6" aria-label="Dive" tabindex="-1" class="study">
    <div>
      <small>Study 03</small>
      <h2>The vanishing act</h2>
      <p>
        The head goes first. A crease appears in the sea and, a second later, the bird comes up with
        a flash of silver.
      </p>
    </div>
    <svg viewBox="0 0 400 210" aria-hidden="true">
      {#each Array(24) as _, j}
        <path
          pathLength="1"
          d={
            "M20 " + (165 - j * 2) + " Q180 " + (180 + j * 3) + " 240 " + (30 + j * 6) + " T380 110"
          }
        />
      {/each}
    </svg>
  </section>
  <section id="s7" aria-label="Flight" tabindex="-1" class="pin route">
    <div class="stage">
      <h2>Follow the light</h2>
      <svg viewBox="0 0 600 220">
        <path pathLength="1" d="M10 40 C300 -60 50 200 220 170S470 0 590 180" />
        <circle cx={[10, 163, 314, 590][season]} cy={[40, 143, 125, 180][season]} r="10" />
      </svg>
      <p>{stops[season]}</p>
      <input type="range" min="0" max="3" aria-label="Journey" bind:value={season} />
    </div>
  </section>
  <section id="s8" aria-label="Departure" tabindex="-1" class="note">
    <b>02</b>
    <h2>The small hours</h2>
    <p>
      A pair leaves the colony together. Their shadows slide down the cliff and meet at the
      waterline.
    </p>
  </section>
  <section id="s9" aria-label="Passage" tabindex="-1" class="note">
    <b>03</b>
    <h2>A floating table</h2>
    <p>Where two currents meet, food gathers near the surface. The flock pauses to feed.</p>
  </section>
  <section id="s10" aria-label="South" tabindex="-1" class="note">
    <b>04</b>
    <h2>Ice edge</h2>
    <p>The margin of the pack ice moves. So does the feeding ground.</p>
  </section>
  <section id="s11" aria-label="North" tabindex="-1" class="note">
    <b>05</b>
    <h2>A long way home</h2>
    <p>The route back bends away from the route out. A wind can be a road.</p>
  </section>
  <section id="s12" aria-label="Nest" tabindex="-1" class="pin egg">
    <div class="stage">
      <div class="photo a2 q0"></div>
      <h2>Almost <i>invisible.</i></h2>
    </div>
  </section>
  <section id="s13" aria-label="Ground" tabindex="-1" class="margin">
    <small>Colony / 1</small>
    <h2>A shallow scrape</h2>
    <p>A nest may be no more than a dent in shingle, lined with fragments of dry grass.</p>
  </section>
  <section id="s14" aria-label="Camouflage" tabindex="-1" class="margin">
    <small>Colony / 2</small>
    <h2>Broken colour</h2>
    <p>
      Small dark flecks interrupt the outline of an egg. Look away and the whole clutch disappears.
    </p>
  </section>
  <section id="s15" aria-label="Call" tabindex="-1" class="margin">
    <small>Colony / 3</small>
    <h2>Above the colony</h2>
    <p>A thin, sharp call passes along the rocks. Raised voices mean it is time to step back.</p>
  </section>
  <section id="s16" aria-label="Chick" tabindex="-1" class="margin">
    <small>Colony / 4</small>
    <h2>First shelter</h2>
    <p>The young bird waits under the curve of a wing. Both parents return with fish.</p>
  </section>
  <section id="s17" aria-label="Distance" tabindex="-1" class="margin">
    <small>Colony / 5</small>
    <h2>A quiet observer</h2>
    <p>
      Stay on the path. Sketch the flight from a distance and leave the nesting ground undisturbed.
    </p>
  </section>
  <section id="s18" aria-label="Field test" tabindex="-1" class="test">
    <h2>Which tail?</h2>
    {#each ["Square", "Forked", "Rounded"] as x}
      <button class="act" onclick={() => (answer = x)}>{x}</button>
    {/each}
    <p>
      {answer === "Forked"
        ? "Yes. Look for the two long streamers."
        : answer
          ? "Try the silhouette with two points."
          : "Identify the tern from below."}
    </p>
  </section>
  <section id="s19" aria-label="Your sighting" tabindex="-1" class="test">
    <h2>Field notebook</h2>
    <input
      type="text"
      aria-label="Sighting"
      bind:value={note}
      placeholder="Place, date, behaviour…"
    />
  </section>
  <section id="s20" aria-label="Journal slip" tabindex="-1" class="test">
    <small>Detachable field slip</small>
    <h2>Arctic tern</h2>
    <p>{note || "No sighting recorded"}</p>
    <a
      class="act"
      href={"data:text/plain;charset=utf-8," + encodeURIComponent("Arctic tern — " + note)}
      download="sighting.txt"
    >
      Save observation ↓
    </a>
  </section>
</Folio>
