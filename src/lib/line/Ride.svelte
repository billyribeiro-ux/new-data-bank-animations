<script lang="ts">
  import { saveFile } from "../catalog";
  import { railMotion } from "../rail";
  import {
    labels,
    clock,
    two,
    routes,
    stock,
    skies,
    ticket,
    link,
    sample,
    cities,
    type Site,
  } from "./atlas";
  import { shot, cut, travel, typeMove, clamp } from "./motion";
  import { printPass } from "./print";
  import View from "./View.svelte";
  import "./ride.css";
  let { site, pin }: { site: Site; pin: number } = $props();
  let rail: HTMLDivElement;
  let pos = $state(0),
    time = $state(0.46),
    lean = $state(0),
    quiet = $state(false),
    pause = $state(false);
  let seat = $state(0),
    stop = $state(0),
    wait = $state(10),
    party = $state(1),
    note = $state("");
  const last = labels.length - 1;
  const active = $derived(Math.round(pos)),
    base = $derived(Math.floor(pos)),
    p = $derived(pos - base);
  const place = $derived(site.place),
    route = $derived(routes[site.line]),
    train = $derived(stock[site.train]),
    guide = $derived(site.brief);
  const pass = $derived(ticket(site, seat, stop, wait, party, note));
  const frames = $derived(
    (p === 0 ? [base] : [base, base + 1]).map((i) => ({
      i,
      tr: travel(cut(site.id, base), p, i > base),
    })),
  );
  const go = railMotion({
    rail: () => rail,
    pin: () => pin,
    last,
    paused: () => pause,
    rate: 0.00051,
    frame: (value, delta, tilt, reduce) => {
      pos = value;
      time += delta;
      lean = tilt;
      quiet = reduce;
    },
  });
  const points = $derived(site.stops.map((s) => s.x + "," + s.y).join(" "));
  const headings = $derived([
    place.name,
    route,
    train,
    clock(site.start),
    "Take a seat",
    ...site.stops.map((s) => s.name),
    guide.name,
    "A view",
    wait + " min",
    two(party),
    "Field note",
    "Your route",
    "Ticket",
    "Take it home",
    "Last stop",
  ]);
  const notes = $derived([
    "",
    place.story,
    "Look past the carriage lights to the skyline.",
    "Local time · " + place.name,
    "Where will you watch the city go by?",
    place.story,
    "The next stop is " + site.stops[2].name + ".",
    guide.cue,
    "The " + route + " service ends here.",
    "Make a " + guide.output + ". " + guide.cue,
    "Pick the station you want to remember.",
    "A break at " + site.stops[1].name + " shifts the final two arrivals.",
    "Travelling together",
    "Add a line to your souvenir.",
    pass.seat + " · Party of " + party,
    "A fictional journey for " + party + ".",
    "Save your illustrated journey as a print.",
    "Next connection",
  ]);
  function frame(i: number) {
    return {
      id: shot(site.id, i),
      time: time + i * 0.71 + (i - pos) * 0.92,
      seed: place.variant,
      chapter: i,
      tilt: lean + (seat - 1) * 0.28,
    };
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "1800dvh"}></div>
<main class="night" data-line={site.id} data-active={active} style:--glow={skies[site.light].p[2]}>
  {#each frames as { i, tr } (i)}
    <section
      class={{
        poster: i === 0 || i === 2 || i === 16,
        board: [1, 3, 9, 14, 15, 17].includes(i),
        right: [4, 6, 8, 11, 13, 15].includes(i),
        stop: i >= 5 && i <= 8,
      }}
      data-scene={i}
      aria-label={labels[i]}
      inert={i !== active}
      style:clip-path={tr.mask}
    >
      <div class="vista" style:transform={tr.art}><View frame={frame(i)} /></div>
      <div class="detail" style:opacity={tr.alpha}>
        <div class="stamp">
          <span>{i === 0 ? "NL " + two(site.line + 1) : two(i + 1)}</span>
          {i === 0 ? place.region + " division" : labels[i]}
        </div>
        <h1 aria-label={headings[i]} style:--n={Math.max(4, headings[i].length)}>
          {#each Array.from(headings[i]) as ch, j (j)}
            <span aria-hidden="true" style:transform={typeMove(tr, j, headings[i].length)}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          {/each}
        </h1>
        {#if notes[i]}<p>{notes[i]}</p>{/if}
        {#if i === 0}
          <div class="service">{route} <i></i> {train} &nbsp; / &nbsp; {clock(site.start)}</div>
        {:else if i === 1}
          <svg viewBox="0 0 300 90" role="img" aria-label="Route diagram">
            <polyline {points} fill="none" stroke="currentColor" stroke-width="3" />
            {#each site.stops as a, j (a.name)}
              <circle
                cx={a.x}
                cy={a.y}
                r={6}
                fill={j === stop ? "#ff482d" : "#fff3db"}
                stroke="currentColor"
                stroke-width="2"
              />
            {/each}
          </svg>
          <div class="service">{site.stops[0].name} → {site.stops[3].name}</div>
        {:else if i === 3 || i === 14}
          <div class="arrivals">
            {#each pass.stops as point, j (point.station)}
              <div><span>{j + 1} &nbsp; {point.station}</span><span>{point.arrival}</span></div>
            {/each}
          </div>
        {:else if i === 4 || i === 10}
          <div class="pick">
            {#each
              i === 4
                ? ["Left window", "Aisle", "Right window"]
                : site.stops.map((s) => s.name) as label, j (label)
            }
              <button
                aria-pressed={(i === 4 ? seat : stop) === j}
                onclick={() => {
                  if (i === 4) seat = j;
                  else stop = j;
                }}
              >
                {label}
              </button>
            {/each}
          </div>
        {:else if i >= 5 && i <= 8}
          <div class="service">
            {pass.stops[i - 5].arrival} &nbsp; / &nbsp; Platform {two(((site.line + i) % 8) + 1)}
          </div>
          <button class="save" aria-pressed={stop === i - 5} onclick={() => (stop = i - 5)}>
            {stop === i - 5 ? "✳ Saved to ticket" : "Save this stop +"}
          </button>
        {:else if i === 9}
          <span class="service">{guide.output} / {pass.favourite}</span>
        {:else if i === 11}
          <input
            type="range"
            aria-label="Transfer time"
            bind:value={wait}
            min="5"
            step="5"
            max="60"
          />
        {:else if i === 12}
          <div class="pick">
            <button disabled={party === 1} aria-label="Remove passenger" onclick={() => party--}>
              −
            </button><button
              disabled={party === 12}
              aria-label="Add passenger"
              onclick={() => party++}
            >
              +
            </button>
          </div>
        {:else if i === 13}
          <input
            aria-label="Travel note"
            type="text"
            bind:value={note}
            maxlength="54"
            placeholder={place.name + " at " + pass.light.toLowerCase()}
          />
        {:else if i === 15}
          <div class="stub">
            {pass.city} / {pass.favourite}
            <div></div>
          </div>
          <button
            class="save"
            onclick={() =>
              saveFile(place.slug + ".json", JSON.stringify(pass, null, 2), "application/json")
            }
          >
            Save pass ↓
          </button>
        {:else if i === 16}
          <button class="save" onclick={() => printPass(frame(stop + 5), pass)}>
            Download PNG ↓
          </button>
        {:else if i === 17}
          <div class="pick">
            <a href={link(sample((site.city + 37) % cities.length))}>Next city ↗</a><a
              href="/line/"
            >
              All routes
            </a><a href={"/sections/?bank=line&id=" + site.id}>Sections</a>
          </div>
        {/if}
      </div>
    </section>
  {/each}
  {#if pin < 0}
    <div class="conductor">
      <a href="/line/"><i aria-hidden="true">❯❯</i> Nightline</a><small>
        {two(site.city + 1)} — {place.name} / {guide.name}
      </small>
      <div>
        <a href={"/sections/?bank=line&id=" + site.id + "&s=" + active}>Sections</a><a
          href={
            "/line/lab/?m=" +
            shot(site.id, active) +
            "&c=" +
            cut(site.id, Math.min(16, active)) +
            "&seed=" +
            place.variant
          }
        >
          Motion ↗
        </a><button disabled={quiet} onclick={() => (pause = !pause)}>
          {quiet ? "Still" : pause ? "Play" : "Pause"}
        </button>
      </div>
    </div>
    <nav aria-label="Rail journey">
      <button disabled={!active} onclick={() => go(active - 1)} aria-label="Previous section">
        ↑
      </button>
      <select aria-label="Chapter" value={active} onchange={(e) => go(+e.currentTarget.value)}>
        {#each labels as name, j (name)}<option value={j}>{two(j + 1)} / {name}</option>{/each}
      </select>
      <div>
        {#each labels as name, j (name)}
          <button
            aria-label={name}
            aria-current={j === active ? "step" : undefined}
            onclick={() => go(j)}
            style:--fill={clamp(pos - j + 1)}
          >
            <i></i>
          </button>
        {/each}
      </div>
      <button onclick={() => go(active === last ? 0 : active + 1)}>
        {active === last ? "Restart ↑" : active === 0 ? "Scroll to ride ↓" : "Next stop ↓"}
      </button>
    </nav>
  {/if}
</main>
