<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  let day = $state(0),
    items = $state<string[]>([]),
    city = $state("Puddle Hill"),
    clouds = $state(4);
  const sky = ["Sunshine", "Showers", "Wind"],
    trips = ["a picnic", "a puddle hunt", "the kite field"];
</script>

<Folio id={5}>
  <section id="s1" aria-label="Channel one" tabindex="-1" class="pin hello">
    <div class="stage">
      <small>● PIP TV　 CHANNEL 05</small>
      <h1>Clay<br />Weather!</h1>
      <div class="photo q1"></div>
      <strong>☀</strong>
    </div>
  </section>
  <section id="s2" aria-label="Location" tabindex="-1" class="town">
    <h2>Reporting from…</h2>
    <input aria-label="Location" type="text" maxlength="25" bind:value={city} />
    <p>Make-believe weather for a day outside.</p>
  </section>
  <section id="s3" aria-label="Weather dial" tabindex="-1" class="switch">
    <h2>Pick the sky</h2>
    {#key day}<div class={"photo pose q" + day}></div>{/key}
    {#each sky as s, i}
      <button aria-pressed={day === i} onclick={() => (day = i)}>
        {["☀", "☂", "≈"][i]}<br />{s}
      </button>
    {/each}
  </section>
  <section id="s4" aria-label="Cloud machine" tabindex="-1" class="pin clouds">
    <div class="stage">
      <div class="bubbles">
        {#each Array(clouds) as _, i}
          <i style:left={((i * 17) % 80) + "%"} style:top={10 + ((i * 19) % 46) + "%"}>☁</i>
        {/each}
      </div>
      <input type="range" aria-label="Cloud count" min="1" max="9" bind:value={clouds} />
      <h2>{clouds} puffs</h2>
    </div>
  </section>
  <section id="s5" aria-label="Morning" tabindex="-1" class="slot">
    <small>8:00 / Morning</small>
    <h2>{["Spread a blanket", "Find your boots", "Tie on a tail"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s6" aria-label="Breakfast" tabindex="-1" class="slot">
    <small>9:00 / Breakfast</small>
    <h2>{["Peel a tangerine", "Warm the cocoa", "Pack a sandwich"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s7" aria-label="First stop" tabindex="-1" class="slot">
    <small>10:00 / First stop</small>
    <h2>{["Follow the bees", "Count the raindrops", "Watch a ribbon fly"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s8" aria-label="Noon" tabindex="-1" class="slot">
    <small>11:00 / Noon</small>
    <h2>{["Find a shady tree", "Eat under cover", "Sit behind the wall"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s9" aria-label="Workshop" tabindex="-1" class="slot">
    <small>12:00 / Workshop</small>
    <h2>{["Press a flower", "Fold a tiny boat", "Make a windsock"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s10" aria-label="Race" tabindex="-1" class="slot">
    <small>13:00 / Race</small>
    <h2>{["Hop over shadows", "Race leaves in a stream", "Run with a pinwheel"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s11" aria-label="Tea break" tabindex="-1" class="slot">
    <small>14:00 / Tea break</small>
    <h2>{["Lemon ice", "Hot toast", "Berry buns"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s12" aria-label="Before home" tabindex="-1" class="slot">
    <small>15:00 / Before home</small>
    <h2>{["Draw the sunset", "Collect a reflection", "Listen to the reeds"][day]}</h2>
    <b>{["☀", "☂", "➵"][day]}</b>
  </section>
  <section id="s13" aria-label="Dressing room" tabindex="-1" class="town">
    <h2>Wear {["a wide hat", "a yellow coat", "a warm scarf"][day]}.</h2>
    <p>Pip’s pick for {city}.</p>
  </section>
  <section id="s14" aria-label="Water bottle" tabindex="-1" class="pack">
    <label><input type="checkbox" value="Water bottle" bind:group={items} /> Water bottle</label>
  </section>
  <section id="s15" aria-label="Sketchbook" tabindex="-1" class="pack">
    <label><input type="checkbox" value="Sketchbook" bind:group={items} /> Sketchbook</label>
  </section>
  <section id="s16" aria-label="Picnic rug" tabindex="-1" class="pack">
    <label><input type="checkbox" value="Picnic rug" bind:group={items} /> Picnic rug</label>
  </section>
  <section id="s17" aria-label="Umbrella" tabindex="-1" class="pack">
    <label><input type="checkbox" value="Umbrella" bind:group={items} /> Umbrella</label>
  </section>
  <section id="s18" aria-label="Spare socks" tabindex="-1" class="pack">
    <label><input type="checkbox" value="Spare socks" bind:group={items} /> Spare socks</label>
  </section>
  <section id="s19" aria-label="Backpack" tabindex="-1" class="town">
    <div class="photo pose q3"></div>
    <h2>{items.length} packed!</h2>
    <p>{items.join(" • ") || "Tick something to take along."}</p>
  </section>
  <section id="s20" aria-label="Outing card" tabindex="-1" class="town">
    <small>Signed by Pip</small>
    <h2>Off to {trips[day]}!</h2>
    <a
      class="act"
      download="outing.txt"
      href={
        "data:text/plain," +
        encodeURIComponent(city + " · " + sky[day] + " · " + trips[day] + " · " + items.join(", "))
      }
    >
      Save my day ↓
    </a>
  </section>
</Folio>
