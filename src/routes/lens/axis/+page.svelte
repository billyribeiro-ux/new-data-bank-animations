<script lang="ts">
  import { onMount } from "svelte";
  import Lenis from "lenis";

  import "@fontsource/space-mono/latin-400.css";
  import "#lib/lens/axis/axis.css";
  const chapters = ["Cover", "Weight", "Slant", "Glyphs", "Designer", "Credits"];
  const axes = [
    ["Weight", "wght", 100, 1000],
    ["Width", "wdth", 25, 151],
    ["Slant", "slnt", -10, 0],
    ["Grade", "GRAD", -200, 150],
    ["Optical size", "opsz", 8, 144],
  ] as const;
  const glyphs = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&?");
  const defaults = [875, 121, -4, 24, 72];
  let values = $state([...defaults]),
    phrase = $state("Elastic"),
    glyph = $state("G"),
    paused = $state(false),
    quiet = $state(false),
    ready = $state(false),
    index = $state(0),
    status = $state("Export CSS ↓");
  let rules = $derived(axes.map((a, i) => '"' + a[1] + '" ' + values[i]).join(", "));
  let root: HTMLElement,
    clock = $state(0),
    x = $state(0),
    y = $state(0),
    travel = $state(0);
  let go = (_n: number) => {};
  const wave = $derived(Math.sin(clock * 0.9));
  const depth = $derived(2.8 + wave * 0.79 + x * 1.5);
  const cut = $derived(Math.pow(Math.max(0, (Math.abs(travel - index) - 0.32) / 0.18), 2));
  const word = $derived(index === 0 ? "AXIS" : "TYPE");
  const levels = Array.from({ length: 38 }, (_, i) => 37 - i);
  async function download() {
    status = "Packing…";
    try {
      const { default: font } =
        await import("@fontsource-variable/roboto-flex/files/roboto-flex-latin-full-normal.woff2?url");
      const { default: license } = await import("#lib/lens/axis/Roboto-OFL.txt?raw");
      const file = await fetch(font);
      if (!file.ok) throw new Error();
      const data = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let i = 0; i < data.length; i += 8192)
        binary += String.fromCharCode(...data.slice(i, i + 8192));
      const css = [
        "/* Roboto Flex Latin · Axis specimen",
        "",
        license,
        "*/",
        "@font-face {",
        '  font-family: "Axis Flex";',
        "  src: url(data:font/woff2;base64," + btoa(binary) + ') format("woff2");',
        "  font-weight: 100 1000;",
        "  font-stretch: 25% 151%;",
        "  font-display: swap;",
        "}",
        "",
        ".axis-specimen {",
        '  font-family: "Axis Flex", sans-serif;',
        "  font-variation-settings: " + rules + ";",
        "  letter-spacing: -0.055em;",
        "}",
      ].join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([css], { type: "text/css" }));
      link.download = "axis-specimen.css";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1500);
      status = "Exported ✓";
    } catch {
      status = "Retry export ↓";
    }
  }
  let toggle = () => {};
  onMount(() => {
    const signal = new AbortController();
    const opts = { signal: signal.signal };
    let lenis: Lenis | undefined,
      raf = 0,
      last = 0,
      tx = 0,
      ty = 0,
      goal = -1;
    let resting = 0,
      elapsed = 0;
    let jump: { from: number; to: number; start: number } | undefined;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const size = () => Math.max(1, (root.offsetHeight - innerHeight) / 5);
    function setup() {
      quiet = mq.matches;
      goal = -1;
      jump = undefined;
      paused = false;
      lenis?.destroy();
      lenis = quiet ? undefined : new Lenis({ lerp: 0.095 });
      root.dataset.engine = lenis ? "lenis" : "native";
    }
    setup();
    toggle = () => {
      paused = !paused;
      if (paused) {
        lenis?.lock();
      } else {
        lenis?.unlock();
        if (goal === -1 && Math.abs(travel - index) > 0.2) go(index);
      }
    };
    let initial = Number(new URLSearchParams(location.search).get("chapter"));

    mq.addEventListener("change", setup, opts);
    go = (n) => {
      goal = Math.min(5, Math.max(0, n));
      jump =
        !paused && lenis && Math.abs(goal - index) > 1
          ? { from: index, to: goal, start: scrollY / size() }
          : undefined;
      if (!lenis) {
        window.scrollTo(0, goal * size());
        goal = -1;
      } else
        lenis.scrollTo(goal * size(), {
          immediate: paused,
          force: true,
          duration: 0.66 + 0.16 * Math.abs(index - goal),
          easing: (t) => t * t * (3 - 2 * t),
          onComplete: () => {
            jump = undefined;
            goal = -1;
          },
        });
    };
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.target instanceof HTMLInputElement || e.altKey || e.metaKey || e.ctrlKey) return;
        const from = goal < 0 ? index : goal;
        if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) go(from + 1);
        else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) go(from - 1);
        else if (e.key === "End") go(5);
        else if (e.key === "Home") go(0);
        else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) toggle();
        else return;
        e.preventDefault();
      },
      opts,
    );
    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX / innerWidth - 0.5;
        ty = e.clientY / innerHeight - 0.5;
      },
      opts,
    );
    window.addEventListener(
      "wheel",
      () => {
        if (!paused) {
          goal = -1;
          jump = undefined;
        }
      },
      opts,
    );
    // Finish an iris cut if a touch or wheel gesture ends inside the aperture.
    window.addEventListener(
      "scroll",
      () => {
        clearTimeout(resting);
        resting = window.setTimeout(() => {
          if (!paused && !quiet && goal === -1 && Math.abs(travel - index) > 0.2) go(index);
        }, 180);
      },
      opts,
    );
    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (initial >= 1 && initial <= 6) {
        const target = (Math.floor(initial) - 1) * size();
        if (lenis) lenis.scrollTo(target, { immediate: true });
        else scrollTo(0, target);
        initial = 0;
      }
      if (!paused) {
        elapsed += dt * 1000;
        lenis?.raf(elapsed);
      }
      const p = Math.max(0, Math.min(5, scrollY / size()));
      if (jump) {
        const u = Math.max(0, Math.min(1, (p - jump.start) / (jump.to - jump.start)));
        index = u < 0.5 ? jump.from : jump.to;
        travel = index + (u < 0.5 ? u : u - 1) * Math.sign(jump.to - jump.from);
      } else {
        index = Math.round(p);
        travel = quiet ? index : p;
      }
      if (!paused && !quiet && index !== 4) {
        clock += dt;
        x += (tx - x) * dt * 6;
        y += (ty - y) * dt * 6;
      }
      if (quiet) {
        clock = 0;
        x = y = 0;
      }
      ready = true;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => {
      clearTimeout(resting);
      signal.abort();
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  });
</script>

<svelte:head>
  <title>AXIS — Roboto Flex specimen</title>
  <meta
    name="description"
    content="A moving specimen of Roboto Flex. Explore its glyphs, set five variation axes and download your own portable CSS."
  />
</svelte:head>
<main
  class="axis-foundry"
  bind:this={root}
  data-ready={ready}
  data-chapter={index + 1}
  data-paused={paused}
  data-reduced={quiet}
>
  <div class={"spread s" + index}>
    <header>
      <button class="signature" onclick={() => go(0)} aria-label="Axis cover">
        <svg viewBox="0 0 60 48" aria-hidden="true" fill="currentColor">
          {#each [0, 1, 2, 3] as i}
            <path transform={"translate(" + i * 11 + " 0)"} d="M0 47L18 1H25L7 47Z" />
          {/each}
        </svg>
        AXIS
      </button>
      <span>Variable type specimen<br />Roboto Flex / Latin</span>
      <div class="buttons">
        {#if !quiet}
          <button
            class="motion"
            onclick={() => toggle()}
            aria-label={paused ? "Resume motion" : "Pause motion"}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
        {/if}
        <button class="designer" onclick={() => go(index === 4 ? 3 : 4)}>
          {index === 4 ? "Glyphs" : "Designer"} ↗
        </button>
      </div>
    </header>
    <div
      class="stage"
      style:transform={
        "perspective(1300px) translateZ(" +
        cut * 220 +
        "px) rotateZ(" +
        (travel - index) * -9 +
        "deg)"
      }
    >
      {#if index === 0 || index === 5}
        <div class="legend">
          <span>{index === 0 ? "01 / 06    Introduction" : "06 / 06    Colophon"}</span><span>
            Variable font &nbsp; [13 axes]
          </span>
        </div>
        <h1
          class="poster"
          aria-label={index === 0 ? "Axis" : "Type"}
          style:transform={
            "perspective(1600px) rotateY(" +
            (x * 13 - 6) +
            "deg) rotateX(" +
            (y * -17 + 4) +
            "deg) rotateZ(-7deg)"
          }
        >
          <svg viewBox="0 0 1240 590" aria-hidden="true" preserveAspectRatio="none">
            <defs>
              <text
                id="axis-face"
                x="39"
                y="408"
                font-size="526"
                textLength="1060"
                lengthAdjust="spacingAndGlyphs"
                style:font-variation-settings={
                  '"wght" ' +
                  Math.round(911 + wave * 78) +
                  ', "opsz" 110, "wdth" 135, "slnt" ' +
                  (-5 + wave * 4)
                }
              >
                {word}
              </text>
            </defs>
            {#each levels as level}
              <use
                href="#axis-face"
                x={level * depth}
                y={level * (3 + y)}
                fill={
                  level === 0 ? "var(--paper)" : level % 4 === 0 ? "var(--accent)" : "var(--ink)"
                }
                stroke="var(--ink)"
                stroke-width={level === 0 ? 0 : 2}
              />
            {/each}
          </svg>
        </h1>
        {#if index === 0}
          <div class="deck">
            <h2>Type in motion.</h2>
            <button onclick={() => go(1)}>Scroll to explore ↓</button>
          </div>
        {:else}
          <footer>
            <p>
              Roboto Flex by Google and Font Bureau.<br />Released under the SIL Open Font License.
            </p>
            <a href="/lens/">Lens gallery ↗</a><button onclick={() => go(0)}>Back to top ↑</button>
          </footer>
        {/if}
      {:else if index === 1}
        <div class="legend"><span>01 / wght</span><span>100 — 1000</span></div>
        <article>
          <h2>Mass follows motion.</h2>
          <div class="mass" aria-label="Weight">
            {#each [..."Weight"] as letter, i}
              {@const weight = Math.round(550 + 450 * Math.cos(clock * 1.8 - i * 0.68 + x * 5))}
              <div>
                <span style:font-variation-settings={'"wght" ' + weight + ', "wdth" 62, "opsz" 90'}>
                  {letter}
                </span><small>{weight}</small>
              </div>
            {/each}
          </div>
        </article>
        <div class="deck">
          <p>Follow each stroke from hairline to heavy.</p>
          <button onclick={() => go(2)}>Next / Slant ↓</button>
        </div>
      {:else if index === 2}
        <div class="legend"><span>02 / slnt</span><span>−10° — 0°</span></div>
        <div class="slip" aria-label="Slant">
          {#each Array(13) as _, i}
            {@const u = 12 - i}
            <b
              aria-hidden="true"
              style:transform={
                "translateZ(" +
                -u * 160 +
                "px) translateX(" +
                (Math.sin(u * 0.45 + clock) * 11 + x * 12) +
                "vw) rotateZ(" +
                (wave * 12 + u * 4 - 7) +
                "deg)"
              }
              style:font-variation-settings={
                '"wght" 880, "slnt" ' + (-5 + wave * 5) + ', "opsz" 78'
              }
            >
              Slant
            </b>
          {/each}
        </div>
        <div class="deck">
          <h2>Lean into it.</h2>
          <button onclick={() => go(3)}>View glyphs ↓</button>
        </div>
      {:else if index === 3}
        <div class="legend"><span>Character set</span><span>64 selections</span></div>
        <div class="glyphs">
          <div class="glyph">
            <span style:font-variation-settings={'"wght" ' + Math.round(650 + wave * 270)}>
              {glyph}
            </span><small>
              U+{glyph.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}
            </small>
          </div>
          <div class="grid">
            {#each glyphs as g}
              <button aria-pressed={g === glyph} onclick={() => (glyph = g)}>{g}</button>
            {/each}
          </div>
        </div>
        <div class="deck">
          <p>Pick a character to inspect.</p>
          <button
            onclick={() => {
              phrase = glyph;
              go(4);
            }}
          >
            Edit {glyph} ↗
          </button>
        </div>
      {:else}
        <div class="legend"><span>Type designer</span><span>Live specimen</span></div>
        <div class="bench">
          <div class="preview">
            <output
              style:font-variation-settings={rules}
              style:font-size={"min(" + 151 / Math.max(3, phrase.length) + "cqw,34vh)"}
            >
              {phrase || "Aa"}
            </output>
            <input
              aria-label="Preview text"
              maxlength="12"
              bind:value={phrase}
              placeholder="Type here"
            />
          </div>
          <div class="sliders">
            {#each axes as axis, i}
              <label>
                <span>{axis[0]}</span><input
                  type="range"
                  min={axis[2]}
                  max={axis[3]}
                  bind:value={values[i]}
                  oninput={() => (status = "Export CSS ↓")}
                /><strong>{values[i]}</strong>
              </label>
            {/each}
            <code>font-variation-settings: {rules};</code>
          </div>
        </div>
        <div class="deck">
          <button
            onclick={() => {
              values = [...defaults];
              phrase = "Elastic";
              status = "Export CSS ↓";
            }}
          >
            Reset ↺
          </button><button class="designer" onclick={download}>{status}</button>
        </div>
      {/if}
    </div>
    {#if cut > 0}<div class="shutter" style:clip-path={"circle(" + cut * 74 + "vmax)"}></div>{/if}
    <nav aria-label="Chapters">
      {#each chapters as c, i}
        <button
          aria-label={c}
          aria-current={i === index ? "step" : undefined}
          onclick={() => go(i)}
        >
          0{i + 1} <span>{c}</span>
        </button>
      {/each}
    </nav>
  </div>
</main>
