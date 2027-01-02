<script lang="ts">
  import { onMount, tick } from "svelte";
  import { goto } from "$app/navigation";
  import { files, scenes, pad, desk, restore, watchForms } from "#lib/carbon/station";
  import Docket from "#lib/carbon/Docket.svelte";
  import "@fontsource/archivo-black/latin-400.css";
  import "@fontsource/space-mono/latin-400.css";
  import "@fontsource/manrope/latin-500.css";
  import "#lib/carbon/office.css";
  let root: HTMLElement, index: HTMLDialogElement;
  let active = $state(1),
    solo = $state(0),
    ready = $state(false),
    paper = $state(0),
    flipped = $state(false),
    lost = $state(false);
  const record = $state({ ...desk });
  let object = $derived(files[record.item]),
    text = $derived(record.line.trim().toUpperCase() || object.mark.toUpperCase());
  let match = $derived(record.item === record.claim),
    verified = $derived(match && record.stamp && record.pressure >= 40),
    sent = $derived(verified && object.platform === record.track);
  let sample = $derived(!!solo && solo >= 11);
  function select(item: number) {
    Object.assign(record, desk, { item, pressure: record.pressure });
  }
  function link(n: number) {
    return (solo ? "./" : "") + "#s" + n;
  }
  function reset() {
    Object.assign(record, desk);
    paper = 0;
    flipped = false;
    document.getElementById("s2")?.scrollIntoView();
  }
  onMount(() => {
    const q = Number(new URL(location.href).searchParams.get("solo"));
    if (Number.isInteger(q) && q >= 1 && q <= scenes.length) solo = active = q;
    if (!solo) Object.assign(record, restore());
    if (sample) {
      record.claim = record.item;
      record.stamp = q >= 12;
      record.track = q >= 14 ? object.platform : 0;
    }
    let alive = true,
      dispose: (() => void) | undefined;
    void tick().then(async () => {
      await document.fonts.ready;
      if (!alive) return;
      if (!solo) {
        if (/^#s\d+$/.test(location.hash))
          document.getElementById(location.hash.slice(1))?.scrollIntoView();
        dispose = watchForms(
          root,
          (n) => (active = n),
          (hash) => void goto(hash, { shallow: true, replace: true }),
        );
      }
      ready = true;
    });
    return () => {
      alive = false;
      dispose?.();
    };
  });
  $effect(() => {
    if (ready && !solo)
      try {
        sessionStorage.setItem("cc-desk-1", JSON.stringify(record));
      } catch {
        /* local state is enough */
      }
  });
</script>

<svelte:head>
  <title>Carbon Copies · Night office</title>
  <meta
    name="description"
    content="Work the night shift at a railway lost property desk. Type a return in triplicate and find its owner."
  />
</svelte:head>
{#snippet label(n: number)}
  <small class="rubric">{pad(n)} &nbsp; / &nbsp; {scenes[n - 1]}</small>
{/snippet}
{#snippet next(n: number, copy: string)}
  <a class="do" href={link(n)}>{copy} <span aria-hidden="true">↓</span></a>
{/snippet}
<div
  class={["office", { isolated: solo > 0 }]}
  data-sveltekit-reload
  data-ready={ready ? "yes" : "no"}
>
  <a class="bypass" href={link(7)}>Go to typewriter</a>
  <nav>
    <a href={link(1)} aria-label="Carbon Copies home" class="cc">cc</a>
    <button class="menu" onclick={() => index.showModal()}>
      <i aria-hidden="true"></i> Index &nbsp; {pad(active)}/15
    </button>
  </nav>
  <dialog bind:this={index} aria-label="Form index">
    <button class="menu" onclick={() => index.close()}>Close ×</button>
    <h2>Index</h2>
    {#each scenes as name, i}
      <div>
        <a href={link(i + 1)} onclick={() => index.close()}>{pad(i + 1)}　{name}</a><a
          href={"?solo=" + (i + 1)}
        >
          Solo ↗
        </a>
      </div>
    {/each}
    <a href="/motion-desk/">All studies ↗</a>
  </dialog>
  <main bind:this={root}>
    {#if !solo || solo === 1}
      <section id="s1" class="desk" aria-label="Night office">
        <div class="mast">
          <small>East Station　 /　 Lost property</small>
          <h1>Carbon<br />Copies</h1>
          <p>Three things left on a train.<br />One night to find their owners.</p>
          {@render next(2, "Start the shift")}
        </div>
        <small class="date">No. 063　 —　 12 OCT 1974</small>
      </section>
    {/if}
    {#if !solo || solo === 2}
      <section id="s2" class="lost">
        <div>
          {@render label(2)}
          <h2>Pick a case.</h2>
        </div>
        <div class="objects">
          {#if !lost}
            <img
              onerror={() => (lost = true)}
              src="/carbon/lost.webp"
              width="1536"
              height="1024"
              alt="Cream headphones, a red umbrella and a green camera."
            />
          {:else}
            <button class="retry" onclick={() => (lost = false)}>Reload photograph ↻</button>
          {/if}
          {#each files as file, i}
            <button aria-pressed={record.item === i} onclick={() => select(i)}>
              <span>{file.name}</span>
            </button>
          {/each}
        </div>
        {@render next(3, "Open file " + object.code)}
      </section>
    {/if}
    {#if !solo || solo === 3}
      <section id="s3" class="entry duo">
        <div>
          {@render label(3)}
          <h2>In the<br />ledger.</h2>
        </div>
        <article class="slip">
          <small>INWARD REGISTER　 /　 E–{object.code}</small>
          <h3>{object.time}</h3>
          <dl>
            <dt>Article</dt>
            <dd>{object.name}</dd>
            <dt>Found</dt>
            <dd>{object.found}.</dd>
            <dt>Filed by</dt>
            <dd>A. Rivers, guard</dd>
          </dl>
        </article>
      </section>
    {/if}
    {#if !solo || solo === 4}
      <section id="s4" class="duo clue">
        <div>
          {@render label(4)}
          <h2>Look closer.</h2>
          <p>A colour can match a hundred cases. Keep one detail off the public notice.</p>
        </div>
        <button
          class="tag"
          aria-pressed={record.opened}
          onclick={() => (record.opened = !record.opened)}
        >
          <small>E–{object.code} / PRIVATE</small><strong>
            {record.opened ? object.evidence : object.mark}
          </strong><small>{record.opened ? "Turn back" : "Turn tag"} ↻</small>
        </button>
      </section>
    {/if}
    {#if !solo || solo === 5}
      <section id="s5" class="machine">
        <div>
          {@render label(5)}
          <h2>One hit.</h2>
          <p>Metal strikes the ribbon. The ribbon marks the original. Pressure does the rest.</p>
        </div>
      </section>
    {/if}
    {#if !solo || solo === 6}
      <section id="s6" class="duo stack">
        <div>
          {@render label(6)}
          <h2>Three<br />places.</h2>
          <p>
            Put a waxed carbon leaf between each copy, coated side down. Lift a sheet to see where
            it goes.
          </p>
        </div>
        <div class="pack">
          {#each ["Station · On file", "Passenger · To collect", "Store · To release"] as leaf, i}
            <button onclick={() => (paper = i)} aria-pressed={paper === i} style:--i={i}>
              <small>{pad(i + 1)}</small>{leaf}<span>↗</span>
            </button>
          {/each}
        </div>
      </section>
    {/if}
    {#if !solo || solo === 7}
      <section id="s7" class="duo type">
        <div>
          {@render label(7)}
          <h2>Strike a key.</h2>
          <label>
            Public description
            <input
              type="text"
              maxlength="24"
              bind:value={record.line}
              oninput={() => {
                record.stamp = false;
                record.track = 0;
              }}
              placeholder={object.mark}
              autocomplete="off"
            />
          </label>
          <label>
            Key pressure　{record.pressure}%<input
              type="range"
              bind:value={record.pressure}
              min="0"
              max="100"
            />
          </label>
          <p>Watch the last sheet as you type. A light touch barely reaches the store.</p>
        </div>
        <div class={["pile", { struck: record.line.length % 2 === 1 }]}>
          <Docket line={text} pressure={record.pressure} />
        </div>
      </section>
    {/if}
    {#if !solo || solo === 8}
      <section id="s8" class="negative">
        {@render label(8)}
        <button onclick={() => (flipped = !flipped)} aria-pressed={flipped}>
          <span>{text}</span><small>{flipped ? "Read the reverse" : "Hold to the light"}　↻</small>
        </button>
        <p>
          The wax that left the carbon made a second record. Even the waste sheet knows what you
          typed.
        </p>
      </section>
    {/if}
    {#if !solo || solo === 9}
      <section id="s9" class="duo test">
        <div>
          {@render label(9)}
          <h2>{record.pressure < 40 ? "Too faint." : "Clear copy."}</h2>
          <p>
            {record.pressure < 40
              ? "The store needs a firmer strike. Run the set again at 40% or above."
              : "The store can read the last sheet. Keep this setting for the return."}
          </p>
          <button class="do" onclick={() => (record.pressure = record.pressure < 40 ? 78 : 16)}>
            {record.pressure < 40 ? "Retype firmly" : "Try a soft strike"} <span>↻</span>
          </button>
        </div>
        <article class="slip proof">
          <small>STORE COPY　 /　 TEST E–{object.code}</small><b
            style:opacity={0.12 + record.pressure * 0.008}
          >
            {text}
          </b>
          <div class="meter" style:--load={record.pressure + "%"}></div>
          <small>KEY PRESSURE　 {record.pressure}%</small>
        </article>
      </section>
    {/if}
    {#if !solo || solo === 10}
      <section id="s10" class="reports">
        {@render label(10)}
        <h2>Whose is it?</h2>
        <p>From the guard’s notes　—　{object.evidence}</p>
        <div class="cards">
          {#each files as f, i}
            <button
              aria-pressed={record.claim === i}
              onclick={() => {
                record.claim = i;
                record.stamp = false;
                record.track = 0;
              }}
            >
              <small>WIRE　 /　{pad(i + 1)}</small>“{f.claim}”<b>{f.owner}</b>
            </button>
          {/each}
        </div>
        <div aria-live="polite">
          {#if match}
            {@render next(11, "Verify " + object.owner)}
          {:else if record.claim >= 0}
            <p>The detail doesn’t match. Check the other wires.</p>
          {:else}
            <p>Choose a passenger’s telegram.</p>
          {/if}
        </div>
      </section>
    {/if}
    {#if !solo || solo === 11}
      <section id="s11" class="duo verify">
        <div>
          {@render label(11)}
          <h2>At the<br />window.</h2>
          {#if !match}
            {@render next(10, "Find the owner")}
          {:else if record.pressure < 40}
            {@render next(9, "Fix the faint copy")}
          {:else if record.stamp}
            {@render next(12, "Find the train")}
          {:else}
            <button class="do" onclick={() => (record.stamp = true)}>
              Stamp the ticket <span>↓</span>
            </button>
          {/if}
        </div>
        <article class="slip ticket">
          <small>PASSENGER　 /　 E–{object.code}</small>
          <h3>{match ? object.owner : "On hold"}</h3>
          <p>{text}</p>
          <small>TO　 /　 {match ? object.destination : "—"}</small>
          {#if verified}<strong class="sealed">Verified</strong>{/if}
        </article>
      </section>
    {/if}
    {#if !solo || solo === 12}
      <section id="s12" class="board">
        {@render label(12)}
        <h2>Departures</h2>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Destination</th>
              <th>Platform</th>
            </tr>
          </thead>
          <tbody>
            {#each files as f, i}
              <tr class={{ picked: verified && i === record.item }}>
                <td>{f.train}</td>
                <td>{f.destination}</td>
                <td>0{f.platform}</td>
              </tr>
            {/each}
          </tbody>
        </table>
        <p>
          {#if verified}{object.owner} is travelling to {object.destination}.{/if}The guard takes
          parcels until two minutes before departure.
        </p>
      </section>
    {/if}
    {#if !solo || solo === 13}
      <section id="s13" class="duo route">
        <div>
          {@render label(13)}
          <h2>Punch a<br />platform.</h2>
          {#if verified}
            <p>
              Tag the {object.name.toLowerCase()} for the {object.train} service to
              {object.destination}.
            </p>
          {:else}
            <p>The guard needs a verified ticket before accepting a parcel.</p>
          {/if}
          {#if !verified}
            {@render next(11, "Verify the claim first")}
          {:else if sent}
            {@render next(14, "Collect the slip")}
          {:else if record.track}
            <p role="status">Wrong service. Check platform 0{object.platform}.</p>
          {/if}
        </div>
        <div class="punch">
          {#each [1, 2, 3, 4, 5, 6] as n}
            <button
              aria-pressed={record.track === n}
              disabled={!verified}
              onclick={() => (record.track = n)}
            >
              {pad(n)}
            </button>
          {/each}
        </div>
      </section>
    {/if}
    {#if !solo || solo === 14}
      <section id="s14" class="duo release">
        <article class="slip receipt">
          <small>EAST STATION　　　 CC / {object.code}</small>
          <h3>{sent ? "Released" : "In store"}</h3>
          <dl>
            <dt>Article</dt>
            <dd>{text}</dd>
            <dt>For</dt>
            <dd>{match ? object.owner : "Unverified"}</dd>
            <dt>Service</dt>
            <dd>{sent ? object.train + " / " + object.destination : "Pending ticket"}</dd>
            <dt>Platform</dt>
            <dd>{sent ? pad(record.track) : "—"}</dd>
          </dl>
          <small>12 OCT 1974　 /　 FICTIONAL RECORD</small>
        </article>
        <div>
          {@render label(14)}
          <h2>{sent ? "All aboard." : "Still here."}</h2>
          {#if sent}
            <button class="do" onclick={() => window.print()}>
              Print claim slip <span>↗</span>
            </button>
          {:else}
            {@render next(verified ? 13 : match ? 11 : 10, "Complete the return")}
          {/if}
        </div>
      </section>
    {/if}
    {#if !solo || solo === 15}
      <section id="s15" class="night">
        <div>
          {@render label(15)}
          <h2>Last train.</h2>
          <p>
            {sent
              ? "The guard has the parcel. The station keeps the original."
              : "The luggage room stays locked until the paperwork is done."}
          </p>
          {#if !solo && sent}
            <button class="do" onclick={reset}>Another case <span>↻</span></button>
          {:else}
            {@render next(solo ? 1 : 14, solo ? "Start the shift" : "Check the slip")}
          {/if}
        </div>
        <footer>
          <small>SAKAE　 /　 063　 ·　 Fictional archive</small><a href="/motion-desk/">
            Study desk ↗
          </a>
        </footer>
      </section>
    {/if}
  </main>
  {#if solo}<a class="back" href={link(solo)}>Open in sequence ↗</a>{/if}
</div>
