<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { follow } from "../flagships/timeline";
  import { save, foreground } from "../festival/tools";
  import { finishes, direction } from "../festival/directions";
  import {
    sites,
    studios,
    count,
    formats,
    scripts,
    effects,
    reels,
    wipes,
    moves,
    link,
    scene,
    decode,
    csvHead,
    csv,
    pad,
    type Project,
  } from "./catalog";
  import { controls, transition } from "./optics";
  import { initial, restore } from "./preferences";
  import { prompts } from "./copy";
  import Display from "./Display.svelte";
  import "./style.css";
  let { s }: { s: Project } = $props();
  const storage = $derived("duet-1-" + s.slug);
  let root: HTMLDivElement,
    menu = $state<HTMLDialogElement>()!,
    ready = $state(false),
    reduced = $state(false),
    paused = $state(false),
    dialog = $state(false),
    solo = $state(-1),
    p = $state(0),
    settings = $state(initial()),
    choice = $state(-1),
    notice = $state(""),
    peek = $state(0),
    only = $state(false);
  let seek = (n: number) => {
    void n;
  };
  const n = $derived(Math.round(p)),
    shot = $derived(scene(s, n)),
    j = $derived(shot.shot),
    a = $derived(shot.act),
    b = $derived(shot.step),
    r = $derived(shot.reel),
    film = $derived(reels[r]),
    quiet = $derived(paused || reduced || dialog),
    d = $derived(quiet ? 0 : p - n);
  const before = $derived(scene(s, Math.floor(p))),
    veil = $derived(transition(before.cut, before.move, d));
  const fx = $derived(choice < 0 ? shot.fx : choice),
    back = $derived(s.colors[settings.tone]),
    fg = $derived(foreground(back)),
    star = $derived(settings.saved.includes(n));
  const layout = $derived((s.studio + a + b + r) % 5),
    num = (i: number) => String(i + 1).padStart(3, "0");
  const title = $derived(
    n === 0
      ? s.name
      : j === 0
        ? film[0]
        : n === 639
          ? "Fin."
          : j === 63
            ? "Up next"
            : j === 1
              ? s.lead.name
              : j === 2
                ? s.partner.name
                : a > 0 && a < 7 && b === 0
                  ? shot.cue
                  : b === 1 && a !== 7
                    ? film[2]
                    : shot.title,
  );
  const word = $derived(settings.caption.trim() || shot.cue);
  const crowd = $derived(
    only ? settings.saved : Array.from({ length: 64 }, (_, z) => peek * 64 + z),
  );
  function fit(node: HTMLHeadingElement) {
    const parent = node.parentElement!;
    function adjust() {
      if (!node.isConnected) return;
      node.style.removeProperty("font-size");
      const max = parent.clientWidth * 0.965;
      const w = Math.max(
        ...Array.from(node.querySelectorAll<HTMLElement>(".du-word"), (el) => el.scrollWidth),
      );
      if (max > 0 && w > max)
        node.style.fontSize = (parseFloat(getComputedStyle(node).fontSize) * max) / w + "px";
    }
    adjust();
    document.fonts.ready.then(adjust);
    document.fonts.addEventListener("loadingdone", adjust);
    window.addEventListener("resize", adjust);
    return () => {
      document.fonts.removeEventListener("loadingdone", adjust);
      window.removeEventListener("resize", adjust);
    };
  }
  function flip(i: number) {
    settings.saved = settings.saved.includes(i)
      ? settings.saved.filter((x) => x !== i)
      : [...settings.saved, i];
  }
  function show(stars = false) {
    only = stars;
    peek = r;
    menu.showModal();
    dialog = true;
    menu.scrollTop = 0;
  }
  function go(index: number) {
    if (menu?.open) {
      menu.close();
      dialog = false;
    }
    if (index < 0 || index >= count) return;
    if (solo >= 0) location.assign(link(s, index, false));
    else seek(index);
  }
  function directory(all = false) {
    save(
      s.slug + (all ? "" : "-" + pad(r + 1)) + ".csv",
      csvHead + csv(s, location.origin, all ? -1 : r),
    );
  }
  function notebook() {
    save(
      s.slug + ".json",
      JSON.stringify(
        {
          project: s.name,
          settings,
          position: n + 1,
          effect: effects[fx],
          links: settings.saved.map((i) => location.origin + link(s, i)),
        },
        null,
        2,
      ),
    );
  }
  function printFrame() {
    const art = root.querySelector("canvas");
    if (!art?.dataset.frame) {
      notice = "Preparing artwork";
      return;
    }
    const out = document.createElement("canvas");
    out.width = 1440;
    out.height = 1800;
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, 1440, 1800);
    ctx.fillStyle = fg;
    ctx.font = "32px 'Space Mono'";
    ctx.fillText((s.lead.name + " × " + s.partner.name).toUpperCase(), 75, 95);
    ctx.textAlign = "right";
    ctx.fillText(film[0].toUpperCase() + " / " + num(n), 1365, 95);
    ctx.textAlign = "left";
    ctx.fillRect(75, 137, 1290, 2);
    ctx.drawImage(art, 40, 115, 1360, 1360);
    ctx.font = "bold 200px " + getComputedStyle(art).getPropertyValue("--face");
    ctx.fillText(settings.caption.trim() || s.name, 66, 1624, 1308);
    ctx.font = "35px 'Space Mono'";
    ctx.fillText([s.medium, shot.title, effects[fx], film[2]].join("    /    "), 75, 1733, 1290);
    out.toBlob((blob) => {
      if (blob) {
        save(s.slug + "-" + num(n) + ".png", blob);
        notice = "Print saved";
      }
    });
  }
  function reset() {
    const { saved } = settings;
    settings = { ...initial(), saved };
    choice = -1;
  }
  $effect(() => {
    if (ready) {
      const value = JSON.stringify(settings);
      try {
        localStorage.setItem(storage, value);
      } catch {
        /* Storage may be disabled. */
      }
    }
  });
  onMount(() => {
    solo = decode(new URL(location.href).searchParams.get("solo"));
    if (solo === -2) return;
    if (solo >= 0) p = solo;
    try {
      settings = restore(localStorage.getItem(storage) || "{}");
    } catch {
      /* No storage. */
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function onChange() {
      reduced = mq.matches;
    }
    onChange();
    mq.addEventListener("change", onChange);
    const rail = follow(
      root,
      { chapters: Array(count) },
      solo,
      (value) => {
        if (n !== Math.round(value)) {
          notice = "";
          choice = -1;
          if (document.activeElement?.closest(".du-copy"))
            (document.activeElement as HTMLElement).blur();
        }
        p = quiet ? Math.round(value) : value;
      },
      () => quiet,
      (uri) => void goto(uri, { replace: true, shallow: true }),
    );
    seek = rail.seek;
    ready = true;
    return () => {
      rail.destroy();
      mq.removeEventListener("change", onChange);
    };
  });
</script>

<svelte:head>
  <title>{s.name} · {s.category} — Duet</title>
  <meta name="description" content={s.line} />
</svelte:head>
<div
  bind:this={root}
  class={[
    "du du-film du-layout" + layout + " du-font" + s.skin + " du-type" + s.script,
    { quiet, solo: solo !== -1 },
  ]}
  style:--bg={back}
  style:--fg={fg}
  style:--pop={s.colors[4]}
  style:--paper={s.colors[1]}
  style:--d={d}
  data-project={s.slug}
  data-ready={ready}
  data-pos={n + 1}
>
  <div class="du-pin">
    {#if solo === -2}
      <a href={link(s)} data-sveltekit-reload>Scene unavailable · See {s.name} ↗</a>
    {:else}
      <header>
        <a
          data-sveltekit-reload
          href={"/duet/?medium=" + s.medium}
          class="du-brand"
          aria-label="Open Duet gallery"
        >
          <span class="du-logo"></span>Duet
        </a>
        <small class="du-wide">{s.name}　 /　 {s.medium}　 /　 {studios[s.studio]}</small>
        <button
          class="du-round"
          aria-label={paused ? "Resume" : "Pause"}
          disabled={reduced}
          onclick={() => (paused = !paused)}
        >
          {quiet ? "▶" : "Ⅱ"}
        </button>
        <button onclick={() => show()}>Scenes　☰</button>
      </header>
      <div class="du-stage">
        <Display {s} {settings} {p} {fx} {word} {quiet} />
      </div>
      {#if a === 3 || r === 5}
        <div class="du-band" aria-hidden="true">
          {#each Array(6) as _}<span>{word}　✳　</span>{/each}
        </div>
      {/if}
      <main>
        {#key n}
          <section
            class={["du-copy sf-scroll", { cover: j === 0 }]}
            style:opacity={Math.max(0, 1 - Math.abs(d) * 2)}
          >
            <small class="du-tag">
              <i></i>{#if j === 0}
                {s.category}　/　{r === 0 ? s.medium : film[0]}
              {:else}
                {pad(r + 1)}　{film[0]}　 /　{shot.cue}
              {/if}
            </small>
            <h1 aria-label={title} {@attach fit}>
              {#each title.split(" ") as part}
                <span class="du-word">
                  {#each [...part] as char, k}<span style:--k={k}>{char}</span>{/each}
                </span>{" "}
              {/each}
            </h1>
            {#if j === 0}
              <p>{n === 0 ? s.line : film[1]}</p>
              <div class="du-row">
                <button class="du-action" onclick={() => go(n + 1)}>
                  {n === 0 ? "Begin" : "Play reel"}　↓
                </button><small>{s.lead.name} × {s.partner.name}</small>
              </div>
            {:else if j === 1 || j === 2}
              <p>{(j === 1 ? s.lead : s.partner).theme}</p>
              <p>{(j === 1 ? s.lead : s.partner).intro}</p>
              <button onclick={() => go(n + 1)}>
                {j === 1 ? "Meet " + s.partner.name : "See the storyboard"} →
              </button>
            {:else if j === 3 || j === 58}
              <div class="du-row">
                {#each Array(6) as _, z}
                  <button onclick={() => go(r * 64 + (z + 1) * 8)}>
                    {pad(z + 1)} {scene(s, r * 64 + (z + 1) * 8).cue}
                  </button>
                {/each}
              </div>
            {:else if j === 4 || (a > 0 && a < 7 && b === 5)}
              <p>{studios[s.studio]} · Choose the backdrop.</p>
              <div class="du-row du-chips">
                {#each s.colors as color, k}
                  <button
                    aria-label={"Choose " + color}
                    style:background={color}
                    aria-pressed={settings.tone === k}
                    onclick={() => (settings.tone = k)}
                  ></button>
                {/each}
              </div>
            {:else if j === 5 || j === 57}
              <label>
                Playback · {settings.speed}%<input
                  type="range"
                  aria-label="Tempo"
                  min="10"
                  max="175"
                  disabled={quiet}
                  bind:value={settings.speed}
                />
              </label>
              {#if quiet}<small>Motion paused</small>{/if}
            {:else if j === 6 || j === 59}
              <p>{s.lead.theme} × {s.partner.theme}</p>
              <small>
                {formats[s.skin]} / {scripts[s.script]} · {wipes[shot.cut]} / {moves[shot.move]}
              </small>
              <button onclick={() => directory()}>This reel · 64 links ↓</button>
            {:else if j === 7}
              <p>{film[1]}</p>
              <button onclick={() => go(n + 1)}>{scene(s, n + 1).cue} →</button>
            {:else if j === 60}
              <p>{settings.saved.length} saved scenes in this browser</p>
              <button onclick={() => show(true)}>Open shortlist　★</button>
            {:else if j === 62}
              <div class="du-row">
                <button onclick={() => directory(true)}>640 links ↓</button><button
                  onclick={notebook}
                >
                  Settings ↓
                </button>
              </div>
            {:else if j === 63}
              <footer>
                <button onclick={() => go(r * 64)}>Replay ↺</button>
                {#if n === 639}
                  <a
                    class="du-action"
                    href={link(sites[(s.id + 137) % sites.length])}
                    data-sveltekit-reload
                  >
                    Next project ↗
                  </a>
                {:else}
                  <button class="du-action" onclick={() => go(n + 1)}>{reels[r + 1][0]} →</button>
                {/if}
              </footer>
            {:else if a === 7 || b === 7}
              <p>
                {a === 7
                  ? "Export this frame as a 1440 × 1800 print."
                  : effects[fx] + " × " + film[2]}
              </p>
              <div class="du-row">
                <button onclick={printFrame}>Save PNG ↓</button><button onclick={() => go(n + 1)}>
                  Continue →
                </button>
              </div>
            {:else if b === 0}
              <p>{direction(shot.leader.id, a)}</p>
              <small>{shot.leader.theme}</small>
              <button onclick={() => go(n + 1)}>Explore　→</button>
            {:else if b === 1}
              <p>{prompts[r][a - 1]}</p>
              <label>
                {controls[r]}　{settings.power}%<input
                  type="range"
                  aria-label="Intensity"
                  bind:value={settings.power}
                />
              </label>
            {:else if b === 2}
              {#if a === 3}
                <label>
                  Tracking　{settings.tracking}px<input
                    type="range"
                    min="-5"
                    max="15"
                    bind:value={settings.tracking}
                  />
                </label>
              {:else if a === 2 || a === 4}
                <label>
                  {s.medium === "3D" ? "Assembly spread" : "Illustration tilt"}　{
                    settings.level
                  }%<input type="range" aria-label="Form" bind:value={settings.level} />
                </label>
              {:else}
                <label>
                  {s.lead.name} ↔ {s.partner.name}<input
                    type="range"
                    aria-label="Balance"
                    bind:value={settings.balance}
                  />
                </label>
              {/if}
            {:else if b === 3}
              <label>
                Base effect<select
                  aria-label="Effect"
                  value={fx}
                  onchange={(event) => (choice = Number(event.currentTarget.value))}
                >
                  {#each effects as effect, z}<option value={z}>{effect}</option>{/each}
                </select>
              </label>
            {:else if b === 4}
              {#if a === 2 || a === 6}
                <div class="du-row">
                  {#each finishes[s.medium === "3D" ? 1 : 0] as finish, k}
                    <button
                      aria-pressed={settings.finish === k}
                      onclick={() => (settings.finish = k)}
                    >
                      {finish}
                    </button>
                  {/each}
                </div>
              {:else if a === 1 || a === 5}
                <label>
                  Scale　{settings.size}%<input
                    type="range"
                    min="42"
                    max="125"
                    bind:value={settings.size}
                  />
                </label>
              {:else}
                <label>
                  Density　{settings.density}%<input type="range" bind:value={settings.density} />
                </label>
              {/if}
            {:else}
              <label>
                Print title<input
                  aria-label="Print title"
                  maxlength="24"
                  bind:value={settings.caption}
                  placeholder={shot.cue}
                />
              </label><button onclick={printFrame}>Save PNG ↓</button>
            {/if}
            {#if notice}<small role="status">{notice}</small>{/if}
          </section>
        {/key}
      </main>
      <nav aria-label="Timeline">
        <button class="du-round" disabled={n === 0} aria-label="Previous" onclick={() => go(n - 1)}>
          ←
        </button>
        <small>{num(n)} / 640</small>
        <div class="du-track">
          {#each reels as item, z}
            <button
              title={item[0]}
              aria-label={"Reel " + pad(z + 1) + " " + item[0]}
              onclick={() => go(z * 64)}
              style:--at={Math.max(0, Math.min(1, (p + 1) / 64 - z))}
            ></button>
          {/each}
        </div>
        <button
          aria-label="Save scene"
          aria-pressed={star}
          class="du-round"
          onclick={() => flip(n)}
        >
          {star ? "★" : "☆"}
        </button>
        <a href={link(s, n, solo < 0)} data-sveltekit-reload>{solo >= 0 ? "Full" : "Solo"} ↗</a>
        <button aria-label="Next" class="du-round" disabled={n === 639} onclick={() => go(n + 1)}>
          →
        </button>
      </nav>
      {#if veil.reveal > 0}
        <aside
          aria-hidden="true"
          class="du-veil"
          style={veil.style}
          data-mask={before.cut}
          data-motion={before.move}
        >
          <span>{s.lead.name} × {s.partner.name}</span>
        </aside>
      {/if}
      <dialog aria-label="Scene index" bind:this={menu} onclose={() => (dialog = false)}>
        <header>
          <button
            aria-pressed={only}
            onclick={() => {
              only = !only;
              menu.scrollTop = 0;
            }}
          >
            ★ {settings.saved.length}
          </button>
          <select
            aria-label="Reel"
            value={peek}
            onchange={(e) => {
              peek = +e.currentTarget.value;
              only = false;
              menu.scrollTop = 0;
            }}
          >
            {#each reels as item, z}<option value={z}>{pad(z + 1)} · {item[0]}</option>{/each}
          </select>
          <button onclick={() => menu.close()}>Close ×</button>
        </header>
        <div class="du-row du-menu">
          <button onclick={reset}>Reset art</button><button onclick={() => directory(true)}>
            CSV ↓
          </button><button onclick={notebook}>JSON ↓</button>
        </div>
        {#each crowd as id}
          <div class="du-list">
            <button aria-current={n === id ? "step" : undefined} onclick={() => go(id)}>
              {num(id)}　{scene(s, id).cue} · {scene(s, id).title}
            </button><button aria-label={"Save " + num(id)} onclick={() => flip(id)}>
              {settings.saved.includes(id) ? "★" : "☆"}
            </button><a href={link(s, id)} data-sveltekit-reload>Solo ↗</a>
          </div>
        {:else}
          <p>Star a scene to see it here.</p>
        {/each}
      </dialog>
    {/if}
  </div>
</div>
