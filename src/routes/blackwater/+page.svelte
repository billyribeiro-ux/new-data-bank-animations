<script lang="ts">
  import { onMount, tick } from "svelte";
  import Lenis from "lenis";
  import "lenis/dist/lenis.css";
  import "@fontsource/instrument-serif/latin-400.css";
  import "@fontsource/instrument-serif/latin-400-italic.css";
  import "@fontsource/manrope/latin-500.css";
  import "./press.css";
  import { surface } from "./water";
  import { titles, editions, leaves, num } from "./catalogue";
  let root: HTMLElement, water: HTMLDivElement, menu: HTMLDialogElement;
  let active = $state(0),
    solo = $state(0),
    paused = $state(false),
    edition = $state(1),
    name = $state(""),
    thread = $state(6),
    angle = $state(30),
    ink = $state(0),
    turn = $state(false);
  let current = $derived(editions[edition]);
  let scroll: Lenis | undefined, fluid: ReturnType<typeof surface> | undefined;
  function flow(x = 0.64, y = 0.44) {
    fluid?.touch(x, y);
  }
  function jump(e: MouseEvent, n: number) {
    if (e.metaKey || e.ctrlKey || solo) return;
    e.preventDefault();
    menu.close();
    const el = document.getElementById("leaf-" + n)!;
    history.pushState(history.state, "", "#leaf-" + n);
    el.focus({ preventScroll: true });
    if (scroll) {
      scroll.start();
      scroll.scrollTo(el, { duration: 1.45, force: true });
    } else el.scrollIntoView();
  }
  function save() {
    const c = document.createElement("canvas");
    c.width = 1000;
    c.height = 1400;
    const g = c.getContext("2d")!;
    g.fillStyle = current.color;
    g.fillRect(0, 0, 1000, 1400);
    g.strokeStyle = g.fillStyle = "#e9c59c";
    g.lineWidth = 2;
    g.strokeRect(44, 44, 912, 1312);
    g.strokeRect(55, 55, 890, 1290);
    g.textAlign = "center";
    g.font = "34px serif";
    g.fillText("B L A C K W A T E R    /    0 1", 500, 195);
    g.font = 'italic 148px "Instrument Serif",serif';
    g.fillText("The Tidal Field", 500, 442, 830);
    for (let j = 0; j < 46; j++) {
      g.beginPath();
      for (let x = 0; x <= 700; x++)
        g.lineTo(
          150 + x,
          610 + j * 5 + Math.sin(x / 80 + j * 0.065) * 64 * Math.sin((x * Math.PI) / 700),
        );
      g.stroke();
    }
    g.font = "28px serif";
    g.fillText("E X   L I B R I S", 500, 1010);
    g.font = '80px "Instrument Serif",serif';
    g.fillText(name.trim() || "The reader", 500, 1135, 790);
    g.font = "29px serif";
    g.fillText(current.name + " edition   /   " + current.run + " copies", 500, 1260);
    const a = document.createElement("a");
    a.href = c.toDataURL();
    a.download = "blackwater-ex-libris.png";
    a.click();
  }
  let render = () => {};
  async function toggle() {
    const prev = active;
    paused = !paused;
    if (paused) {
      scroll?.destroy();
      scroll = undefined;
      fluid?.dispose();
      fluid = undefined;
    }
    await tick();
    render();
    if (!solo) document.getElementById("leaf-" + (prev + 1))?.scrollIntoView();
  }
  onMount(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const id = Number(new URLSearchParams(location.search).get("solo"));
    if (Number.isInteger(id) && id >= 1 && id <= 25) {
      solo = id;
      active = id - 1;
    }
    paused = mq.matches;
    const blocks = Array.from(root.querySelectorAll("section"));
    let heights: number[] = [],
      starts: number[] = [],
      dead = false;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    function update() {
      const y = scrollY,
        h = innerHeight;
      let a = 0;
      for (const [i, el] of blocks.entries()) {
        if (solo && solo !== i + 1) continue;
        const d = y - starts[i];
        if (d >= -h * 0.35) a = i;
        if (d < -h * 1.2 || d > heights[i] + h * 0.2) continue;
        const s = clamp(d / Math.max(1, heights[i] - el.firstElementChild!.clientHeight));
        const p = clamp((d + h) / (h + heights[i]));
        el.style.setProperty("--s", String(paused || solo ? 1 : s));
        el.style.setProperty("--p", String(paused || solo ? 0.5 : p));
      }
      active = solo ? solo - 1 : y + h >= document.documentElement.scrollHeight - 3 ? 24 : a;
      const progress = clamp(y / Math.max(1, heights[0] - h));

      fluid?.show(
        !paused && [0, 1, 3, 4].includes(active),
        active === 0 ? progress : active === 3 ? 0 : 1,
      );
    }
    function measure() {
      heights = blocks.map((b) => b.offsetHeight);
      starts = blocks.map((b) => b.getBoundingClientRect().top + scrollY);
      update();
    }
    render = () => {
      if (dead) return;
      if (!paused) {
        if (!solo) scroll ??= new Lenis({ autoRaf: true, lerp: 0.082 });
        if (!solo || [1, 4, 5].includes(solo)) fluid ??= surface(water);
      }
      measure();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    const pref = () => {
      if (paused !== mq.matches) void toggle();
    };
    const pointer = (e: PointerEvent) => flow(e.clientX / innerWidth, e.clientY / innerHeight);
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    mq.addEventListener("change", pref);
    void tick().then(() => {
      render();
      if (!solo && /^#leaf-\d+$/.test(location.hash))
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
    return () => {
      dead = true;
      resize.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", update);
      mq.removeEventListener("change", pref);
      scroll?.destroy();
      fluid?.dispose();
    };
  });
</script>

<svelte:head>
  <title>Blackwater Editions — The Tidal Field</title>
  <meta name="theme-color" content="#080706" />
  <meta
    name="description"
    content="A small press by the water. Follow the making of The Tidal Field, from the first copper current to the last sewn leaf."
  />
</svelte:head>
{#snippet seal()}
  <svg viewBox="0 0 90 52" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    {#each Array(7) as _, i}
      <path
        d={
          "M2 " +
          (22 + i * 4) +
          " C27 " +
          (-26 + i * 6) +
          " 52 " +
          (58 + i * 3) +
          " 88 " +
          (7 + i * 4)
        }
      />
    {/each}
  </svg>
{/snippet}
{#snippet link(n: number, label: string)}
  <a href={"/blackwater/#leaf-" + n} onclick={(e) => jump(e, n)}>{label}</a>
{/snippet}
{#snippet book(i: number, open = false)}
  <div class={["volume", { open }]} style:--cloth={editions[i].color}>
    <div class="pages"><i>The Tidal Field</i><br />E. Vale</div>
    <div class="cloth">
      <small>Blackwater &nbsp; / &nbsp; 01</small><span>
        The<br /><i>Tidal Field</i>
      </span>{@render seal()}<small>Elin Vale</small>
    </div>
  </div>
{/snippet}
{#snippet still(i: number)}
  <div
    class="etch"
    role="img"
    aria-label={
      [
        "Sewing a signature",
        "Lifting a paper sheet",
        "A tidal channel",
        "Moonrise over sea cliffs",
      ][i]
    }
    style:background-position={(i % 2 ? "99.7%" : "0.3%") + " " + (i > 1 ? "99.7%" : "0.3%")}
  ></div>
{/snippet}
<div bind:this={root} class={["blackwater", { paused, single: !!solo }]} data-sveltekit-reload>
  <div
    class="water"
    bind:this={water}
    style:filter={"hue-rotate(" + [0, 158, 22][ink] + "deg)"}
  ></div>
  <header class={{ compact: active !== 0 || !!solo }}>
    <div class="wordmark">
      {@render seal()}{@render link(solo || 1, solo ? "Full edition" : "Blackwater")}
    </div>
    <nav>
      {@render link(6, "The book")}{@render link(10, "Process")}{@render link(18, "Editions")}
    </nav>
    <button
      onclick={() => {
        scroll?.stop();
        menu.showModal();
      }}
    >
      Index <span class="lines"></span>
    </button>
  </header>
  <dialog
    bind:this={menu}
    onclose={() => scroll?.start()}
    data-lenis-prevent
    aria-label="Edition index"
  >
    <div class="topline"><i>Index</i><button onclick={() => menu.close()}>Close ×</button></div>
    <div class="ix">
      {#each titles as t, i}
        <div class={{ here: active === i }}>
          <small>{num(i + 1)}</small>{@render link(i + 1, t)}<a
            href={"/blackwater/?solo=" + (i + 1)}
            aria-label={"Isolate " + t}
          >
            ↗
          </a>
        </div>
      {/each}
    </div>
    <button onclick={toggle}>{paused ? "Enable" : "Pause"} motion</button>
  </dialog>
  <main>
    {#each titles as t, i}
      {const n = $derived(i + 1)}
      <section
        id={"leaf-" + n}
        tabindex="-1"
        hidden={!!solo && solo !== n}
        aria-label={t}
        class={{
          hold: [1, 5, 6, 8, 12, 14, 18].includes(n),
          light: [3, 7, 9, 10, 11, 15, 16, 17, 22, 23].includes(n),
          clear: [1, 4, 5].includes(n),
        }}
      >
        <div class="scene">
          {#if n === 1}
            <div class="lead">
              <small><b></b> Independent publishing house</small>
              <h1>Blackwater<br /><i>Editions</i></h1>
              <p>Limited-edition artists’ books,<br />printed and bound by hand.</p>
            </div>
            <div class="bottom">
              <a href="/blackwater/#leaf-2" onclick={(e) => jump(e, 2)}>
                <span>↓</span> Enter the press
              </a>
              <button onclick={toggle} aria-label={paused ? "Enable motion" : "Pause motion"}>
                <small>Plate 01 &nbsp; / &nbsp; Copper current</small><span>
                  {paused ? "▷" : "Ⅱ"}
                </span>
              </button>
            </div>
            <div class="arrival" aria-hidden="true">{@render seal()}<i>The Tidal Field</i></div>
          {:else}
            <small class="folio">{num(n)} &nbsp; / &nbsp; {t}</small>
            {#if n === 2}
              <div class="stamp">
                {@render seal()}
                <h2>The <i>Tidal Field</i></h2>
                <small>Elin Vale &nbsp; · &nbsp; Volume I</small>
              </div>
            {:else if n === 3}
              <blockquote>“We wanted a book that remembered <i>being water.</i>”</blockquote>
              <p>
                We began with a bottle of estuary water, a bag of copper dust and sixty-four pages
                of Elin Vale’s field notes. Nothing that follows was printed twice the same way.
              </p>
            {:else if n === 4}
              <h2>Stir the <i>ink.</i></h2>
              <p>
                {paused
                  ? "Choose a pigment to see its colour."
                  : "Move across the surface to leave a wake. Choose the pigment for your pull."}
              </p>
              <div class="actions">
                {#each ["Copper", "Patina", "Ochre"] as c, k}
                  <button
                    aria-pressed={ink === k}
                    onclick={() => {
                      ink = k;
                      flow();
                    }}
                  >
                    {c}
                  </button>
                {/each}
              </div>
            {:else if n === 5}
              <div class="pull">
                <div style:filter={"hue-rotate(" + [0, 158, 22][ink] + "deg)"}></div>
                <small>Trial impression &nbsp; / &nbsp; {["Copper", "Patina", "Ochre"][ink]}</small>
              </div>
            {:else if n === 6}
              <div class="duo">
                <div>
                  <h2>A coast <br />in <i>two inks.</i></h2>
                  <p>
                    The Tidal Field follows a single tide along the western shore. Turn the first
                    leaf and the map runs off the page.
                  </p>
                </div>
                <div class="rotate">{@render book(1)}</div>
              </div>
            {:else if n === 7}
              <div class="duo">
                {@render still(2)}
                <div>
                  <h2>Salt <i>flats</i></h2>
                  <p>
                    At low tide, a river the width of a boot cuts a channel across the bay. Vale
                    traced it with a stick. We cut the line into copper.
                  </p>
                  <small>Plate II · 05:46</small>
                </div>
              </div>
            {:else if n === 8}
              {@render still(3)}
              <h2>At the <i>headland</i></h2>
              <p>The moon lifts a second shore out of the dark.</p>
            {:else if n === 9}
              <h2>Field <i>notes</i></h2>
              {#each
                [
                  ["05:46", "First exposed sand", "−1.2 m"],
                  ["09:10", "Mud under glass", "+0.1 m"],
                  ["12:04", "The last step disappears", "+1.8 m"],
                ] as row
              }
                <div class="ledger">
                  {#each row as cell}<span>{cell}</span>{/each}
                </div>
              {/each}
            {:else if n === 10}
              <div class="duo">
                <div>
                  <h2>Rag & <i>rain</i></h2>
                  <p>
                    Sheets lifted on a wire mould catch a little more pulp at the edges. We keep the
                    deckle on the fore edge so you can follow the change with your thumb.
                  </p>
                  <small>Cotton rag / 140 gsm</small>
                </div>
                {@render still(1)}
              </div>
            {:else if n === 11}
              <h2>{thread} <i>stations</i></h2>
              <svg class="stitches" viewBox="0 0 600 110" aria-label="Binding stitch pattern">
                {#each Array(thread) as _, j}
                  {const x = $derived(30 + (j * 540) / (thread - 1))}
                  <circle cx={x} cy="55" r="5" />
                  {#if j}
                    <path
                      d={
                        "M" +
                        x +
                        " 55 q" +
                        -270 / (thread - 1) +
                        " " +
                        (j % 2 ? 54 : -54) +
                        " " +
                        -540 / (thread - 1) +
                        " 0"
                      }
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    />
                  {/if}
                {/each}
              </svg>
              <p>
                Change the number of sewing stations across a folded signature. Closer holes shorten
                the unsupported thread.
              </p>
              <input
                aria-label="Sewing stations"
                type="range"
                min="4"
                max="12"
                bind:value={thread}
              />
            {:else if n === 12}
              <div class="duo">
                {@render still(0)}
                <div>
                  <h2>By <i>hand</i></h2>
                  <p>
                    Four folded gatherings meet at the spine. A waxed linen thread travels out,
                    loops beneath the previous stitch and slips back inside.
                  </p>
                </div>
              </div>
            {:else if n === 13}
              <div class="duo">
                <div
                  style:--glint={angle * 0.7 + 50 + "%"}
                  style:transform={"perspective(900px) rotateY(" + angle + "deg)"}
                >
                  {@render book(edition)}
                </div>
                <div>
                  <h2>Catch <i>the foil.</i></h2>
                  <p>Turn the cloth into the light to inspect the impression.</p>
                  <input
                    aria-label="Book angle"
                    type="range"
                    min="-65"
                    max="65"
                    bind:value={angle}
                  />
                </div>
              </div>
            {:else if n === 14}
              <button class="flip" onclick={() => (turn = !turn)} aria-expanded={turn}>
                {@render book(edition, turn)}
              </button>
              <p>Tap the cover to {turn ? "close" : "open"} the book.</p>
            {:else if n <= 17}
              {const l = $derived(leaves[n - 15])}
              <article>
                <h2>{l[0]}</h2>
                <p>{l[1]}</p>
                <small>From The Tidal Field &nbsp; / &nbsp; p. {l[2]}</small>
              </article>
            {:else if n === 18}
              <h2>Three <i>states.</i></h2>
              <div class="shelf">
                {#each editions as e, j}
                  <a
                    href={"/blackwater/#leaf-" + (19 + j)}
                    onclick={(event) => jump(event, 19 + j)}
                  >
                    {@render book(j)}{e.name} ↗
                  </a>
                {/each}
              </div>
            {:else if n <= 21}
              {const e = $derived(editions[n - 19])}
              <div class="duo">
                <div>
                  <small>{e.run} copies · {e.cloth}</small>
                  <h2>{e.name}<br /><i>{n === 21 ? "proof" : "copy"}</i></h2>
                  <p>{e.detail}</p>
                  <button class="cta" onclick={() => (edition = n - 19)}>
                    {edition === n - 19 ? "Selected ✓" : "Choose this edition"}
                  </button>
                </div>
                {@render book(n - 19)}
              </div>
            {:else if n === 22}
              <h2>Which <i>copy?</i></h2>
              {#each editions as e, k}
                <button class="ledger" aria-pressed={k === edition} onclick={() => (edition = k)}>
                  <span>{e.name}</span><span>{e.extra}</span><span>
                    {e.run} &nbsp;{edition === k ? "●" : "○"}
                  </span>
                </button>
              {/each}
            {:else if n === 23}
              <h2>In your <i>name.</i></h2>
              <p>
                Set a dedication for your {current.name.toLowerCase()} edition. Your inscription
                stays in this browser.
              </p>
              <input
                type="text"
                aria-label="Bookplate name"
                placeholder="The reader"
                maxlength="30"
                bind:value={name}
              />
              <div class="cta">{@render link(24, "View bookplate ↓")}</div>
            {:else if n === 24}
              <div class="stamp" style:background={current.color}>
                <small>Ex libris / {current.name}</small>{@render seal()}
                <h2>{name.trim() || "The reader"}</h2>
              </div>
              <button class="cta" onclick={save}>Save bookplate ↓</button>
            {:else}
              {@render seal()}
              <h2>Blackwater <i>Editions</i></h2>
              <p>
                The Tidal Field is a fictional artist’s book. Original prose, generated artwork and
                a live digital pigment study. No copies are for sale.
              </p>
              <div class="actions">
                {@render link(1, "Back to start ↑")}{@render link(18, "Editions")}{@render link(
                  4,
                  "Ink studio",
                )}
              </div>
            {/if}
          {/if}
        </div>
      </section>
    {/each}
  </main>
</div>
