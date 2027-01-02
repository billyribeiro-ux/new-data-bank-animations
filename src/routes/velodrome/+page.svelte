<script lang="ts">
  import { onMount, tick } from "svelte";
  import Lenis from "lenis";
  import { gsap } from "gsap";
  import "lenis/dist/lenis.css";
  import "@fontsource/barlow-condensed/latin-900.css";
  import "@fontsource/barlow-condensed/latin-900-italic.css";
  import "@fontsource/instrument-serif/latin-400-italic.css";
  import "@fontsource/space-mono/latin-400.css";
  import "./race.css";
  import { chapters, plates, sectors, notes, ticketFile, type Chapter } from "./edition";

  const pad = (n: number) => String(n).padStart(2, "0");
  let menu: HTMLDialogElement, story: HTMLElement, reel: HTMLDivElement;
  let picture = $state("");
  $effect(() => {
    const index = pick;
    picture = "";
    const img = new Image();
    img.src = "/velodrome/" + (index < 4 ? "negatives" : "final") + ".webp";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 460;
      c.height = 308;
      c.getContext("2d")?.drawImage(
        img,
        (index % 2) * 768 + 4,
        (index % 4 > 1 ? 512 : 0) + 4,
        760,
        504,
        0,
        0,
        460,
        308,
      );
      picture = c.toDataURL("image/jpeg", 0.88);
    };
    return () => {
      img.onload = null;
    };
  });
  let active = $state(0),
    solo = $state(0),
    still = $state(false);
  let sector = $state(0),
    teeth = $state(49),
    rear = $state(15),
    clock = $state(0),
    pick = $state(0);
  let running = $state(false),
    sounded = $state(false);
  let chain = $derived(((teeth / rear) * 2.1).toFixed(2));
  let transport: Lenis | undefined, sound: AudioContext | undefined;
  let replay = 0,
    bellTimer = 0;
  function halt() {
    cancelAnimationFrame(replay);
    running = false;
  }
  function play() {
    if (running) {
      halt();
      return;
    }
    if (clock >= 700) clock = 0;
    const base = performance.now() - clock * 7;
    running = true;
    function frame(t: number) {
      clock = Math.max(0, Math.min(700, Math.round((t - base) / 7)));
      if (clock < 700) replay = requestAnimationFrame(frame);
      else halt();
    }
    replay = requestAnimationFrame(frame);
  }
  function ring() {
    sounded = true;
    clearTimeout(bellTimer);
    bellTimer = window.setTimeout(() => (sounded = false), 950);
    if (!window.AudioContext) return;
    sound ??= new AudioContext();
    void sound.resume();
    for (const f of [725, 1102, 1795, 2262]) {
      const gain = sound.createGain(),
        osc = sound.createOscillator(),
        now = sound.currentTime;
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
      osc.connect(gain).connect(sound.destination);
      osc.start();
      osc.stop(now + 1.8);
    }
  }
  function position(el: HTMLElement) {
    return el.getBoundingClientRect().top + scrollY;
  }
  function nav(e: MouseEvent, chapter: Chapter) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    menu.close();
    if (solo) return;
    e.preventDefault();
    const el = document.getElementById(chapter[0]);
    if (!el) return;
    history.pushState(history.state, "", "#" + chapter[0]);
    el.focus({ preventScroll: true });
    if (transport) {
      transport.start();
      transport.scrollTo(position(el), { duration: 1.15, force: true });
    } else window.scrollTo(0, position(el));
  }
  function openMenu() {
    transport?.stop();
    menu.showModal();
  }
  onMount(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const id = Number(new URLSearchParams(location.search).get("solo"));
    if (Number.isInteger(id) && id > 0 && id <= chapters.length) {
      solo = id;
      active = id - 1;
    }

    const intro = story.querySelector(".front") as HTMLElement;
    const mover = story.querySelector(".rider") as HTMLElement;
    const stage = story.querySelector(".poster") as HTMLElement;
    let clear = () => {};
    let revision = 0;
    async function setup() {
      const previous = active;
      const current = ++revision;
      clear();
      still = mq.matches || !!solo;
      await tick();
      if (current !== revision) return;
      if (solo) {
        window.scrollTo(0, 0);
        return;
      }
      const sections = chapters.map(([id]) => document.getElementById(id)!);
      const motion = !still;
      const clamp = (p: number) => Math.min(1, Math.max(0, p));
      const ctx = gsap.context(() => {}, story);
      let tl: gsap.core.Timeline | undefined;
      let offsets: number[] = [],
        heights: number[] = [],
        h = 0,
        len = 0,
        width = 0;
      function measure() {
        offsets = sections.map(position);
        heights = sections.map((el) => el.offsetHeight);
        h = stage.clientHeight;
        len = intro.clientHeight - h;
        width = reel.scrollWidth - reel.clientWidth;
        if (motion)
          ctx.add(() => {
            tl?.kill();
            const x = stage.clientWidth * 0.5 - mover.offsetLeft - mover.offsetWidth * 0.783;
            const y = h * 0.5 - mover.offsetTop - mover.offsetHeight * 0.75;
            tl = gsap
              .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
              .fromTo(
                ".cover-copy",
                { yPercent: 0, opacity: 1 },
                { yPercent: -24, opacity: 0, duration: 0.31 },
                0,
              )
              .fromTo(
                ".rails",
                { xPercent: 0, yPercent: 0, opacity: 1 },
                { xPercent: -40, yPercent: 23, opacity: 0, duration: 0.41 },
                0,
              )
              .fromTo(
                ".rider",
                { x: 0, y: 0, rotation: 0, scale: 1 },
                { x, y, rotation: -12, scale: 2.12, duration: 0.49 },
                0,
              )
              .fromTo(".hubtype", { opacity: 0 }, { opacity: 1, duration: 0.13 }, 0.27)
              .to(".hubtype", { opacity: 0, duration: 0.12 }, 0.53)
              .fromTo(".seal", { scale: 0 }, { scale: 1, duration: 0.17 }, 0.31)
              .fromTo(
                ".proof",
                { clipPath: "circle(0% at 50% 50%)" },
                { clipPath: "circle(75% at 50% 50%)", duration: 0.37 },
                0.56,
              )
              .fromTo(
                ".proof figure",
                { rotation: -10, scale: 1.55 },
                { rotation: 2, scale: 1, duration: 0.37 },
                0.63,
              );
          });
        update();
      }
      function update() {
        const y = scrollY;
        let n = 0;
        while (n < sections.length - 1 && offsets[n + 1] <= y + innerHeight * 0.26) n++;
        if (y + innerHeight >= document.documentElement.scrollHeight - 2) n = sections.length - 1;
        if (active !== n) {
          active = n;
          if (n !== 12) halt();
        }
        if (!motion) return;
        tl?.progress(clamp(y / len));
        for (let i = 3; i < sections.length; i++) {
          const delta = y - offsets[i];
          if (delta < -innerHeight * 1.2 || delta > heights[i] + innerHeight * 0.2) continue;
          const el = sections[i],
            p = clamp((delta + innerHeight) / (heights[i] + innerHeight));
          el.style.setProperty("--p", p.toFixed(4));
          el.style.setProperty(
            "--enter",
            clamp((delta + innerHeight) / Math.min(innerHeight * 0.78, heights[i] * 0.94)).toFixed(
              4,
            ),
          );
          const read = clamp(delta / Math.max(1, heights[i] - h));
          if (i === 8) reel.style.transform = "translate3d(" + -width * read + "px,0,0)";
          if (i === 11) el.style.setProperty("--s", read.toFixed(4));
        }
      }
      if (motion) {
        transport = new Lenis({ lerp: 0.085, smoothWheel: true, autoRaf: true });
      }
      const observer = new ResizeObserver(measure);
      observer.observe(story);
      observer.observe(stage);
      measure();
      window.addEventListener("scroll", update, { passive: true });
      const anchor = sections.find((el) => "#" + el.id === location.hash);
      if (anchor && current === 1) {
        window.scrollTo(0, position(anchor));
        update();
      }
      if (current > 1) {
        window.scrollTo(0, position(sections[previous]));
        update();
      }
      clear = () => {
        observer.disconnect();
        window.removeEventListener("scroll", update);
        transport?.destroy();
        transport = undefined;
        ctx.revert();
        reel.style.transform = "";
      };
    }
    void setup();
    const refresh = () => void setup();
    mq.addEventListener("change", refresh);
    return () => {
      revision++;
      clear();
      halt();
      clearTimeout(bellTimer);
      void sound?.close();
      mq.removeEventListener("change", refresh);
    };
  });
</script>

<svelte:head>
  <title>Velodrome — The final lap · Slipstream Press</title>
  <meta
    name="description"
    content="One lap, two sprinters and a gap of twelve milliseconds. An illustrated cycling journal from a fictional night in Milan, 1978."
  />
  <meta name="theme-color" content="#fa4326" />
  <link rel="preload" as="image" href="/velodrome/sprint.webp" />
</svelte:head>

{#snippet logo()}
  <svg class="wing" viewBox="0 0 76 36" fill="currentColor" aria-hidden="true">
    <path d="M0 2h57v6H7zm10 9h36v6H17zm10 9h27v6H27zm10 9h27v5H36z" />
    <circle cx="57" cy="18" r="17" />
    <circle cx="57" cy="18" r="10.4" fill="var(--base)" />
    <circle cx="57" cy="18" r="5.7" />
  </svg>
{/snippet}
{#snippet arrow(turn = 0)}
  <svg
    style:transform={"rotate(" + turn + "deg)"}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    aria-hidden="true"
  >
    <path d="M2 12H22M13 3l9 9-9 9" />
  </svg>
{/snippet}
{#snippet photo(i: number)}
  <div
    class={["plate", { second: i > 3 }]}
    role="img"
    aria-label={plates[i]}
    style:background-position={(i % 2 ? "99.7%" : "0.3%") + " " + (i % 4 > 1 ? "99.7%" : "0.3%")}
  ></div>
{/snippet}
{#snippet tag(n: number)}
  <div class="tag mono"><i></i>{pad(n)} / {chapters[n - 1][1]}</div>
{/snippet}

<div class={["velo", { still, solo: !!solo }]} data-sveltekit-reload bind:this={story}>
  <div class="grain"></div>
  <div class={["toolbar", { home: active === 0 && !solo }]}>
    {#if active === 0 && !solo}
      <a class="brand" href="#cover" onclick={(e) => nav(e, chapters[0])}>
        {@render logo()}Slipstream<span>®</span>
      </a>
      <span class="middle mono">Independent cycling journal</span>
    {:else}
      <a
        class="chip mono"
        href={"/velodrome/#" + chapters[active][0]}
        onclick={(e) => nav(e, chapters[0])}
      >
        {@render arrow(solo ? 180 : -90)} {solo ? "Full story" : pad(active + 1) + " / 20"}
      </a>
    {/if}
    <button class="index mono" onclick={openMenu} aria-haspopup="dialog">
      Index <span></span>
    </button>
  </div>
  <dialog
    bind:this={menu}
    onclose={() => transport?.start()}
    data-lenis-prevent
    aria-label="Chapter index"
  >
    <div class="menutop">
      <b>Race index</b><button class="mono" onclick={() => menu.close()}>Close ✕</button>
    </div>
    <div class="contents">
      {#each chapters as c, i}
        <div class={{ current: i === active }}>
          <a href={"/velodrome/#" + c[0]} onclick={(e) => nav(e, c)}>
            <small>{pad(i + 1)}</small>{c[1]}
          </a><a
            class="alone"
            href={"/velodrome/?solo=" + (i + 1)}
            aria-label={"Open " + c[1] + " alone"}
            title="Isolated section"
          >
            {@render arrow(-45)}
          </a>
        </div>
      {/each}
    </div>
    <p class="mono">Select a title to jump · ↗ opens an isolated section</p>
  </dialog>
  <main>
    <div class="front" hidden={solo > 3}>
      {#if !still}
        {#each chapters.slice(0, 3) as ch, i}
          <div class="locator" style:top={i * 135 + "svh"} tabindex="-1" id={ch[0]}></div>
        {/each}
      {/if}
      <div class="poster">
        <section
          id={still ? "cover" : undefined}
          class="cover-scene"
          tabindex="-1"
          hidden={!!solo && solo !== 1}
        >
          <svg viewBox="0 0 1500 500" preserveAspectRatio="none" class="rails" aria-hidden="true">
            {#each [0, 26, 52, 78, 104] as dy}
              <path
                transform={"translate(0 " + dy + ")"}
                d="M-100 65C410 85 695 590 1620 70"
                fill="none"
                stroke="currentColor"
                stroke-width="13"
              />
            {/each}
          </svg>
          <div class="cover-copy">
            <h1 aria-label="Velodrome">
              <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
                <text
                  x="-3"
                  y="193"
                  font-size="267"
                  textLength="1004"
                  lengthAdjust="spacingAndGlyphs"
                  fill="currentColor"
                >
                  VELODROME
                </text>
              </svg>
            </h1>
            <div class="edition mono">
              <b>Vol. 01</b><span>Milano, Italia<br />12 Set. 1978</span>
            </div>
            <div class="cover-end">
              <div class="subtitle">The final lap<span>.</span></div>
              <a href="#hub" class="scroll mono" onclick={(e) => nav(e, chapters[1])}>
                Scroll to ride <i>{@render arrow(90)}</i>
              </a>
            </div>
          </div>
          <img
            class="rider"
            src="/velodrome/sprint.webp"
            width="1536"
            height="1024"
            fetchpriority="high"
            alt="A track cyclist in a deep sprint, printed in black and white."
          />
        </section>
        <section
          id={still ? "hub" : undefined}
          class="hub-scene"
          tabindex="-1"
          hidden={!!solo && solo !== 2}
        >
          <div class="hubtype">
            <b>250</b><i>metres</i>
            <p class="mono">One turn of the track</p>
          </div>
          <div class="seal" aria-hidden="true">+</div>
        </section>
        <section
          id={still ? "proof" : undefined}
          class="proof-scene"
          tabindex="-1"
          hidden={!!solo && solo !== 3}
        >
          <div class="proof">
            <div class="proofword">MILANO</div>
            <figure>
              {@render photo(0)}
              <figcaption class="mono">Plate 01 <span>Pista Ovest • 18:42</span> +</figcaption>
            </figure>
            <div class="proofcredit mono">The evening meeting &nbsp; / &nbsp; 35 mm</div>
          </div>
        </section>
      </div>
    </div>

    <section id="dispatch" class="paper spread" tabindex="-1" hidden={!!solo && solo !== 4}>
      {@render tag(4)}
      <div class="dispatch">
        <div class="mono">Pista Ovest<br />12 September 1978<br />From the infield</div>
        <div>
          <h2>By the time the crowd stood up, <em>it was over.</em></h2>
          <p>
            From the press box I could see two white socks, a flash of chrome and nothing between
            the tyres. Down at the rail, a man had already handed the flowers to the wrong rider.
          </p>
          <svg viewBox="0 0 275 90" class="mark" aria-label="Signed, N. Riva">
            <path
              pathLength="1"
              d="M10 72Q68 -40 39 48T91 12Q56 94 84 50T100 45L120 32M149 15L111 74Q143 -17 192 14Q212 38 135 42L207 71M175 54Q195 20 189 41T217 27Q201 72 225 38T237 42Q252 14 241 47L264 33M33 83L254 54"
            />
          </svg>
          <div class="mono">Nina Riva / Race editor</div>
        </div>
      </div>
    </section>
    <section id="course" class="ink spread" tabindex="-1" hidden={!!solo && solo !== 5}>
      {@render tag(5)}
      <div class="pair">
        <div class="track">
          <svg viewBox="0 0 640 400" fill="none" aria-label="Four sectors of the oval track">
            {#each [0, 1, 2, 3, 4, 5, 6, 7, 8] as n}
              <rect
                x={24 + n * 10}
                y={30 + n * 10}
                width={592 - n * 20}
                height={340 - n * 20}
                rx={170 - n * 10}
                stroke={n === 3 ? "#fb4928" : "currentColor"}
                stroke-width={n === 3 ? 5 : 1.4}
              />
            {/each}
            <path d="M320 286v95" stroke="currentColor" stroke-width="6" />
            <circle
              cx="320"
              cy="340"
              r="15"
              fill="var(--red)"
              stroke="var(--paper)"
              stroke-width="4"
              style:transform={
                "translate(" +
                [0, 266, 0, -266][sector] +
                "px," +
                [0, -140, -280, -140][sector] +
                "px)"
              }
            />
          </svg>
          <strong>{sectors[sector][1]}</strong>
        </div>
        <div>
          <div class="choices">
            {#each sectors as s, i}
              <button aria-label={s[0]} aria-pressed={i === sector} onclick={() => (sector = i)}>
                {pad(i + 1)}
              </button>
            {/each}
          </div>
          <div aria-live="polite">
            <h2>{sectors[sector][0]}</h2>
            <p>{sectors[sector][2]}</p>
          </div>
        </div>
      </div>
    </section>
    <section id="riders" class="paper spread" tabindex="-1" hidden={!!solo && solo !== 6}>
      {@render tag(6)}
      <div class="faces">
        {#each ["Emilio Serra", "Luca Bassi"] as name, i}
          <div>
            <div class="portrait">{@render photo(i ? 5 : 1)}<b>{i ? "08" : "17"}</b></div>
            <h2>{name}</h2>
            <span class="mono">
              {i ? "Torino  /  26 years  /  Black jersey" : "Milano  /  23 years  /  White jersey"}
            </span>
            <p>
              {i
                ? "Bassi likes a long sprint. Give him half a lap of clear boards and he can stay out of reach."
                : "Serra will sit behind another rider until the crowd starts shouting at him to move."}
            </p>
          </div>
        {/each}
      </div>
    </section>
    <section id="drive" class="red spread" tabindex="-1" hidden={!!solo && solo !== 7}>
      {@render tag(7)}
      <div class="pair">
        <div>
          <h2>One turn.</h2>
          <p>
            No freewheel. Every revolution pushes the bike another <b>{chain} metres</b> along the
            track. Try a different ratio.
          </p>
          <label>
            Chainring <output>{teeth} T</output><input
              type="range"
              min="44"
              max="55"
              bind:value={teeth}
            />
          </label>
          <label>
            Rear cog <output>{rear} T</output><input
              type="range"
              min="13"
              max="18"
              bind:value={rear}
            />
          </label>
        </div>
        <div class="gear">
          <svg
            viewBox="-170 -170 340 340"
            aria-hidden="true"
            style:transform={"rotate(" + ((teeth - 49) * 13 + rear * 5) + "deg)"}
          >
            <circle r="144" fill="none" stroke="currentColor" stroke-width="14" />
            {#each Array(teeth) as _, i}
              <path
                d="M-6 -148L-3 -165H3L6 -148"
                transform={"rotate(" + (i * 360) / teeth + ")"}
                fill="currentColor"
              />
            {/each}
          </svg>
          <strong>{chain}<small>m</small></strong>
        </div>
      </div>
    </section>

    <section id="release" class="ink spread release" tabindex="-1" hidden={!!solo && solo !== 8}>
      {@render tag(8)}
      <h2>The slowest<br />part of a sprint<br /><em>is the start.</em></h2>
      <p>
        Three laps. Nobody wants to lead the first two. Bassi waves Serra through. Serra looks away.
      </p>
    </section>
    <section id="break" class="paper strip" tabindex="-1" hidden={!!solo && solo !== 9}>
      <div class="pin">
        {@render tag(9)}
        <div class="roll" bind:this={reel}>
          <h2>Then<br /><em>he goes.</em></h2>
          {#each [3, 2, 6] as n, i}
            <figure>
              {@render photo(n)}
              <figcaption>
                <small>+ {pad(i + 1)}</small>{
                  ["A toe dips.", "Bassi goes high.", "The field disappears."][i]
                }
              </figcaption>
            </figure>
          {/each}
        </div>
      </div>
    </section>
    <section id="chase" class="spread paper" tabindex="-1" hidden={!!solo && solo !== 10}>
      {@render tag(10)}
      <div class="pair">
        <div>
          <h2>Two lengths <em>clear.</em></h2>
          <p>
            At the start of lap two, Bassi has three metres. By the time the official lifts the
            bell, Serra has taken back two of them.
          </p>
        </div>
        <div class="trace">
          <svg
            viewBox="0 0 500 300"
            aria-label="Bassi’s lead peaks at three metres then falls to one"
          >
            {#each [0, 1, 2, 3] as n}
              <path
                d={"M48 " + (266 - n * 78) + "h440"}
                stroke="currentColor"
                stroke-opacity=".4"
              />
              <text x="0" y={270 - n * 78}>{n} M</text>
            {/each}
            <path
              pathLength="1"
              class="line"
              d="M48 266C180 266 150 32 265 32S371 151 488 188"
              fill="none"
              stroke="var(--red)"
              stroke-width="10"
            />
          </svg>
          <div class="mono">Start <span>Bell →</span></div>
        </div>
      </div>
    </section>
    <section id="bell" class="ink spread" tabindex="-1" hidden={!!solo && solo !== 11}>
      {@render tag(11)}
      <div class="pair">
        <div class={["bellphoto", { ringing: sounded }]}>{@render photo(4)}</div>
        <div>
          <h2>One to go.</h2>
          <p>
            For an instant, the only sound that cuts through the shouting is a little brass bell.
          </p>
          <button class="pill" onclick={ring}>
            {sounded ? "Clang!" : "Ring the bell"} <span>♪</span>
          </button>
        </div>
      </div>
    </section>
    <section id="sprint" class="ink sprint" tabindex="-1" hidden={!!solo && solo !== 12}>
      <div class="pin">
        {@render photo(6)}{@render tag(12)}
        <h2>The last <em>200 m</em></h2>
        <p>
          Serra pulls out of the slipstream. For the first time tonight, the two riders can see each
          other.
        </p>
      </div>
    </section>
    <section id="line" class="spread paper" tabindex="-1" hidden={!!solo && solo !== 13}>
      {@render tag(13)}
      <div class="replay-head">
        <h2>At the <em>wire.</em></h2>
        <span class="mono">Finish camera / Diagram</span>
      </div>
      <div class="replay" style:--time={clock}>
        {#each ["Serra", "Bassi"] as rider, i}
          <div>
            <span>{rider}</span><i style:left={65 + (clock - 400 - i * 12) * 0.082 + "%"}></i>
          </div>
        {/each}
        <div class="wire"></div>
      </div>
      <div class="controls">
        <button class="pill" onclick={play}>
          {running ? "Pause" : "Replay"} {running ? "Ⅱ" : "▶"}
        </button>
        <input
          aria-label="Replay in milliseconds"
          type="range"
          min="0"
          max="700"
          step="1"
          bind:value={clock}
          oninput={halt}
        />
        <output>{clock - 400 > 0 ? "+" : ""}{clock - 400} ms</output>
      </div>
      <div class="snaps mono">
        Jump to
        <button
          onclick={() => {
            halt();
            clock = 400;
          }}
        >
          Serra’s finish
        </button>
        /
        <button
          onclick={() => {
            halt();
            clock = 412;
          }}
        >
          Bassi’s finish
        </button>
      </div>
    </section>

    <section id="result" class="red spread" tabindex="-1" hidden={!!solo && solo !== 14}>
      {@render tag(14)}
      <h2>0.012<em>s</em></h2>
      <div class="resultrow"><b>01</b> Emilio Serra <span>1:04.318</span></div>
      <div class="resultrow"><b>02</b> Luca Bassi <span>1:04.330</span></div>
    </section>
    <section id="bench" class="paper spread" tabindex="-1" hidden={!!solo && solo !== 15}>
      {@render tag(15)}
      <div class="pair">
        <div>
          <h2>The extra <em>tooth.</em></h2>
          <p>
            On the workbench, a ring with 48 teeth. On Serra’s bike, one with 49. He had asked for
            the change before the warm-up. In a full turn of the cranks, it bought him fourteen
            centimetres.
          </p>
          <a href="/velodrome/#drive" onclick={(e) => nav(e, chapters[6])} class="pill">
            Test the gears {@render arrow(-45)}
          </a>
        </div>
        <div class="bench">{@render photo(3)}<i>49</i></div>
      </div>
    </section>
    <section id="roll" class="ink spread" tabindex="-1" hidden={!!solo && solo !== 16}>
      {@render tag(16)}
      <h2>Pick a <em>frame.</em></h2>
      <p>Choose the photograph for your race ticket.</p>
      <div class="negatives">
        {#each plates as title, n}
          <button aria-pressed={pick === n} aria-label={title} onclick={() => (pick = n)}>
            {@render photo(n)}<span class="mono">{pad(n + 1)} {pick === n ? " ✓" : ""}</span>
          </button>
        {/each}
      </div>
      <a class="pill" href="/velodrome/#ticket" onclick={(e) => nav(e, chapters[18])}>
        See ticket {@render arrow(90)}
      </a>
    </section>
    <section id="voices" class="paper spread" tabindex="-1" hidden={!!solo && solo !== 17}>
      {@render tag(17)}
      <div class="pair">
        <div class="portrait">{@render photo(1)}</div>
        <div>
          <blockquote>
            “I saw his shadow drop behind mine. That was the only way I knew.”
          </blockquote>
          <div class="mono">E. Serra / Infield, 19:08</div>
        </div>
      </div>
    </section>
    <section id="notes" class="spread paper" tabindex="-1" hidden={!!solo && solo !== 18}>
      {@render tag(18)}
      <h2>Small <em>print.</em></h2>
      {#each notes as note}
        <details>
          <summary>{note[0]}</summary>
          <p>{note[1]}</p>
        </details>
      {/each}
    </section>
    <section id="ticket" class="red spread" tabindex="-1" hidden={!!solo && solo !== 19}>
      {@render tag(19)}
      <div class="ticket">
        <div>{@render photo(pick)}</div>
        <div>
          <small>Milano / 12 Set. 1978</small><b>VELODROME</b><em>The final lap</em><span
            class="mono"
          >
            Frame {pad(pick + 1)} · 0.012 s
          </span>
        </div>
        <div class="stub">№ {pad(pick + 1)}</div>
      </div>
      <div class="ticket-controls">
        <button class="circle" aria-label="Previous photo" onclick={() => (pick = (pick + 7) % 8)}>
          {@render arrow(180)}
        </button>
        <a
          class="pill"
          download={"velodrome-" + pad(pick + 1) + ".svg"}
          href={ticketFile(pick, picture)}
        >
          Save ticket {@render arrow(90)}
        </a>
        <button class="circle" aria-label="Next photo" onclick={() => (pick = (pick + 1) % 8)}>
          {@render arrow()}
        </button>
      </div>
    </section>
    <section id="credits" class="ink spread" tabindex="-1" hidden={!!solo && solo !== 20}>
      {@render tag(20)}
      <div class="last">
        {@render logo()}
        <h2>Slipstream</h2>
      </div>
      <div class="foot">
        <span>Vol. 01 / Velodrome<br />Fictional race · AI-generated imagery</span>
        <button onclick={openMenu}>Index ↗</button>
        <a href="/velodrome/#cover" onclick={(e) => nav(e, chapters[0])}>Back to the start ↑</a>
      </div>
    </section>
  </main>
</div>
