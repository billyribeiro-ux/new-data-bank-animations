<script lang="ts">
  import { isolate, releaseSection, followSection } from "./isolated";
  let pinned = -1;
  import "../../transitions/lettering.css";
  import Artwork from "../../scenes/Artwork.svelte";
  import { sectors } from "../../scenes/collection";
  let showing = $state(false);
  import { cruise, glide } from "../../transitions/stage";
  import { onMount, setContext, type Snippet } from "svelte";
  import { editions, address, number, type Cut, type Edition } from "./catalog";
  let { site, children }: { site: Edition; children: Snippet<[number, (i: number) => void]> } =
    $props();
  let position = $state(0);
  let choice = $state<Cut>();
  const lettering = [
    "Original",
    "Curtain",
    "Split",
    "Press",
    "Hinge",
    "Rail",
    "Billboard",
    "Swing",
    "Rush",
    "Spectrum",
    "Echo",
    "Focus",
    "Lift",
    "Iris",
    "Squeeze",
    "Zoom",
    "Diagonal",
  ];
  let treatment = $state("Original");
  function chooseType(value: string) {
    treatment = value;
    try {
      sessionStorage.setItem("stage:lettering", value);
    } catch {
      /* In-memory selection only. */
    }
  }
  const cut = $derived(choice ?? site.cut);
  const active = $derived(Math.round(position));
  const last = $derived(site.chapters.length - 1);
  const next = $derived(editions[(editions.indexOf(site) + 1) % editions.length]);
  let reduced = $state(false);
  let quiet = $state(false);
  function setMotion(value: boolean) {
    quiet = value;
    try {
      sessionStorage.setItem("stage:quiet", String(value));
    } catch {
      /* Storage may be disabled. */
    }
  }
  let modal: HTMLDialogElement;
  let menu = $state(false);
  let query = $state("");
  const matches = $derived(
    editions.filter((s) =>
      sectors.some((sector) => sector.name === query)
        ? "collection" in s && s.collection === query
        : [
            s.name,
            s.subject,
            s.cut,
            "collection" in s
              ? s.method + " " + s.collection + " " + s.offers.join(" ")
              : "method" in s
                ? s.method + " " + s.family
                : "Originals",
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase().trim()),
    ),
  );
  let track: HTMLDivElement;
  let intro = $state(true);
  let target = 0;
  let resting = 0;
  let settleTimer: number;
  let pressed = false;
  let scrub: { id: number; x: number; width: number; start: number; moved: boolean } | undefined;
  let dragged = false;
  let raf = 0;
  let prevTime = 0;
  let velocity = 0;
  let limit = cruise;
  let hoverX = $state(0);
  let hoverY = $state(0);
  const pale = $derived(
    site.slug === "pace" ||
      site.slug === "offset" ||
      (site.slug === "north" && active === 1) ||
      (site.slug === "" && active === 4) ||
      (site.slug === "vesper" && active === 4),
  );
  setContext("stage", {
    get position() {
      return position;
    },
    get cut() {
      return cut;
    },
    get reduced() {
      return reduced || quiet;
    },
    get site() {
      return site;
    },
  });
  function height() {
    return track.offsetHeight / (last + 1);
  }
  function render(time: number) {
    const dt = time - prevTime;
    prevTime = time;
    if (reduced || quiet || scrub?.moved) {
      position = target;
      velocity = 0;
      raf = 0;
      return;
    }
    // When the user scrolls back during a glide, brake immediately even if
    // the native scrollbar has already reached the next chapter.
    const delta = target - resting;
    const reversing =
      Math.abs(delta) > 0.055 && Math.abs(delta) < 1 && delta * (target - position) < 0;
    const destination = reversing ? resting + Math.sign(delta) : target;
    const frame = glide(position, velocity, destination, dt, limit);
    position = Math.max(0, Math.min(last, frame.position));
    velocity = frame.velocity;
    raf = position === destination && !velocity ? 0 : requestAnimationFrame(render);
  }
  function measure() {
    target = Math.min(last, Math.max(0, window.scrollY / height()));
    if (!raf) {
      prevTime = performance.now();
      raf = requestAnimationFrame(render);
    }
  }
  // Native scroll stays in charge until the gesture ends. One small wheel notch
  // then finishes its cut instead of bouncing back to the previous chapter.
  function settle() {
    if (pressed || scrub || modal.open) return;
    const distance = target - resting;
    const step =
      Math.abs(distance) > 0.055 && Math.abs(distance) < 0.5
        ? resting + Math.sign(distance)
        : Math.round(target);
    go(step);
  }
  function schedule() {
    clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, 165);
  }
  function scroll() {
    measure();
    if (Math.abs(target - resting) > 0.001) {
      limit = cruise;
      schedule();
    }
  }
  function startScrub(e: PointerEvent & { currentTarget: HTMLButtonElement }) {
    dragged = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.getBoundingClientRect();
    scrub = { id: e.pointerId, x: e.clientX, width: box.width, start: target, moved: false };
  }
  function slide(e: PointerEvent) {
    if (!scrub || scrub.id !== e.pointerId) return;
    const dx = e.clientX - scrub.x;
    if (Math.abs(dx) < 5 && !scrub.moved) return;
    scrub.moved = true;
    window.scrollTo({ top: (scrub.start + dx / scrub.width) * height(), behavior: "instant" });
    measure();
  }
  function release(e: PointerEvent) {
    pressed = false;
    if (scrub?.id === e.pointerId) {
      const was = scrub;
      scrub = undefined;
      dragged = was.moved;
      if (was.moved) go(Math.round(e.type === "pointercancel" ? was.start : target));
    } else if (Math.abs(target - resting) > 0.001) schedule();
  }
  function go(index: number) {
    if (pinned >= 0) {
      if (index !== pinned) followSection(index);
      return;
    }
    clearTimeout(settleTimer);
    resting = Math.min(last, Math.max(index, 0));
    // Keep long menu jumps proportional without queuing several full glides.
    limit = cruise * Math.max(1, Math.abs(resting - position));
    if (modal.open) modal.close();
    window.scrollTo({ top: resting * height(), behavior: "instant" });
    measure();
  }
  function open(picker: boolean) {
    if (!modal.open) go(Math.round(position));
    query = "";
    modal.scrollTop = 0;
    menu = !picker;
    showing = true;
    if (!modal.open) modal.showModal();
  }
  function keyboard(e: KeyboardEvent) {
    if (pinned >= 0) return;
    if (e.key === "Escape" && scrub) {
      const original = scrub.start;
      scrub = undefined;
      go(Math.round(original));
      return;
    }
    if (
      modal.open ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      (e.target instanceof HTMLElement &&
        e.target.closest("input,select,textarea,summary,[contenteditable]"))
    )
      return;
    const from = Math.round(target);
    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight") go(from + 1);
    else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") go(from - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(last);
    else if (e.key === "Escape") open(false);
    else return;
    e.preventDefault();
  }
  function point(event: PointerEvent) {
    if (quiet || reduced || event.pointerType !== "mouse") return;
    hoverX = event.clientX / innerWidth - 0.5;
    hoverY = event.clientY / innerHeight - 0.5;
  }
  onMount(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      reduced = pref.matches;
    }
    preference();
    try {
      quiet = sessionStorage.getItem("stage:quiet") === "true";
      const savedType = sessionStorage.getItem("stage:lettering");
      if (savedType && lettering.includes(savedType)) treatment = savedType;
    } catch {
      /* Respect device settings. */
    }
    pinned = isolate(last + 1);
    if (pinned >= 0) {
      position = resting = target = pinned;
      intro = false;
      pref.addEventListener("change", preference);
      return () => {
        pref.removeEventListener("change", preference);
        releaseSection();
      };
    }
    pref.addEventListener("change", preference);
    window.addEventListener("scroll", scroll, { passive: true });
    let width = innerWidth;
    function resize() {
      if (
        !modal.open &&
        (width !== innerWidth || (!pressed && !scrub && Math.abs(target - resting) < 0.001))
      )
        go(Math.round(target));
      width = innerWidth;
    }
    window.addEventListener("resize", resize);
    // Kit restores the new route's scroll position after the component mounts.
    // Read it at the first paint to avoid gliding from the previous site's chapter.
    const initialFrame = requestAnimationFrame(() => {
      measure();
      resting = Math.round(target);
      position = target;
      if (location.hash === "#sites") open(true);
    });
    const timer = setTimeout(() => {
      intro = false;
    }, 790);
    return () => {
      cancelAnimationFrame(initialFrame);
      clearTimeout(timer);
      pref.removeEventListener("change", preference);
      clearTimeout(settleTimer);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  });
</script>

<svelte:window
  onpointerdown={() => (pressed = true)}
  onpointerup={release}
  onpointercancel={release}
  onkeydown={keyboard}
  onpointermove={point}
/>
<div class="rail" bind:this={track} aria-hidden="true">
  {#each site.chapters as title (title)}<div></div>{/each}
</div>
<main
  class={["stage", site.slug || "house", { quiet: reduced || quiet }]}
  data-type={treatment}
  style:--accent={site.color}
  style:--ink={site.ink}
  style:--mx={hoverX}
  style:--my={hoverY}
>
  {@render children(position, go)}
  <header class={{ dark: pale }}>
    <button class="brand" onclick={() => go(0)} aria-label={site.name + " home"}>
      <span aria-hidden="true">{site.mark}</span>{site.name}
    </button>
    <div class="toplinks">
      <button onclick={() => open(true)} class="sites"><i class="tiles"></i>All sites</button>
      <button class="menu" onclick={() => open(false)}>Menu <i></i></button>
    </div>
  </header>
  <footer class={{ dark: pale }}>
    {#if active === last}
      <a class="continue" href={address(next)}>Next site <span>↗</span></a>
    {:else}
      <button class="continue" onclick={() => go(active + 1)}>
        <span>↓</span>{active === 0 ? "Scroll to explore" : site.chapters[active + 1]}
      </button>
    {/if}
    <nav aria-label="Chapter progress">
      <span>{number(active)}</span>
      {#each site.chapters as label, i (label)}
        <button
          aria-label={label}
          aria-current={active === i ? "step" : undefined}
          title={label}
          onpointerdown={startScrub}
          onpointermove={slide}
          onclick={(e) => {
            if (!dragged || !e.detail) go(i);
            dragged = false;
          }}
        >
          <i style:opacity={0.32 + 0.68 * Math.max(0, 1 - Math.abs(position - i))}></i>
        </button>
      {/each}
      <span>{number(last)}</span>
    </nav>
    <div class="stepper">
      <button aria-label="Previous chapter" disabled={active === 0} onclick={() => go(active - 1)}>
        ←
      </button><button
        aria-label={active === last ? "Back to start" : "Next chapter"}
        onclick={() => go(active === last ? 0 : active + 1)}
      >
        {active === last ? "↑" : "→"}
      </button>
    </div>
  </footer>
  {#if intro && !quiet && !reduced}
    <div class="intro" aria-hidden="true"><b>{site.mark}</b></div>
  {/if}
  <dialog
    id="sites"
    bind:this={modal}
    onclose={() => (showing = false)}
    aria-label={menu ? "Chapters" : "All websites"}
  >
    <div class="dialogtop">
      <button
        onclick={() => {
          modal.scrollTop = 0;
          query = "";
          menu = !menu;
        }}
      >
        {menu ? "All sites" : "Chapters"} ↗
      </button><a class="library-link" href="/motion/">Motion library ↗</a><button
        onclick={() => modal.close()}
      >
        Close ×
      </button>
    </div>
    {#if menu}
      <div class="choices">
        <div class="chapters">
          {#each site.chapters as name, i (name)}
            <button aria-current={i === active ? "step" : undefined} onclick={() => go(i)}>
              <small>{number(i)}</small> {name}
            </button>
          {/each}
        </div>
        <div class="settings">
          <label>
            Section transition<select
              value={cut}
              onchange={(e) => (choice = e.currentTarget.value as Cut)}
            >
              {#each editions as s (s.slug)}
                <option value={s.cut}>{s.cut}{s.cut === site.cut ? " · original" : ""}</option>
              {/each}
            </select>
          </label>
          <label>
            Heading motion<select
              value={treatment}
              onchange={(e) => chooseType(e.currentTarget.value)}
            >
              {#each lettering as name (name)}<option value={name}>{name}</option>{/each}
            </select>
          </label>
          {#if reduced}
            <p>Reduced motion follows your device.</p>
          {:else}
            <label>
              <input
                type="checkbox"
                checked={quiet}
                onchange={(e) => setMotion(e.currentTarget.checked)}
              />
              Reduce motion
            </label>
          {/if}
          <a href={address(next)}>Next site · {next.name} ↗</a>
        </div>
      </div>
    {:else}
      <div class="index-heading">
        <h2>All sites <sup>{matches.length}</sup></h2>
        <input
          aria-label="Find a website or technique"
          type="search"
          placeholder="Search a niche, cut or library"
          bind:value={query}
        />
      </div>
      <div class="tabs filters" aria-label="Browse by collection" style:flex-wrap="wrap">
        {#each ["", "Originals", "Editorial", "Studios", "Tools"] as group (group)}
          <button aria-pressed={query === group} onclick={() => (query = group)}>
            {group || "All"}
          </button>
        {/each}
        <a href="/lens/" data-sveltekit-reload>Lens · 500 Lenis stories ↗</a>
        <a href="/duet/" data-sveltekit-reload>Duet · 2,000 paired projects ↗</a>
        <a href="/festival/" data-sveltekit-reload>Festival · 200 themed sites ↗</a><a
          href="/paper/"
          data-sveltekit-reload
        >
          Paper 2D · 120,000 editions ↗
        </a><a href="/volume/" data-sveltekit-reload>Volume 3D · 120,000 editions ↗</a><a
          href="/meridian/"
          data-sveltekit-reload
        >
          Meridian · 120,000 sites ↗
        </a><a href="/overture/" data-sveltekit-reload>Overture · 12,000 exhibitions ↗</a><a
          href="/flagships/"
          data-sveltekit-reload
        >
          Flagships · 120 sites ↗
        </a><a href="/kino/" data-sveltekit-reload>Kino · 4,950,000,000 editions ↗</a><a
          href="/forma/"
          data-sveltekit-reload
        >
          Forma · 45,000,000 editions ↗
        </a><a href="/pulse/" data-sveltekit-reload>Pulse · 4,900,000 editions ↗</a><a
          href="/vista/"
          data-sveltekit-reload
        >
          Vista · 98,000 editions ↗
        </a><a href="/dispatch/" data-sveltekit-reload>Dispatch · 1,800 sites ↗</a><a
          href="/atlas/"
        >
          4,000 Atlas editions ↗
        </a>
        <a href="/cinema/">40,000 cinema editions ↗</a>
        <a href="/relief/">180,000 Relief editions ↗</a><a href="/pleat/">Pleat ↗</a><a
          href="/sections/"
        >
          Sections ↗
        </a>
        <select
          aria-label="Browse industries"
          value={sectors.some((s) => s.name === query) ? query : ""}
          onchange={(e) => (query = e.currentTarget.value)}
        >
          <option value="">All industries</option>
          {#each sectors as sector (sector.name)}
            <option value={sector.name}>{sector.name}</option>
          {/each}
        </select>
      </div>
      {#if !matches.length}<p>No results. Try “3D”, “tea” or “SVG”.</p>{/if}
      <div class="posters">
        {#each matches as s (s.slug)}
          <a
            href={address(s)}
            aria-current={s === site ? "page" : undefined}
            onclick={(event) => {
              if (s === site) {
                event.preventDefault();
                go(0);
              } else modal.close();
            }}
          >
            <div class={"cover " + s.slug} style:--tile={s.color} style:--tone={s.ink}>
              {#if "collection" in s}
                {#if showing}
                  {#if s.photographic}
                    <img loading="lazy" src={"/images/" + s.photos[0] + ".webp"} alt="" />
                  {:else}
                    <Artwork
                      preview
                      photos={s.photos}
                      id={s.art[0]}
                      word={s.method.startsWith("Moving essays") ? s.premise : s.name.toUpperCase()}
                    />
                  {/if}
                {:else}
                  <b>{s.mark}</b>
                {/if}
              {:else if s.image}
                <img loading="lazy" src={"/images/" + s.image + ".webp"} alt="" />
              {:else if "family" in s}
                <img loading="lazy" src={"/images/" + s.slug + "-tile.webp"} alt="" />
              {:else}
                <b>{s.mark}</b>
              {/if}
            </div>
            <strong>{s.name}</strong><small>{s.subject} · {s.chapters.length} scenes</small><small>
              {"method" in s ? s.method : s.cut}
            </small>
          </a>
        {/each}
      </div>
    {/if}
  </dialog>
</main>
