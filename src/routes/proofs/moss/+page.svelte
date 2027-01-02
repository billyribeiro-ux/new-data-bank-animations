<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  import { onDestroy } from "svelte";
  let levels = $state([40, 20, 0, 10]),
    playing = $state(false),
    ctx: AudioContext | undefined,
    channels: GainNode[] = [],
    meter: AnalyserNode,
    screen: HTMLCanvasElement,
    run = 0;
  const places = ["Creek", "Canopy", "Rain", "Wind"];
  async function play() {
    if (!ctx) {
      ctx = new AudioContext();
      meter = ctx.createAnalyser();
      meter.fftSize = 256;
      meter.connect(ctx.destination);
      for (let j = 0; j < 4; j++) {
        const g = ctx.createGain(),
          noise = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
          d = buffer.getChannelData(0);
        for (let i = 0; i < d.length; i++) {
          const t = i / ctx.sampleRate;
          d[i] =
            (Math.random() * 2 - 1) *
            (0.68 +
              0.25 * Math.sin(2 * Math.PI * t * (j + 1) * 0.4) +
              0.07 * Math.sin(2 * Math.PI * t * 5));
        }
        noise.buffer = buffer;
        noise.loop = true;
        filter.type = "bandpass";
        filter.frequency.value = [710, 2350, 6900, 168][j];
        noise.connect(filter).connect(g).connect(meter);
        g.gain.value = levels[j] / 400;
        channels.push(g);
        noise.start();
      }
    }
    if (playing) await ctx.suspend();
    else await ctx.resume();
    playing = !playing;
    if (run) cancelAnimationFrame(run);
    if (!playing) return;
    const g = screen.getContext("2d")!,
      data = new Uint8Array(128);
    function paint() {
      meter.getByteFrequencyData(data);
      g.clearRect(0, 0, 700, 180);
      g.fillStyle = "#193822";
      for (let i = 0; i < 100; i++) {
        let h = data[i] * 0.78;
        g.fillRect(i * 7, 90 - h / 2, 4, h);
      }
      run = requestAnimationFrame(paint);
    }
    paint();
  }
  $effect(() =>
    levels.forEach((v, i) => {
      if (channels[i] && ctx) channels[i].gain.setTargetAtTime(v / 400, ctx.currentTime, 0.1);
    }),
  );
  onDestroy(() => {
    if (run) cancelAnimationFrame(run);
    void ctx?.close();
  });
</script>

<Folio id={9}>
  <section id="s1" aria-label="Station" tabindex="-1" class="pin radio">
    <div class="stage">
      <small>Forest service • FM 09</small>
      <h1>Moss Radio</h1>
      <div class="photo a1 q1"></div>
      <button onclick={play}>{playing ? "■ Stop" : "▶ Listen"}</button>
    </div>
  </section>
  <section id="s2" aria-label="Tuner" tabindex="-1" class="mixer">
    <canvas width="700" height="180" bind:this={screen}></canvas>
    <h2>Forest levels</h2>
    <button class="act" onclick={play}>{playing ? "Stop broadcast" : "On air"}</button>
  </section>
  <section id="s3" aria-label="Creek" tabindex="-1" class="fader">
    <label>
      <small>Channel 01 / 710 Hz</small>
      <h2>Creek　{levels[0]}%</h2>
      <input aria-label="Creek" type="range" bind:value={levels[0]} />A narrow channel under wet
      stones.
    </label>
  </section>
  <section id="s4" aria-label="Creek route" tabindex="-1" class="path">
    <svg viewBox="0 0 400 150">
      <path d="M0 100 Q110 0 180 80 T400 18" fill="none" stroke="currentColor" pathLength="1" />
    </svg>
    <p>Follow the bank to a fork in the alders.</p>
  </section>
  <section id="s5" aria-label="Creek solo" tabindex="-1" class="soloist">
    <button
      onclick={() => {
        levels = [0, 0, 0, 0];
        levels[0] = 70;
        if (!playing) void play();
      }}
    >
      Isolate creek ↗
    </button>
  </section>
  <section id="s6" aria-label="Canopy" tabindex="-1" class="fader">
    <label>
      <small>Channel 02 / 2350 Hz</small>
      <h2>Canopy　{levels[1]}%</h2>
      <input aria-label="Canopy" type="range" bind:value={levels[1]} />Fine branches combing the
      air.
    </label>
  </section>
  <section id="s7" aria-label="Canopy route" tabindex="-1" class="path">
    <svg viewBox="0 0 400 150">
      <path d="M0 100 Q110 42 180 80 T400 18" fill="none" stroke="currentColor" pathLength="1" />
    </svg>
    <p>Rest below the crown of a great oak.</p>
  </section>
  <section id="s8" aria-label="Canopy solo" tabindex="-1" class="soloist">
    <button
      onclick={() => {
        levels = [0, 0, 0, 0];
        levels[1] = 70;
        if (!playing) void play();
      }}
    >
      Isolate canopy ↗
    </button>
  </section>
  <section id="s9" aria-label="Rain" tabindex="-1" class="fader">
    <label>
      <small>Channel 03 / 6900 Hz</small>
      <h2>Rain　{levels[2]}%</h2>
      <input aria-label="Rain" type="range" bind:value={levels[2]} />A silver hiss on the broadest
      leaves.
    </label>
  </section>
  <section id="s10" aria-label="Rain route" tabindex="-1" class="path">
    <svg viewBox="0 0 400 150">
      <path d="M0 100 Q110 84 180 80 T400 18" fill="none" stroke="currentColor" pathLength="1" />
    </svg>
    <p>Cross the covered footbridge.</p>
  </section>
  <section id="s11" aria-label="Rain solo" tabindex="-1" class="soloist">
    <button
      onclick={() => {
        levels = [0, 0, 0, 0];
        levels[2] = 70;
        if (!playing) void play();
      }}
    >
      Isolate rain ↗
    </button>
  </section>
  <section id="s12" aria-label="Wind" tabindex="-1" class="fader">
    <label>
      <small>Channel 04 / 168 Hz</small>
      <h2>Wind　{levels[3]}%</h2>
      <input aria-label="Wind" type="range" bind:value={levels[3]} />A hollow rumble along the
      ridge.
    </label>
  </section>
  <section id="s13" aria-label="Wind route" tabindex="-1" class="path">
    <svg viewBox="0 0 400 150">
      <path d="M0 100 Q110 126 180 80 T400 18" fill="none" stroke="currentColor" pathLength="1" />
    </svg>
    <p>Leave the trees at the old aerial.</p>
  </section>
  <section id="s14" aria-label="Wind solo" tabindex="-1" class="soloist">
    <button
      onclick={() => {
        levels = [0, 0, 0, 0];
        levels[3] = 70;
        if (!playing) void play();
      }}
    >
      Isolate wind ↗
    </button>
  </section>
  <section id="s15" aria-label="Dawn" tabindex="-1" class="preset">
    <button
      onclick={() => {
        levels = [55, 20, 0, 15];
        if (!playing) void play();
      }}
    >
      Dawn　▶
    </button>
  </section>
  <section id="s16" aria-label="Storm" tabindex="-1" class="preset">
    <button
      onclick={() => {
        levels = [20, 10, 80, 50];
        if (!playing) void play();
      }}
    >
      Storm　▶
    </button>
  </section>
  <section id="s17" aria-label="Still air" tabindex="-1" class="preset">
    <button
      onclick={() => {
        levels = [10, 8, 0, 4];
        if (!playing) void play();
      }}
    >
      Still air　▶
    </button>
  </section>
  <section id="s18" aria-label="Listening log" tabindex="-1" class="mixer">
    <h2>My mix</h2>
    {#each places as s, i}<p>{s} / {levels[i]}%</p>{/each}
    <button class="act" onclick={play}>{playing ? "Mute" : "Listen"}</button>
  </section>
  <section id="s19" aria-label="Takeaway" tabindex="-1" class="mixer">
    <a
      download="forest.txt"
      href={
        "data:text/plain," +
        encodeURIComponent(places.map((s, i) => s + " " + levels[i] + "%").join("\n"))
      }
    >
      Keep mixer settings ↓
    </a>
  </section>
  <section id="s20" aria-label="Station ID" tabindex="-1" class="mixer">
    <h2>Off the trail.</h2>
    <p>Four bands of synthesized noise evoke a forest. Listen at a comfortable level.</p>
  </section>
</Folio>
