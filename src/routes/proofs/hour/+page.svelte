<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  import { onMount } from "svelte";
  let canvas: HTMLCanvasElement,
    hour = $state(9),
    room = $state(""),
    offline = $state(false);
  let model = $state.raw<ReturnType<typeof import("./house").house>>();
  onMount(() => {
    let alive = true;
    const watch = new ResizeObserver(() => model?.draw(hour));
    watch.observe(canvas);
    import("./house")
      .then((m) => {
        if (alive) model = m.house(canvas);
      })
      .catch(() => (offline = true));
    return () => {
      alive = false;
      watch.disconnect();
      model?.dispose();
    };
  });
  $effect(() => {
    model?.draw(hour);
  });
  const rooms = ["East loggia", "Pool suite", "West terrace"];
</script>

<Folio id={4}>
  <section id="s1" aria-label="Arrival" tabindex="-1" class="pin hotel">
    <div class="stage">
      <div class="photo full a1 q2"></div>
      <small>HH　⁕　 A house in the sun</small>
      <h1>Hour House</h1>
      <em>37° N　—　Andalucía</em>
    </div>
  </section>
  <section id="s2" aria-label="Sundial" tabindex="-1" class="dial">
    <div>
      <h2>{hour}:00</h2>
      <p>Drag the sun across the courtyard.</p>
      <input aria-label="Solar hour" type="range" min="6" max="19" bind:value={hour} />
      <p>Best light · {rooms[hour < 11 ? 0 : hour < 16 ? 1 : 2]}</p>
    </div>
    <canvas bind:this={canvas} aria-label="Hotel cutaway with moving shadows"></canvas>
    {#if offline}<p>3D unavailable. Try the light guide below.</p>{/if}
  </section>
  <section id="s3" aria-label="Dawn" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 6} onclick={() => (hour = 6)}>
      <small>06:00</small>
      <h2>Dawn</h2>
      <p>Open the shutters before the courtyard warms.</p>
      <span>{hour === 6 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s4" aria-label="Coffee" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 8} onclick={() => (hour = 8)}>
      <small>08:00</small>
      <h2>Coffee</h2>
      <p>Follow the line of sun across the long breakfast table.</p>
      <span>{hour === 8 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s5" aria-label="Arcade" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 10} onclick={() => (hour = 10)}>
      <small>10:00</small>
      <h2>Arcade</h2>
      <p>The arches make a second corridor out of shadow.</p>
      <span>{hour === 10 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s6" aria-label="Pool" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 12} onclick={() => (hour = 12)}>
      <small>12:00</small>
      <h2>Pool</h2>
      <p>A narrow strip of water doubles the blue of the sky.</p>
      <span>{hour === 12 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s7" aria-label="Siesta" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 14} onclick={() => (hour = 14)}>
      <small>14:00</small>
      <h2>Siesta</h2>
      <p>Read in the deep shade behind the last column.</p>
      <span>{hour === 14 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s8" aria-label="Garden" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 16} onclick={() => (hour = 16)}>
      <small>16:00</small>
      <h2>Garden</h2>
      <p>Orange leaves throw tiny crescents on the plaster.</p>
      <span>{hour === 16 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s9" aria-label="Rooftop" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 18} onclick={() => (hour = 18)}>
      <small>18:00</small>
      <h2>Rooftop</h2>
      <p>The terrace catches the last direct light.</p>
      <span>{hour === 18 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s10" aria-label="Supper" tabindex="-1" class="hourrow">
    <button aria-pressed={hour === 19} onclick={() => (hour = 19)}>
      <small>19:00</small>
      <h2>Supper</h2>
      <p>Small lamps take the place of the sun.</p>
      <span>{hour === 19 ? "☀" : "○"}</span>
    </button>
  </section>
  <section id="s11" aria-label="Light guide" tabindex="-1" class="pin shade">
    <div class="stage">
      <div class="photo full a1 q2"></div>
      <h2>The hour<br />you chose</h2>
      <p>{hour}:00 — {rooms[hour < 11 ? 0 : hour < 16 ? 1 : 2]}</p>
    </div>
  </section>
  <section id="s12" aria-label="East loggia" tabindex="-1" class="room">
    <div class="portal" style:--a="0deg"></div>
    <div>
      <small>01 / Garden level</small>
      <h2>East loggia</h2>
      <p>Soft mornings behind linen curtains.</p>
      <button class="act" onclick={() => (room = "East loggia")}>
        {room === "East loggia" ? "Selected ✓" : "Choose room"}
      </button>
    </div>
  </section>
  <section id="s13" aria-label="Pool suite" tabindex="-1" class="room">
    <div class="portal" style:--a="30deg"></div>
    <div>
      <small>02 / Step-free courtyard</small>
      <h2>Pool suite</h2>
      <p>Reflected light dances across the ceiling.</p>
      <button class="act" onclick={() => (room = "Pool suite")}>
        {room === "Pool suite" ? "Selected ✓" : "Choose room"}
      </button>
    </div>
  </section>
  <section id="s14" aria-label="West terrace" tabindex="-1" class="room">
    <div class="portal" style:--a="60deg"></div>
    <div>
      <small>03 / Upper floor</small>
      <h2>West terrace</h2>
      <p>Two deck chairs facing the hills.</p>
      <button class="act" onclick={() => (room = "West terrace")}>
        {room === "West terrace" ? "Selected ✓" : "Choose room"}
      </button>
    </div>
  </section>
  <section id="s15" aria-label="Plaster" tabindex="-1" class="tips">
    <details>
      <summary>Plaster　＋</summary>
      <p>
        Limewash keeps the memory of the brush. Each spring we put another thin coat over the last.
      </p>
    </details>
  </section>
  <section id="s16" aria-label="Access" tabindex="-1" class="tips">
    <details>
      <summary>Access　＋</summary>
      <p>
        The entrance, pool suite and dining room share one level. The terrace has a flight of
        stairs.
      </p>
    </details>
  </section>
  <section id="s17" aria-label="Kitchen" tabindex="-1" class="tips">
    <details>
      <summary>Kitchen　＋</summary>
      <p>Breakfast runs from eight to eleven. Bread, oranges and olive oil come from the valley.</p>
    </details>
  </section>
  <section id="s18" aria-label="Library" tabindex="-1" class="tips">
    <details>
      <summary>Library　＋</summary>
      <p>Borrow a local walking map and a book of sundials from the shelf by the front desk.</p>
    </details>
  </section>
  <section id="s19" aria-label="Arrival notes" tabindex="-1" class="tips">
    <details>
      <summary>Arrival notes　＋</summary>
      <p>
        The imagined house sits above a village square. Take the shaded arch opposite the fountain.
      </p>
    </details>
  </section>
  <section id="s20" aria-label="Stay card" tabindex="-1" class="card">
    <small>Your stay · Fictional hotel</small>
    <h2>{room || rooms[hour < 11 ? 0 : hour < 16 ? 1 : 2]}</h2>
    <p>A seat in the sun at {hour}:00.</p>
    <a
      class="act"
      download="stay.txt"
      href={
        "data:text/plain," +
        encodeURIComponent(
          "Hour House — " +
            (room || rooms[hour < 11 ? 0 : hour < 16 ? 1 : 2]) +
            " at " +
            hour +
            ":00",
        )
      }
    >
      Keep itinerary ↓
    </a>
  </section>
</Folio>
