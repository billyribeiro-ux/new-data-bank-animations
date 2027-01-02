<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount, tick } from "svelte";
  import { parts, rows, seats, titles, pad, path, saveTicket } from "./programme";
  import { mountHouse } from "./house";
  import "./theatre.css";

  let root: HTMLElement, menu: HTMLDialogElement;
  let solo = $state(0),
    active = $state(1);
  const valid = (id: string | null) => seats.find((s) => s.id === id && !s.taken);
  let seat = $state(valid("B5")!);
  let piece = $derived(parts[seat.act]);
  let side = $derived(seat.i < 3 ? "Left" : seat.i > 6 ? "Right" : "Centre");
  let stored = $state(true);
  let missing = $state<string[]>([]);
  let note = $state("");
  let cast = $state(0),
    count = $state(0),
    material = $state(0),
    dim = $state(76),
    partner = $state(0),
    standby = $state(0),
    ripple = $state(4),
    curtain = $state(true);
  const marks = [
    [17, 45],
    [35, 33],
    [54, 28],
    [72, 35],
    [82, 52],
    [65, 67],
    [47, 60],
    [43, 48],
  ];
  const counts = [
    "Weight over the left heel.",
    "Cross to the first chalk line.",
    "Ribs turn towards the piano.",
    "Spot the exit above the stalls.",
    "Open both arms to the light.",
    "Sweep the hem through the turn.",
    "Let the shoulders settle.",
    "Stop just shy of centre.",
  ];
  const fabrics = [
    [
      "Pleated silk",
      "The soloist wears an extra half-circle of silk. When she stops, the hem takes a beat to settle.",
    ],
    ["Washed cotton", "The seven rehearse in loose cotton so a ripple reads from the back row."],
    [
      "Black crepe",
      "A matte finish joins the duet into one silhouette. The light catches only their skin.",
    ],
  ];
  const calls = [
    ["Standby", "The fly operator holds the red cloth just above the boards."],
    ["Go", "The cloth rises on the pianist’s lifted wrist. The dancers face away."],
    ["Clear", "Both dancers have left. Bring the white side light up for the company."],
  ];
  const key = "sable-theatre:chair",
    journal = "sable-theatre:note";
  const show = (n: number) => !solo || solo === n;
  function save(k: string, value: string) {
    try {
      localStorage.setItem(k, value);
    } catch {
      stored = false;
    }
  }
  function choose(index: number, focus = false) {
    const next = seats[index];
    if (!next || next.taken) return;
    seat = next;
    save(key, seat.id);
    if (focus)
      root
        .querySelector<HTMLButtonElement>('[data-chair="' + seat.id + '"]')
        ?.focus({ preventScroll: true });
  }
  function arrow(e: KeyboardEvent, idx: number) {
    const d: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -10, ArrowDown: 10 };
    const step = d[e.key];
    if (!step) return;
    e.preventDefault();
    let next = idx + step;
    while (seats[next]?.taken) next += step;
    if (Math.abs(step) === 1 && Math.floor(next / 10) !== Math.floor(idx / 10)) return;
    choose(next, true);
  }
  function nav(e: MouseEvent, n: number, animate = false) {
    if (solo || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    menu.close();
    const target = root.querySelector<HTMLElement>("#s" + n)!;
    const top = n === 1 ? 0 : target.getBoundingClientRect().top + scrollY;
    if (location.hash !== "#s" + n) void goto("#s" + n, { shallow: true });
    const smooth = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
    if (n === 1) {
      root.querySelector<HTMLElement>(".pin")!.inert = false;
      root
        .querySelector<HTMLButtonElement>('[data-chair="' + seat.id + '"]')
        ?.focus({ preventScroll: true });
    } else target.focus({ preventScroll: true });
  }
  onMount(() => {
    let cleanup: (() => void) | undefined,
      alive = true;
    const n = Number(new URLSearchParams(location.search).get("solo"));
    if (Number.isInteger(n) && n >= 1 && n <= 20) solo = active = n;
    try {
      seat = valid(localStorage.getItem(key)) ?? seat;
      note = (localStorage.getItem(journal) || "").slice(0, 240);
    } catch {
      stored = false;
    }
    void tick().then(() => {
      if (!alive) return;
      if (solo) {
        root.dataset.ready = "true";
        window.scrollTo(0, 0);
      } else cleanup = mountHouse(root, (n) => (active = n));
    });
    return () => {
      alive = false;
      cleanup?.();
    };
  });
</script>

{#snippet still(name: string, description: string)}
  {#if missing.includes(name)}
    <span class="unloaded">{description}</span>
  {:else}
    <img src={path(name)} alt={description} onerror={() => (missing = [...missing, name])} />
  {/if}
{/snippet}
{#snippet plate(sheet: string, column: number, line: number, desc: string)}
  <div class="plate" style:--across={column} style:--down={line}>
    {@render still(sheet, desc)}
  </div>
{/snippet}
{#snippet link(n: number, label: string)}
  <a class="under" href={"./#s" + n} onclick={(e) => nav(e, n)}>
    {label} <span aria-hidden="true">↗</span>
  </a>
{/snippet}
{#snippet tag(n: number)}
  <small class="tag">{pad(n)}　/　{titles[n - 1]}</small>
{/snippet}

<div class={["sable", { solo: !!solo }]} bind:this={root} data-sveltekit-reload>
  <header class="mast">
    <a class="wordmark" href="./#s1" onclick={(e) => nav(e, 1)}>
      <svg
        viewBox="0 0 40 34"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        {#each [1, 6, 11, 16] as d}
          <path
            d={"M" + d + " 33 V21 A" + (20 - d) + " " + (20 - d) + " 0 1 1 " + (40 - d) + " 21 V33"}
          />
        {/each}
      </svg>
      <span>Sable Theatre</span>
    </a>
    {#if solo}
      <a href={"./#s" + solo}>Open in story ↗</a>
    {:else if active > 1}
      <a class="chair-link" href="./#s1" onclick={(e) => nav(e, 1)}>Seat {seat.id}　↖</a>
    {:else}
      <a class="desk-link" href="/atlas50/">↖ Review desk</a>
    {/if}
    <button
      class="contents"
      aria-label={"Programme, scene " + active + " of 20"}
      onclick={() => menu.showModal()}
      aria-haspopup="dialog"
    >
      <span>Programme</span> {pad(active)} / 20 <i aria-hidden="true"></i>
    </button>
  </header>
  <dialog bind:this={menu} aria-label="Programme index">
    <div class="menu-head">Programme<button onclick={() => menu.close()}>Close ×</button></div>
    {#each titles as title, i}
      <div class="entry">
        <a
          aria-current={active === i + 1 ? "location" : undefined}
          href={"./#s" + (i + 1)}
          onclick={(e) => nav(e, i + 1)}
        >
          <small>{pad(i + 1)}</small> {title}
        </a>
        <a aria-label={"Solo · " + title} href={"?solo=" + (i + 1)}>Solo ↗</a>
      </div>
    {/each}
  </dialog>
  <main>
    {#if show(1) || show(2)}
      <div
        class="launch"
        style:--shift={(4.5 - seat.i) * 0.29 + "%"}
        style:--reach={1.034 + (2 - (seat.r % 3)) * 0.009}
        style:--pan={seat.act === 0 ? "-7%" : "0%"}
        style:--focus={seat.act === 0 ? "58%" : seat.act === 1 ? "50%" : "52%"}
      >
        {#if show(1)}
          <section id="s1" class="house" aria-label={titles[0]}>
            <div class="pin">
              <div class="aperture" aria-hidden="true">
                <div class="celluloid">
                  <div class="reframe">{@render still(piece.art, piece.alt)}</div>
                </div>
              </div>
              <div class="bill">
                <small class="kicker">Open rehearsal　/　Vol. 01</small>
                <h1>Dress <em>Circle</em></h1>
                <p>Choose a seat. Each part of the house opens a different rehearsal.</p>
                <div class="selection" aria-live="polite">
                  <strong>{seat.id}</strong>
                  <div>
                    <span>{piece.zone} · {side}</span><small>{piece.title}　/　{piece.kind}</small>
                  </div>
                </div>
                <a class="enter" href="./#s2" onclick={(e) => nav(e, 2, true)}>
                  Enter rehearsal <span aria-hidden="true">↓</span>
                </a>
              </div>
              <div class="plan">
                <div class="picture">{@render still(piece.art, piece.alt)}</div>
                <div class="stage-note"><i></i>Stage<i></i></div>
                <div
                  class="chart"
                  role="group"
                  aria-label="Seating. Choose with arrow keys or tap a chair."
                >
                  {#each rows as row, r}
                    <div class={["bank", { aisle: r === 3 || r === 6 }]}>
                      <span>{row}</span>
                      {#each seats.slice(r * 10, r * 10 + 10) as chair, i}
                        {const delta = $derived(i - 4.5)}
                        <button
                          type="button"
                          data-chair={chair.id}
                          class={["chair", { selected: seat.id === chair.id }]}
                          style:--angle={-delta * 3 + "deg"}
                          style:--arc={0.07 * (20.25 - delta ** 2) + "em"}
                          aria-label={
                            "Seat " +
                            chair.id +
                            " · " +
                            parts[chair.act].zone +
                            (chair.taken ? " · unavailable" : "")
                          }
                          aria-pressed={seat.id === chair.id}
                          disabled={chair.taken}
                          tabindex={seat.id === chair.id ? 0 : -1}
                          onkeydown={(e) => arrow(e, r * 10 + i)}
                          onclick={() => choose(r * 10 + i)}
                        >
                          <span>{i + 1}</span>
                        </button>
                      {/each}
                      <span>{row}</span>
                    </div>
                  {/each}
                </div>
                <div class="chart-key">
                  <span>Available</span><span>Selected</span><span>Taken</span>
                </div>
              </div>
            </div>
          </section>
        {/if}
        {#if show(2)}
          <section id="s2" class="arrival" aria-label={titles[1]} tabindex="-1">
            <div class="quiet-shot">{@render still(piece.art, piece.alt)}</div>
            <div class="scene-copy">
              <small>Seat {seat.id}　/　{piece.zone}　/　{piece.kind}</small>
              <h2>{piece.title}</h2>
              <p>{piece.lens}</p>
              {@render link(1, "Change seat")} {@render link(3, "Read the programme")}
            </div>
          </section>
        {/if}
      </div>
    {/if}
    {#if show(3)}
      <section id="s3" class="paper order" tabindex="-1" aria-label={titles[2]}>
        {@render tag(3)}
        <h2>Three <em>studies.</em></h2>
        <p>Choose a study to see it from a suggested seat.</p>
        <div class="lineup">
          {#each parts as part, i}
            <a
              href="./#s2"
              onclick={(e) => {
                choose([4, 34, 64][i]);
                nav(e, 2);
              }}
            >
              <div>{@render still(part.art, part.alt)}</div>
              <small>{part.call}　/　{part.kind}</small><strong>{part.title} ↗</strong>
            </a>
          {/each}
        </div>
      </section>
    {/if}
    {#if show(4)}
      <section id="s4" class="paper spread" tabindex="-1" aria-label={titles[3]}>
        {#if cast === 0}
          {@render plate("house", 1, 0, "Inez pauses in a sliver of light, eyes shut.")}
        {:else}
          <div class="portrait">{@render still(parts[cast].art, parts[cast].alt)}</div>
        {/if}
        <div>
          {@render tag(4)}
          <h2>Company<br /><em>notes.</em></h2>
          <div class="options">
            {#each parts as part, i}
              <button aria-pressed={cast === i} onclick={() => (cast = i)}>{part.kind}</button>
            {/each}
          </div>
          <h3>{parts[cast].cast}</h3>
          <p>{parts[cast].note}</p>
        </div>
      </section>
    {/if}
    {#if show(5)}
      <section id="s5" class="spread reverse" tabindex="-1" aria-label={titles[4]}>
        {@render plate("wings", 0, 0, "A dancer balances on a taped forefoot on the boards.")}
        <div>
          {@render tag(5)}
          <blockquote>“The tape tells me when I’m turning on the outside of my foot.”</blockquote>
          <small>Inez Vale　/　Soloist</small>
        </div>
      </section>
    {/if}
    {#if show(6)}
      <section id="s6" class="spread" tabindex="-1" aria-label={titles[5]}>
        <div class="boards">
          <svg viewBox="0 0 100 92" aria-label="Travel of the soloist over eight counts" role="img">
            <path
              d="M50 0V92M0 46H100"
              stroke="currentColor"
              stroke-width=".25"
              stroke-dasharray="1 1"
            />
            <polyline
              points={marks.join(" ")}
              fill="none"
              stroke="currentColor"
              stroke-width=".5"
            />
            <polyline
              points={marks.slice(0, count + 1).join(" ")}
              stroke="#ff927f"
              stroke-width="1.05"
              fill="none"
            />
            {#each marks as [x, y], k}
              <circle
                cx={x}
                cy={y}
                r={count === k ? 5 : 1.5}
                fill={count === k ? "#ff896f" : "currentColor"}
              />
              <text {x} y={y - 7} text-anchor="middle" fill="currentColor" font-size="4">
                {k + 1}
              </text>
            {/each}
          </svg>
          <small>Apron</small>
        </div>
        <div>
          {@render tag(6)}
          <h2>Eight <em>counts.</em></h2>
          <p>Trace Inez’s first turn on the floor plan.</p>
          <div class="options steps">
            {#each marks as _, k}
              <button aria-pressed={count === k} onclick={() => (count = k)}>{k + 1}</button>
            {/each}
          </div>
          <p aria-live="polite">{counts[count]}</p>
        </div>
      </section>
    {/if}
    {#if show(7)}
      <section id="s7" class="paper spread" tabindex="-1" aria-label={titles[6]}>
        {#if material === 0}
          {@render plate("wings", 1, 0, "Ivory silk on a costume rail.")}
        {:else}
          {const cloth = $derived(parts[3 - material])}
          <div class="portrait texture">{@render still(cloth.art, cloth.alt)}</div>
        {/if}
        <div>
          {@render tag(7)}
          <h2>Cut for <em>air.</em></h2>
          <div class="options">
            {#each fabrics as cloth, k}
              <button aria-pressed={material === k} onclick={() => (material = k)}>
                {cloth[0]}
              </button>
            {/each}
          </div>
          <p>{fabrics[material][1]}</p>
        </div>
      </section>
    {/if}
    {#if show(8)}
      <section id="s8" class="spread reverse" tabindex="-1" aria-label={titles[7]}>
        <div class="lamp" style:filter={"brightness(" + (0.1 + dim / 77) + ")"}>
          {@render plate("wings", 1, 1, "A stage light hangs above the curtain.")}
        </div>
        <div>
          {@render tag(8)}
          <h2>First <em>light.</em></h2>
          <p>Bring up the left lantern. Too much light reveals the ropes above the curtains.</p>
          <label>
            Lantern level　{dim}% <input type="range" min="0" max="100" bind:value={dim} />
          </label>
        </div>
      </section>
    {/if}
    {#if show(9)}
      <section id="s9" class="panorama" tabindex="-1" aria-label={titles[8]}>
        {@render still("duet", parts[1].alt)}
        <div>
          {@render tag(9)}
          <h2>The <em>catch.</em></h2>
          <p>A pause at the lowest point buys Mira just enough time to find her foot again.</p>
        </div>
      </section>
    {/if}
    {#if show(10)}
      <section id="s10" class="red spread" tabindex="-1" aria-label={titles[9]}>
        {#if partner === 0}
          {@render plate("house", 0, 1, "A partner takes the weight of a relaxed wrist.")}
        {:else}
          <div class="portrait">{@render still(parts[1].art, parts[1].alt)}</div>
        {/if}
        <div>
          {@render tag(10)}
          <h2>Two <em>accounts.</em></h2>
          <div class="options">
            {#each ["Mira", "Teo"] as whom, k}
              <button aria-pressed={partner === k} onclick={() => (partner = k)}>{whom}</button>
            {/each}
          </div>
          <blockquote>
            {partner
              ? "“I watch her elbow. If it locks, I’ve come in a fraction too soon.”"
              : "“I give him my wrist first. If he takes the whole hand, I can’t turn.”"}
          </blockquote>
        </div>
      </section>
    {/if}
    {#if show(11)}
      <section id="s11" class="spread reverse" tabindex="-1" aria-label={titles[10]}>
        {@render plate("wings", 0, 1, "The rehearsal pianist at an upright.")}
        <div>
          {@render tag(11)}
          <h2>The <em>rest.</em></h2>
          <p>
            At the end of the duet, pianist Ada Moss keeps both hands suspended over the keys. The
            stage manager watches her left wrist for the next cue.
          </p>
          {@render link(12, "Take the cue")}
        </div>
      </section>
    {/if}
    {#if show(12)}
      <section id="s12" class="call" data-cue={standby} tabindex="-1" aria-label={titles[11]}>
        {@render tag(12)}
        <h2 aria-live="polite">{calls[standby][0]}<em>.</em></h2>
        <p>{calls[standby][1]}</p>
        <button class="enter" onclick={() => (standby = (standby + 1) % 3)}>
          {standby === 2 ? "Reset cue" : "Call “" + calls[standby + 1][0] + "”"} <span>→</span>
        </button>
      </section>
    {/if}
    {#if show(13)}
      <section id="s13" class="panorama current" tabindex="-1" aria-label={titles[12]}>
        {@render still("ensemble", parts[2].alt)}
        <div>
          {@render tag(13)}
          <h2>One <em>line.</em></h2>
          <p>
            From the balcony you can see the last dancer still at rest as the first reaches out.
          </p>
        </div>
      </section>
    {/if}
    {#if show(14)}
      <section id="s14" class="cool spread" tabindex="-1" aria-label={titles[13]}>
        <div class="canon" aria-hidden="true">
          {#each Array(7) as _, i}
            <div style:--height={(i + 1) * 8 + "%"} class={{ reached: i < ripple }}>
              <span>{pad(i + 1)}</span>
            </div>
          {/each}
        </div>
        <div>
          {@render tag(14)}
          <h2>The <em>canon.</em></h2>
          <p>
            Each entrance follows the previous one by two counts. Advance the phrase to bring all
            seven into the light.
          </p>
          <label>
            Count {pad(2 * ripple - 1)}　/　{ripple} on stage
            <input aria-label="Dancers on stage" type="range" min="1" max="7" bind:value={ripple} />
          </label>
        </div>
      </section>
    {/if}
    {#if show(15)}
      <section
        id="s15"
        class={["panorama veil", { shut: curtain }]}
        tabindex="-1"
        aria-label={titles[14]}
      >
        {@render still("solo", parts[0].alt)}
        {@render plate("house", 1, 1, "Gold light shines through a break in the curtains.")}
        <div class="pull">
          {@render tag(15)}
          <h2>{curtain ? "Curtain." : "Encore."}</h2>
          <button class="under" onclick={() => (curtain = !curtain)}>
            {curtain ? "Raise for a solo" : "Lower the curtain"} {curtain ? "↑" : "↓"}
          </button>
        </div>
      </section>
    {/if}
    {#if show(16)}
      <section id="s16" class="paper credits" tabindex="-1" aria-label={titles[15]}>
        {@render tag(16)}
        <h2>Behind <em>the house.</em></h2>
        <dl>
          {#each
            [
              ["Choreography", "Ari Bell"],
              ["Costume", "Nell Ota"],
              ["Lighting", "Sam Rhodes"],
              ["Stage management", "Lou Lin"],
              ["Rehearsal piano", "Ada Moss"],
            ] as pair
          }
            <div>
              <dt>{pair[0]}</dt>
              <dd>{pair[1]}</dd>
            </div>
          {/each}
        </dl>
        <p>A fictional production. All rehearsal images are original AI-generated stills.</p>
      </section>
    {/if}
    {#if show(17)}
      <section id="s17" class="spread paper" tabindex="-1" aria-label={titles[16]}>
        {@render plate("house", 0, 0, "Empty curved rows of wine-coloured seats.")}
        <div>
          {@render tag(17)}
          <h2>Row <em>{rows[seat.r]}.</em></h2>
          <p>
            {seat.r >= 6
              ? "Take the lift to the circle, one level up."
              : "The stalls are on the foyer level."}
            Enter through the {seat.i < 5 ? "left" : "right"} door. Seat {seat.id} is
            {seat.i < 5 ? seat.i + 1 : 10 - seat.i} in from the outer aisle.
          </p>
          {@render link(1, "Choose another seat")}
        </div>
      </section>
    {/if}
    {#if show(18)}
      <section id="s18" class="paper journal" tabindex="-1" aria-label={titles[17]}>
        {@render tag(18)}
        <h2>What <em>stayed?</em></h2>
        <label>
          Leave yourself a note about the rehearsal.
          <textarea
            maxlength="240"
            rows="3"
            bind:value={note}
            oninput={(e) => save(journal, e.currentTarget.value)}
            placeholder="I kept watching…"
          ></textarea>
        </label>
        <small>
          {stored ? "Saved in this browser" : "This visit only"}　·　{note.length} / 240
        </small>
        <button
          class="under"
          onclick={() => {
            note = "";
            save(journal, "");
          }}
        >
          Clear note
        </button>
      </section>
    {/if}
    {#if show(19)}
      <section id="s19" class="souvenir" tabindex="-1" aria-label={titles[18]}>
        {@render tag(19)}
        <div class="ticket">
          <div>
            <small>Sable Theatre</small>
            <h2>Dress <em>Circle</em></h2>
            <span>{piece.title} · {piece.call}</span>
          </div>
          <div><small>Seat</small><strong>{seat.id}</strong><small>{piece.zone}</small></div>
        </div>
        <button class="enter" onclick={() => saveTicket(seat)}>Save ticket <span>↓</span></button>
        <p>A souvenir SVG. No admission or booking.</p>
      </section>
    {/if}
    {#if show(20)}
      <section id="s20" class="end" tabindex="-1" aria-label={titles[19]}>
        {@render tag(20)}
        <h2>Good <em>night.</em></h2>
        {@render link(1, "Return to the house")} {@render link(3, "See another rehearsal")}
      </section>
    {/if}
  </main>
  <footer>
    <a href="/atlas50/">↖ Review desk</a>
    {#if solo}
      <a href={"./#s" + solo}>Open in story ↗</a>
    {:else}
      <button onclick={() => menu.showModal()}>Programme ↑</button>
    {/if}
    <a href="/atlas50/snow-blind/">Next site ↗</a>
  </footer>
</div>
