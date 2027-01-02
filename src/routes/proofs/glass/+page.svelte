<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  import { onMount } from "svelte";
  import { refract } from "./optic";
  let canvas: HTMLCanvasElement,
    angle = $state(0),
    volume = $state(750),
    coat = $state(0);
  let lens = $state.raw<ReturnType<typeof refract>>();
  onMount(() => {
    lens = refract(canvas);
    return () => lens?.dispose();
  });
  $effect(() => lens?.draw(angle));
  const finish = ["Clear", "Smoke", "Sea blue"];
</script>

<Folio id={10}>
  <section id="s1" aria-label="Vessel" tabindex="-1" class="pin vessel">
    <div class="stage">
      <div class="photo a1 q0 full"></div>
      <h1>Cold　Glass</h1>
      <small>CG / 10　Objects for water</small>
    </div>
  </section>
  <section id="s2" aria-label="Flutes" tabindex="-1" class="optic">
    <div class="photo a1 q0"><canvas bind:this={canvas} width="900" height="600"></canvas></div>
    <div>
      <small>Fluted glass / optical study</small>
      <h2>{angle}°</h2>
      <input aria-label="Rib angle" type="range" max="360" bind:value={angle} />
      <p>
        {
          ["Soft mineral", "Green fig", "White peach", "Sea salt"][
            Math.min(3, Math.floor(angle / 90))
          ]
        }
      </p>
    </div>
  </section>
  <section id="s3" aria-label="Gather" tabindex="-1" class="rib">
    <small>01</small>
    <h2>Gather</h2>
    <p>Lift a bead of molten glass on the pipe.</p>
    <i style:--k="1"></i>
  </section>
  <section id="s4" aria-label="Block" tabindex="-1" class="rib">
    <small>02</small>
    <h2>Block</h2>
    <p>Roll against damp wood to settle the outline.</p>
    <i style:--k="2"></i>
  </section>
  <section id="s5" aria-label="Breath" tabindex="-1" class="rib">
    <small>03</small>
    <h2>Breath</h2>
    <p>Air opens the first hollow in the centre.</p>
    <i style:--k="3"></i>
  </section>
  <section id="s6" aria-label="Ribs" tabindex="-1" class="rib">
    <small>04</small>
    <h2>Ribs</h2>
    <p>A grooved mould presses a lens into every flute.</p>
    <i style:--k="4"></i>
  </section>
  <section id="s7" aria-label="Neck" tabindex="-1" class="rib">
    <small>05</small>
    <h2>Neck</h2>
    <p>Shears draw the shoulder up into a narrow mouth.</p>
    <i style:--k="5"></i>
  </section>
  <section id="s8" aria-label="Anneal" tabindex="-1" class="rib">
    <small>06</small>
    <h2>Anneal</h2>
    <p>Slow cooling releases the strain of the last turn.</p>
    <i style:--k="6"></i>
  </section>
  <section id="s9" aria-label="Cut" tabindex="-1" class="rib">
    <small>07</small>
    <h2>Cut</h2>
    <p>The foot is ground level on a wheel.</p>
    <i style:--k="7"></i>
  </section>
  <section id="s10" aria-label="Polish" tabindex="-1" class="rib">
    <small>08</small>
    <h2>Polish</h2>
    <p>A final pass draws light along the rim.</p>
    <i style:--k="8"></i>
  </section>
  <section id="s11" aria-label="Capacity" tabindex="-1" class="size">
    <h2>{volume} ml</h2>
    <input type="range" aria-label="Capacity" min="250" max="1000" step="250" bind:value={volume} />
    <p>{volume / 250} × 250 ml pours</p>
  </section>
  <section id="s12" aria-label="Clear" tabindex="-1" class="tint">
    <div class="photo a1 q0" style:filter="none"></div>
    <button onclick={() => (coat = 0)}>Clear {coat === 0 ? "●" : "○"}</button>
  </section>
  <section id="s13" aria-label="Smoke" tabindex="-1" class="tint">
    <div class="photo a1 q0" style:filter="grayscale(1) brightness(.75)"></div>
    <button onclick={() => (coat = 1)}>Smoke {coat === 1 ? "●" : "○"}</button>
  </section>
  <section id="s14" aria-label="Sea blue" tabindex="-1" class="tint">
    <div class="photo a1 q0" style:filter="saturate(2.3) hue-rotate(-20deg)"></div>
    <button onclick={() => (coat = 2)}>Sea blue {coat === 2 ? "●" : "○"}</button>
  </section>
  <section id="s15" aria-label="Stopper" tabindex="-1" class="guide">
    <details>
      <summary>Stopper +</summary>
      <p>Lift the ground glass ball by its widest point.</p>
    </details>
  </section>
  <section id="s16" aria-label="Pour" tabindex="-1" class="guide">
    <details>
      <summary>Pour +</summary>
      <p>Hold the lower third and allow a little air in.</p>
    </details>
  </section>
  <section id="s17" aria-label="Table" tabindex="-1" class="guide">
    <details>
      <summary>Table +</summary>
      <p>Set down on cork or folded linen.</p>
    </details>
  </section>
  <section id="s18" aria-label="Care" tabindex="-1" class="guide">
    <details>
      <summary>Care +</summary>
      <p>Rinse the ribs and dry the stopper separately.</p>
    </details>
  </section>
  <section id="s19" aria-label="Storage" tabindex="-1" class="guide">
    <details>
      <summary>Storage +</summary>
      <p>Leave the mouth open between uses.</p>
    </details>
  </section>
  <section id="s20" aria-label="Spec card" tabindex="-1" class="size">
    <small>Selected vessel</small>
    <h2>{finish[coat]} · {volume} ml</h2>
    <a
      class="act"
      href={"data:text/plain," + encodeURIComponent(finish[coat] + " / " + volume + "ml")}
      download="vessel.txt"
    >
      Save specification ↓
    </a>
  </section>
</Folio>
