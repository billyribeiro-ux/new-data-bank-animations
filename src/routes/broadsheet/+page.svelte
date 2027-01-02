<script lang="ts">
  import { onMount, tick } from "svelte";
  import Poster from "#lib/broadsheet/Poster.svelte";
  import {
    sections,
    pad,
    jobs,
    plates,
    stocks,
    inks,
    day,
    key,
    restore,
    watch,
    exportPoster,
    type Job,
  } from "#lib/broadsheet/press";
  import "./shop.css";
  let root: HTMLElement,
    menu: HTMLDialogElement,
    preview: HTMLDialogElement,
    final = $state<HTMLDivElement>()!;
  let solo = $state(0),
    current = $state(1);
  const job = $state<Job>({ ...jobs[0] }),
    saved = $state<Job>({ ...jobs[0] });
  let ready = $state(false),
    turning = $state(false),
    missing = $state(false),
    pull = $state(42),
    distance = $state(0),
    message = $state(""),
    busy = $state(false);
  const show = (n: number) => !solo || solo === n;
  const link = (n: number) => (solo ? "./" : "") + "#s" + n;
  const dirty = $derived(JSON.stringify(job) !== JSON.stringify(saved));
  const blank = $derived(!job.first.trim() || !job.last.trim());
  const incomplete = $derived(!job.place.trim() || !job.city.trim() || !job.time || !job.date);
  const tooLong = $derived(job.first.length > 9 || job.last.length > 9 || job.place.length > 18);
  const fallback = $derived(missing && job.plate === 0);
  const checks = $derived([
    ["Line-up", blank ? "Fill both lines" : job.first + " " + job.last, 3, blank],
    [
      "Date & doors",
      incomplete ? "Complete gig details" : day(job.date) + " / " + job.time,
      4,
      incomplete,
    ],
    [
      "Line length",
      tooLong ? "Long name. Check the street view." : "Set for two lines",
      12,
      tooLong,
    ],
    ["Artwork", fallback ? "Horn missing. Tide substituted." : plates[job.plate], 7, fallback],
    ["Paper & ink", stocks[job.stock][0] + " / " + inks[job.ink][0], 9, false],
  ] as const);
  $effect(() => {
    if (!ready) return;
    const data = JSON.stringify(job);
    const snapshot = JSON.stringify(saved);
    try {
      sessionStorage.setItem(key, data);
      sessionStorage.setItem(key + "-proof", snapshot);
    } catch {
      /* private tabs may block storage */
    }
  });
  onMount(() => {
    const q = Number(new URL(location.href).searchParams.get("solo"));
    if (Number.isInteger(q) && q >= 1 && q <= sections.length) solo = q;
    try {
      Object.assign(job, restore(sessionStorage.getItem(key)));
      Object.assign(saved, restore(sessionStorage.getItem(key + "-proof")));
    } catch {
      /* use the shop sample */
    }
    const horn = new Image();
    horn.onerror = () => {
      missing = true;
    };
    horn.src = "/broadsheet/brass.webp";
    let release: (() => void) | undefined,
      live = true;
    void tick().then(() => {
      if (!live) return;
      release = watch(root, (n) => (current = n));
      ready = true;
    });
    return () => {
      live = false;
      release?.();
      horn.onerror = null;
    };
  });
  function choose(item: Job) {
    Object.assign(job, item);
    message = "";
  }
  function freeze() {
    Object.assign(saved, job);
  }
  function finish() {
    turning = true;
    pull = pull === 100 ? 0 : 100;
  }
  async function save() {
    if (busy) return;
    busy = true;
    message = "Preparing print…";
    try {
      await exportPoster(final.querySelector("svg")!);
      message = "PNG ready. Check your downloads.";
    } catch {
      message = "Couldn’t render the PNG. Try printing from this page.";
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head>
  <title>Broadsheet — Gig poster workshop</title>
  <meta
    name="description"
    content="Set the type, mix two inks and print an original gig poster in the Broadsheet print shop."
  />
</svelte:head>

{#snippet mark()}
  <svg class="pressmark" viewBox="0 0 52 40" fill="currentColor" aria-hidden="true">
    {#each [0, 1, 2] as i}
      <path transform={"translate(" + i * 13 + ",0)"} d="M0 39 10 1H21L11 39Z" />
    {/each}
  </svg>
{/snippet}
{#snippet number(n: number)}
  <div class="label"><b>{pad(n)}</b> {sections[n - 1]}</div>
{/snippet}
{#snippet proof(data: Job)}
  <div class="proof"><Poster job={data} {missing} /></div>
{/snippet}

<div
  class={["broadsheet", { solo: solo > 0 }]}
  bind:this={root}
  data-ready={ready || undefined}
  data-sveltekit-reload
  style:--spot={inks[job.ink][1]}
  style:--stock={stocks[job.stock][1]}
>
  <a class="skip" href={link(3)}>Skip to editor</a>
  <header>
    <a href={link(1)} class="logo">{@render mark()} Broadsheet</a>
    <span class="shoplabel">Independent print shop</span>
    <nav>
      {#if solo}
        <a class="resume" href={link(solo)}>Full site ↗</a>
      {:else}
        <a href="#s3">Studio</a><a href="#s15">Print room</a>
      {/if}
      {#if !solo}<button class="peek" onclick={() => preview.showModal()}>Proof</button>{/if}
      <button class="index" onclick={() => menu.showModal()}>Index <i></i></button>
    </nav>
  </header>
  <dialog bind:this={menu} aria-label="Workshop index">
    <div class="menuhead">Workshop index<button onclick={() => menu.close()}>Close ×</button></div>
    {#each sections as title, i}
      <div class="item">
        <a
          href={link(i + 1)}
          aria-current={i + 1 === current ? "location" : undefined}
          onclick={() => menu.close()}
        >
          <b>{pad(i + 1)}</b>{title}
        </a>
        <a href={"?solo=" + (i + 1)} aria-label={"Open " + title + " alone"}>Solo ↗</a>
      </div>
    {/each}
  </dialog>

  <dialog class="preview" bind:this={preview} aria-label="Current print">
    <div class="menuhead">Live proof<button onclick={() => preview.close()}>Close ×</button></div>
    {@render proof(job)}
    <a href={link(15)} class="under" onclick={() => preview.close()}>Print room ↗</a>
  </dialog>
  <main>
    {#if show(1)}
      <section class="window" id="s1" aria-label="Shop window">
        <div class="intro">
          <div class="tag"><span></span> Gig poster workshop</div>
          <h1 aria-label="Broadsheet"><span>BROAD</span><span>SHEET</span></h1>
          <div class="start">
            <a class="solid" href={link(2)}>Make a poster <span>↘</span></a>
            <p>Set the type. Pull two inks.<br />Take home a print.</p>
          </div>
        </div>
        <div class="fan">
          {#each [2, 1, 0] as i}
            <div class={"sample sheet" + i}>
              <a
                class="pick"
                href={link(3)}
                tabindex="-1"
                aria-label={"Start with " + jobs[i].first + " " + jobs[i].last}
                onclick={() => choose(jobs[i])}
              >
                {@render proof(jobs[i])}
              </a>
            </div>
          {/each}
        </div>
        <div class="windowfoot">
          <span>Scroll to enter ↓</span><span>Series 01 &nbsp; / &nbsp; Club nights</span><span>
            10 × 14 in
          </span>
        </div>
      </section>
    {/if}
    {#if show(2)}
      <section id="s2" aria-label="Pick a gig" class="night space">
        {@render number(2)}
        <div class="head">
          <h2>Tonight’s bill</h2>
          <p>Choose a starting print. Each gig loads its own type, ink and artwork.</p>
        </div>
        <div class="rack">
          {#each jobs as item}
            <a class="gig" href={link(3)} onclick={() => choose(item)}>
              {@render proof(item)}
              <div><span>{item.first} {item.last}</span> <span>Set this gig ↗</span></div>
            </a>
          {/each}
        </div>
      </section>
    {/if}
    {#if !solo || (solo >= 3 && solo <= 6)}
      <div class="bench">
        <aside aria-label="Live poster">
          <div>
            {@render proof(job)}
            <div class="caption">Live proof<span>01 / 01</span></div>
          </div>
        </aside>
        <div>
          {#if show(3)}
            <section id="s3" aria-label="Headliner">
              {@render number(3)}
              <h2>Who’s on?</h2>
              <p>Put your act on the bill. Shorter names make louder type.</p>
              <div class="names">
                <label>
                  First line
                  <input type="text" maxlength="12" autocomplete="off" bind:value={job.first} />
                </label>
                <label>
                  Second line
                  <input type="text" maxlength="12" autocomplete="off" bind:value={job.last} />
                </label>
              </div>
              <button
                class="under"
                onclick={() => {
                  [job.first, job.last] = [job.last, job.first];
                }}
              >
                Swap lines ⇅
              </button>
            </section>
          {/if}
          {#if show(4)}
            <section id="s4" aria-label="Box office">
              {@render number(4)}
              <h2>At the door</h2>
              <div class="ticket">
                <div class="stub">{@render mark()} <b>Admit one</b> № 027</div>
                <label>Venue<input bind:value={job.place} maxlength="22" /></label>
                <label>Town<input bind:value={job.city} maxlength="15" /></label>
                <div class="when">
                  <label>Date<input type="date" bind:value={job.date} /></label>
                  <label>Doors<input type="time" bind:value={job.time} /></label>
                </div>
              </div>
            </section>
          {/if}
          {#if show(5)}
            <section id="s5" aria-label="Type bed">
              {@render number(5)}
              <h2>Soundcheck</h2>
              <p>Widen the name or press more ink into each stroke.</p>
              <div class="glyph" aria-hidden="true">
                <span
                  style:font-variation-settings={
                    '"wght" ' + job.weight + ', "wdth" ' + job.width + ', "opsz" 86'
                  }
                >
                  {(job.first.trim()[0] || "A").toUpperCase()}{(
                    job.last.trim()[0] || "B"
                  ).toUpperCase()}
                </span>
              </div>
              <label>
                Width <output>{job.width}%</output><input
                  type="range"
                  min="35"
                  max="151"
                  bind:value={job.width}
                />
              </label>
              <label>
                Weight <output>{job.weight}</output><input
                  type="range"
                  min="330"
                  max="1000"
                  step="10"
                  bind:value={job.weight}
                />
              </label>
            </section>
          {/if}
          {#if show(6)}
            <section id="s6" aria-label="Billing order">
              {@render number(6)}
              <h2>Split the bill</h2>
              <p>Give one line the lead. The other gives up exactly that much space.</p>
              <svg viewBox="0 0 500 230" aria-hidden="true" class="split">
                <text
                  x="0"
                  y={job.top * 2.15}
                  font-size={job.top * 2.92}
                  textLength="495"
                  lengthAdjust="spacingAndGlyphs"
                >
                  {job.first.toUpperCase() || "TBC"}
                </text>
                <text
                  x="0"
                  y="224"
                  font-size={(100 - job.top) * 2.92}
                  textLength="495"
                  lengthAdjust="spacingAndGlyphs"
                >
                  {job.last.toUpperCase() || "TBC"}
                </text>
              </svg>
              <label>
                Top billing <output>{job.top} / {100 - job.top}</output><input
                  type="range"
                  min="30"
                  max="70"
                  bind:value={job.top}
                />
              </label>
              <button class="under" onclick={() => (job.top = 50)}>Equal billing</button>
            </section>
          {/if}
        </div>
      </div>
    {/if}
    {#if show(7)}
      <section class="space artwork" id="s7" aria-label="Image plate">
        <div>
          {@render number(7)}
          <h2>The cut</h2>
          <p>Select a plate and frame the detail.</p>
          <div class="options">
            {#each plates as plate, i}
              <button
                aria-pressed={job.plate === i}
                disabled={i === 0 && missing}
                onclick={() => (job.plate = i)}
              >
                {plate}
              </button>
            {/each}
          </div>
          {#if missing}<p>Horn unavailable. The Tide plate is standing in.</p>{/if}
          <label>
            Enlargement <output>{job.zoom}%</output><input
              type="range"
              min="100"
              max="175"
              bind:value={job.zoom}
            />
          </label>
        </div>
        <div class="crop"><Poster {job} {missing} /></div>
      </section>
    {/if}
    {#if show(8)}
      <section id="s8" class="space stock" aria-label="Paper stock">
        {@render number(8)}
        <div class="head">
          <h2>Off the shelf</h2>
          <p>
            Choose a paper. Unprinted areas and the highlights in the plate will take its colour.
          </p>
        </div>
        <div class="swatches">
          {#each stocks as stock, i}
            <button
              style:--swatch={stock[1]}
              aria-pressed={job.stock === i}
              onclick={() => (job.stock = i)}
            >
              <span>{pad(i + 1)} {job.stock === i ? "●" : "○"}</span>
              <strong aria-hidden="true">{stock[0][0]}</strong>
              {stock[0]}
            </button>
          {/each}
        </div>
      </section>
    {/if}
    {#if show(9)}
      <section
        id="s9"
        aria-label="Second ink"
        class="space ink"
        style:background={stocks[job.stock][1]}
      >
        <div class="cans" aria-hidden="true">
          <div></div>
          <div></div>
        </div>
        <div>
          {@render number(9)}
          <h2>Two inks</h2>
          <p>Black carries the words. Add a spot colour to the image and type.</p>
          <div class="choose">
            {#each inks as ink, i}
              <button
                style:--swatch={ink[1]}
                aria-pressed={job.ink === i}
                onclick={() => (job.ink = i)}
              >
                <i></i>{ink[0]}
              </button>
            {/each}
          </div>
        </div>
      </section>
    {/if}
    {#if show(10)}
      <section id="s10" aria-label="Registration" class="space register">
        <div class="sampletext"><Poster {job} {missing} /></div>
        <div>
          {@render number(10)}
          <h2>On the mark</h2>
          <p>Slide the second plate sideways. Align it with the black or let the edge show.</p>
          <label>
            Offset <output>{job.offset > 0 ? "+" : ""}{job.offset} units</output><input
              type="range"
              min="-16"
              max="16"
              bind:value={job.offset}
            />
          </label>
          <button class="under" onclick={() => (job.offset = 0)}>Centre the plate ⊕</button>
        </div>
      </section>
    {/if}
    {#if show(11)}
      <section id="s11" aria-label="Pull a print" class="space night press">
        <div>
          {@render number(11)}
          <h2>Pull a print</h2>
          <p>
            Draw the blade down the screen to reveal both colours on
            {stocks[job.stock][0].toLowerCase()} paper.
          </p>
          <label>
            Press travel <output>{pull}%</output><input
              type="range"
              min="0"
              max="100"
              oninput={() => (turning = false)}
              bind:value={pull}
            />
          </label>
          <button class="solid" onclick={finish}>
            {pull === 100 ? "Lift the screen ↑" : "Finish pull ↓"}
          </button>
        </div>
        <div class={["frame", { turning }]} style:--pull={pull + "%"}>
          <Poster {job} {missing} black />
          <div class="over"><Poster {job} {missing} /></div>
          <div class="blade" aria-hidden="true"></div>
          <input
            type="range"
            class="direct"
            aria-label="Squeegee position"
            min="0"
            max="100"
            oninput={() => (turning = false)}
            bind:value={pull}
          />
        </div>
      </section>
    {/if}
    {#if show(12)}
      <section id="s12" aria-label="Street test" class="wall night">
        <div class="space">
          {@render number(12)}
          <div class="head">
            <h2>Across the street</h2>
            <div class="options">
              {#each ["Kerb", "Queue", "Door"] as title, i}
                <button aria-pressed={distance === i} onclick={() => (distance = i)}>
                  {title}
                </button>
              {/each}
            </div>
          </div>
        </div>
        <div class="street">
          <div style:--zoom={[1, 1.65, 2.8][distance]}>
            <img
              src="/broadsheet/street.webp"
              alt="The outside wall of a club, with a queue forming by the door"
              loading="lazy"
              width="1672"
              height="941"
            />
            {@render proof(job)}
          </div>
        </div>
      </section>
    {/if}
    {#if show(13)}
      <section id="s13" aria-label="Compare proofs" class="space compare">
        <div>
          {@render number(13)}
          <h2>Keep a copy</h2>
          <p>
            Pin your current print to try a different setting. Both proofs stay in this tab while
            session storage is available.
          </p>
          <button class="solid" disabled={!dirty} onclick={freeze}>
            {dirty ? "Pin current proof" : "Proof pinned ✓"}
          </button>
          <button
            class="under"
            disabled={!dirty}
            onclick={() => {
              const old = { ...saved };
              freeze();
              choose(old);
            }}
          >
            Swap prints ⇄
          </button>
          <a class="under" href={link(5)}>Adjust the type ↗</a>
        </div>
        <div class="pair">
          <div>{@render proof(saved)}Pinned</div>
          <div>{@render proof(job)}Current</div>
        </div>
      </section>
    {/if}
    {#if show(14)}
      <section id="s14" aria-label="Preflight" class="space flight">
        <div>
          {@render number(14)}
          <h2>Last call</h2>
          <p>Check the bill before you run the press. Select a line to revise it.</p>
        </div>
        <div>
          {#each checks as check}
            <a href={link(check[2])}>
              <span>{check[3] ? "!" : "✓"} &nbsp;{check[0]}</span><b>{check[1]}</b> ↗
            </a>
          {/each}
        </div>
      </section>
    {/if}
    {#if show(15)}
      <section id="s15" aria-label="Print room" class="space print">
        <div bind:this={final} class="final">{@render proof(job)}</div>
        <div>
          {@render number(15)}
          <h2>Take it home</h2>
          <p>One 2,400 × 3,360 px RGB poster. Print on 10 × 14 inch paper or fit to your sheet.</p>
          {#if blank || incomplete}
            <p>Empty lines will print as TBC. <a href={link(14)}>Check the bill</a></p>
          {/if}
          <button class="solid" disabled={busy} onclick={save}>Download PNG ↓</button>
          <button class="under" onclick={() => window.print()}>Print poster ↗</button>
          <div role="status">{message}</div>
        </div>
      </section>
    {/if}
    {#if show(16)}
      <section id="s16" aria-label="Colophon" class="space night close">
        {@render number(16)}
        <footer>
          <h2>Broadsheet</h2>
          <div>
            <p>
              Set in Roboto Flex. Fictional gigs, generated horn and street imagery, two original
              optical plates.
            </p>
            <a href={link(1)}>Back to the top ↑</a><a href={link(2)}>Another gig ↗</a>
            <a href="/proofs/measure/">Narrow Measure ↗</a>
          </div>
        </footer>
      </section>
    {/if}
  </main>
  {#if solo}
    <a class="resume strip" href={link(solo)}>Open {sections[solo - 1]} in the workshop ↗</a>
  {/if}
  <noscript>Enable JavaScript to adjust the poster or download a print.</noscript>
</div>
