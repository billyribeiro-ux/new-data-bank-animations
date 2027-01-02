<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  let width = $state(120),
    height = $state(80),
    depth = $state(12),
    finish = $state(0);
  const textures = ["Split", "Honed", "Polished"];
</script>

<Folio id={11}>
  <section id="s1" aria-label="Face" tabindex="-1" class="pin mine">
    <div class="stage">
      <div class="photo full q3"></div>
      <h1>QUARRY<br />CUT.</h1>
      <small>Stone survey / Block 011</small>
    </div>
  </section>
  <section id="s2" aria-label="Bed" tabindex="-1" class="pin shear">
    <div class="stage">
      <div class="photo q3"></div>
      <div class="photo q3"></div>
      <h2>Read the face</h2>
      <p>Find the line where a fine bed rests on coarse stone.</p>
    </div>
  </section>
  <section id="s3" aria-label="Wire" tabindex="-1" class="pin shear">
    <div class="stage">
      <div class="photo q3"></div>
      <div class="photo q3"></div>
      <h2>Cut the block</h2>
      <p>A wire travels through the rock along a plane marked in chalk.</p>
    </div>
  </section>
  <section id="s4" aria-label="Lift" tabindex="-1" class="pin shear">
    <div class="stage">
      <div class="photo q3"></div>
      <div class="photo q3"></div>
      <h2>Free the slab</h2>
      <p>The bed releases. Air enters a gap that has never seen daylight.</p>
    </div>
  </section>
  <section id="s5" aria-label="Width" tabindex="-1" class="dim">
    <label>
      Width <input type="range" aria-label="Width" min="2" max="220" bind:value={width} />
    </label>
    <h2>{width} cm</h2>
  </section>
  <section id="s6" aria-label="Height" tabindex="-1" class="dim">
    <label>
      Height <input type="range" aria-label="Height" min="2" max="220" bind:value={height} />
    </label>
    <h2>{height} cm</h2>
  </section>
  <section id="s7" aria-label="Depth" tabindex="-1" class="dim">
    <label>
      Depth <input type="range" aria-label="Depth" min="2" max="40" bind:value={depth} />
    </label>
    <h2>{depth} cm</h2>
  </section>
  <section id="s8" aria-label="Yield" tabindex="-1" class="yield">
    <small>Volume / m³</small>
    <h2>{((width * height * depth) / 1e6).toFixed(3)}</h2>
    <div style:width={width / 2.2 + "%"} style:height={height / 5 + "vh"}></div>
  </section>
  <section id="s9" aria-label="Split" tabindex="-1" class="finish">
    <button aria-pressed={finish === 0} onclick={() => (finish = 0)}>
      <h2>Split</h2>
      <p>An uneven shadow at every edge　{finish === 0 ? "●" : "○"}</p>
    </button>
  </section>
  <section id="s10" aria-label="Honed" tabindex="-1" class="finish">
    <button aria-pressed={finish === 1} onclick={() => (finish = 1)}>
      <h2>Honed</h2>
      <p>Light held softly on the surface　{finish === 1 ? "●" : "○"}</p>
    </button>
  </section>
  <section id="s11" aria-label="Polished" tabindex="-1" class="finish">
    <button aria-pressed={finish === 2} onclick={() => (finish = 2)}>
      <h2>Polished</h2>
      <p>A sharp reflection of the sky　{finish === 2 ? "●" : "○"}</p>
    </button>
  </section>
  <section id="s12" aria-label="Assembly" tabindex="-1" class="pin built">
    <div class="stage">
      <div class="photo a2 q3 full"></div>
      <h2>From face<br />to façade.</h2>
    </div>
  </section>
  <section id="s13" aria-label="Floor" tabindex="-1" class="detail">
    <small>A.01</small>
    <h2>Floor</h2>
    <p>The joints continue the survey grid inside the museum.</p>
  </section>
  <section id="s14" aria-label="Threshold" tabindex="-1" class="detail">
    <small>A.02</small>
    <h2>Threshold</h2>
    <p>A narrow strip of darker stone takes the wear of a thousand shoes.</p>
  </section>
  <section id="s15" aria-label="Pier" tabindex="-1" class="detail">
    <small>A.03</small>
    <h2>Pier</h2>
    <p>Vertical beds echo the lines on the old quarry wall.</p>
  </section>
  <section id="s16" aria-label="Lintel" tabindex="-1" class="detail">
    <small>A.04</small>
    <h2>Lintel</h2>
    <p>A shadow line separates the long cap from the columns.</p>
  </section>
  <section id="s17" aria-label="Court" tabindex="-1" class="detail">
    <small>A.05</small>
    <h2>Court</h2>
    <p>Sunlight turns the pale stone pink as the day closes.</p>
  </section>
  <section id="s18" aria-label="Offcuts" tabindex="-1" class="detail">
    <small>A.06</small>
    <h2>Offcuts</h2>
    <p>Small wedges become a border in the garden.</p>
  </section>
  <section id="s19" aria-label="Second life" tabindex="-1" class="detail">
    <small>A.07</small>
    <h2>Second life</h2>
    <p>Mark the back of each facing panel so the wall can be reassembled.</p>
  </section>
  <section id="s20" aria-label="Schedule" tabindex="-1" class="yield">
    <small>Your cut / {textures[finish]}</small>
    <h2>{width} × {height} × {depth}</h2>
    <a
      class="act"
      download="cut.txt"
      href={
        "data:text/plain," +
        encodeURIComponent(textures[finish] + " " + [width, height, depth].join(" x ") + " cm")
      }
    >
      Save cut list ↓
    </a>
  </section>
</Folio>
