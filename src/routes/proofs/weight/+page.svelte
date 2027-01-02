<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  import { onMount } from "svelte";
  let kg = $state(25),
    lift = $state(0.18),
    pick = $state(0),
    seat = $state(0),
    night = $state("Friday");
  const plays = ["The Glass Orchard", "House of Echoes", "Salt Waltz"];
  onMount(() => {
    let a = 0,
      speed = 0,
      then = performance.now();
    function step(t: number) {
      const dt = Math.min((t - then) / 1000, 0.05);
      then = t;
      speed += ((kg / 100 - lift) * 34 - 5.4 * speed) * dt;
      if (Math.abs(speed) > 0.0001) lift = Math.max(0, Math.min(1, lift + speed * dt));
      a = requestAnimationFrame(step);
    }
    step(then);
    return () => cancelAnimationFrame(a);
  });
</script>

<Folio id={7}>
  <section id="s1" aria-label="Overture" tabindex="-1" class="pin velvet">
    <div class="stage">
      <div class="photo a1 q3 full"></div>
      <small>The fly tower　 /　 Season IX</small>
      <h1>Dead<i>weight</i></h1>
      <p>Three productions. One stage.</p>
    </div>
  </section>
  <section id="s2" aria-label="Fly system" tabindex="-1" class="rig">
    <div class="rope" style:--lift={lift}>
      <i>⚜</i><b>{kg}</b>
      <h2>Act I</h2>
    </div>
    <div>
      <h2>Raise the flat</h2>
      <label>
        {kg} kg of counterweight<input
          type="range"
          aria-label="Mass"
          min="0"
          max="100"
          bind:value={kg}
        />
      </label>
      <p>{kg >= 70 ? "The orchard is clear." : "Add weight to reveal the opening cue."}</p>
    </div>
  </section>
  <section id="s3" aria-label="The Glass Orchard" tabindex="-1" class="pin show">
    <div class="stage">
      <small>01　/　Opera</small><b>♧</b>
      <h2>The Glass Orchard</h2>
    </div>
  </section>
  <section id="s4" aria-label="Opera story" tabindex="-1" class="play">
    <blockquote>
      A gardener grows a single transparent pear. At sunrise every voice in the valley can be heard
      inside it.
    </blockquote>
    <button class="act" onclick={() => (pick = 0)}>
      {pick === 0 ? "On your bill ✓" : "Add to evening"}
    </button>
  </section>
  <section id="s5" aria-label="Opera stage" tabindex="-1" class="plan">
    <small>The Glass Orchard / Cue sheet</small>
    <p>Overhead branches descend. The soprano enters through the leaves.</p>
  </section>
  <section id="s6" aria-label="House of Echoes" tabindex="-1" class="pin show">
    <div class="stage">
      <small>02　/　Drama</small><b>⌂</b>
      <h2>House of Echoes</h2>
    </div>
  </section>
  <section id="s7" aria-label="Drama story" tabindex="-1" class="play">
    <blockquote>
      Two sisters sell the house but cannot agree who owns the sound of the stairs.
    </blockquote>
    <button class="act" onclick={() => (pick = 1)}>
      {pick === 1 ? "On your bill ✓" : "Add to evening"}
    </button>
  </section>
  <section id="s8" aria-label="Drama stage" tabindex="-1" class="plan">
    <small>House of Echoes / Cue sheet</small>
    <p>A staircase hangs above the empty stage until the second sister arrives.</p>
  </section>
  <section id="s9" aria-label="Salt Waltz" tabindex="-1" class="pin show">
    <div class="stage">
      <small>03　/　Dance</small><b>✳</b>
      <h2>Salt Waltz</h2>
    </div>
  </section>
  <section id="s10" aria-label="Dance story" tabindex="-1" class="play">
    <blockquote>Six dancers leave a map of the sea in salt on a black floor.</blockquote>
    <button class="act" onclick={() => (pick = 2)}>
      {pick === 2 ? "On your bill ✓" : "Add to evening"}
    </button>
  </section>
  <section id="s11" aria-label="Dance stage" tabindex="-1" class="plan">
    <small>Salt Waltz / Cue sheet</small>
    <p>Low sidelights make every grain cast a shadow.</p>
  </section>
  <section id="s12" aria-label="Company" tabindex="-1" class="plan">
    <details>
      <summary>Company</summary>
      <p>The singers work without microphones. The orchestra sits behind a gauze wall.</p>
    </details>
  </section>
  <section id="s13" aria-label="Wardrobe" tabindex="-1" class="plan">
    <details>
      <summary>Wardrobe</summary>
      <p>Indigo aprons become the sea when the dancers turn them inside out.</p>
    </details>
  </section>
  <section id="s14" aria-label="Scene dock" tabindex="-1" class="plan">
    <details>
      <summary>Scene dock</summary>
      <p>The painted orchard packs flat into twelve timber frames.</p>
    </details>
  </section>
  <section id="s15" aria-label="Interval" tabindex="-1" class="plan">
    <details>
      <summary>Interval</summary>
      <p>The courtyard opens twenty minutes after the first curtain.</p>
    </details>
  </section>
  <section id="s16" aria-label="Access" tabindex="-1" class="plan">
    <details>
      <summary>Access</summary>
      <p>Use the side gate for the stalls. Captions are projected over the arch on Friday.</p>
    </details>
  </section>
  <section id="s17" aria-label="Performance" tabindex="-1" class="play">
    <h2>{plays[pick]}</h2>
    {#each ["Friday", "Saturday", "Sunday"] as d}
      <button class="act" aria-pressed={d === night} onclick={() => (night = d)}>{d}</button>
    {/each}
  </section>
  <section id="s18" aria-label="Seating" tabindex="-1" class="seats">
    <small>Stage / Row B</small>
    <div>
      {#each Array(8) as _, i}
        <button aria-pressed={seat === i} onclick={() => (seat = i)}>{i + 1}</button>
      {/each}
    </div>
  </section>
  <section id="s19" aria-label="Playbill" tabindex="-1" class="play">
    <small>Souvenir · fictional season</small>
    <h2>{night} / B{seat + 1}</h2>
    <a
      download="playbill.txt"
      href={
        "data:text/plain," + encodeURIComponent(plays[pick] + " · " + night + " · B" + (seat + 1))
      }
    >
      Download {plays[pick]} ↓
    </a>
  </section>
  <section id="s20" aria-label="Curtain call" tabindex="-1" class="velvet">
    <div class="photo a1 q3 full"></div>
    <h2>Fin.</h2>
  </section>
</Folio>
