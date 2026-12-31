<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { follow } from "../flagships/timeline";
  import { direction, finishes } from "./directions";
  import Stage from "./Stage.svelte";
  import { subjects, formats, effects, pad, url, plan, sheet, heading, type Site } from "./catalog";
  import { save, foreground } from "./tools";
  import "./festival.css";
  let { site: s }: { site: Site } = $props();
  const book = $derived(plan(s)),
    key = $derived("festival-v1-" + s.slug);
  let main: HTMLDivElement,
    menu = $state<HTMLDialogElement>()!;
  let solo = $state(-1),
    p = $state(0),
    ready = $state(false),
    bad = $state(false),
    pause = $state(false),
    reduce = $state(false),
    open = $state(false),
    saved = $state<number[]>([]),
    tone = $state(0),
    speed = $state(100),
    level = $state(50),
    density = $state(50),
    caption = $state(""),
    message = $state(""),
    custom = $state(-1),
    finish = $state(0),
    angle = $state(0),
    phase = $state(0),
    size = $state(100),
    tracking = $state(0);
  function reset() {
    speed = 100;
    tone = finish = angle = phase = tracking = 0;
    size = 100;
    level = density = 50;
    caption = "";
    custom = -1;
  }
  let move = (n: number) => {
    void n;
  };
  const i = $derived(Math.round(p)),
    ch = $derived(book.chapters[i]),
    a = $derived(ch.a),
    b = $derived(ch.b),
    quiet = $derived(pause || reduce || open),
    delta = $derived(quiet ? 0 : p - i);
  const back = $derived(s.colors[tone]),
    fg = $derived(foreground(back)),
    fx = $derived(custom < 0 ? ch.fx : custom);
  const word = $derived(caption.trim() || ch.word),
    stage = $derived(i === 0 ? s.skin % 5 : (b + 2 * a + s.skin) % 5);
  const title = $derived(
    i === 0
      ? s.name
      : i === 1
        ? s.intro
        : i === 2
          ? s.theme
          : i === 63
            ? "Fin."
            : a === 0 || a === 7
              ? ch.title
              : b === 0 || a === 3
                ? ch.word
                : ch.title,
  );
  const next = $derived(subjects[(s.id + 37) % 200]);
  function fit(node: HTMLHeadingElement) {
    const parent = node.parentElement!;
    let width = 0;
    function measure() {
      if (!node.isConnected) return;
      width = parent.clientWidth;
      const style = getComputedStyle(parent),
        available = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 6;
      if (available <= 0) return;
      node.style.removeProperty("font-size");
      const px = parseFloat(getComputedStyle(node).fontSize);
      const needed = Math.max(
        ...Array.from(node.querySelectorAll<HTMLElement>(".ft-word"), (el) => el.scrollWidth),
      );
      if (needed > available) node.style.fontSize = ((px * available) / needed) * 0.97 + "px";
    }
    const observer = new ResizeObserver(() => {
      if (parent.clientWidth !== width) measure();
    });
    observer.observe(parent);
    measure();
    document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
      window.removeEventListener("resize", measure);
    };
  }
  function toggle(n: number) {
    saved = saved.includes(n) ? saved.filter((v) => v !== n) : [...saved, n];
  }
  function routine() {
    return { saved, tone, speed, level, density, caption, finish, angle, phase, size, tracking };
  }
  function store() {
    try {
      localStorage.setItem(key, JSON.stringify(routine()));
    } catch {
      /* Storage may be disabled. */
    }
  }
  $effect(() => {
    if (ready) {
      JSON.stringify(routine());
      store();
    }
  });
  onMount(() => {
    const arg = new URL(location.href).searchParams.get("solo");
    if (arg !== null) {
      if (!/^\d\d$/.test(arg) || +arg < 1 || +arg > 64) {
        bad = true;
        return;
      }
      p = solo = +arg - 1;
    }
    try {
      const state = JSON.parse(localStorage.getItem(key) || "null");
      if (state && Array.isArray(state.saved)) {
        saved = state.saved.filter((v: number) => Number.isInteger(v) && v >= 0 && v < 64);
        if ([0, 1, 2, 3, 4].includes(state.tone)) tone = state.tone;
        if (Number.isInteger(state.finish) && state.finish >= 0 && state.finish < 4)
          finish = state.finish;
        const val = (v: number, min: number, max: number, def = 0) =>
          Number.isFinite(v) && v >= min && v <= max ? v : def;
        angle = val(state.angle, -100, 100);
        phase = val(state.phase, 0, 100);
        size = val(state.size, 50, 120, 100);
        tracking = val(state.tracking, -6, 20);
        if (typeof state.caption === "string") caption = state.caption.slice(0, 22);
        if (Number.isFinite(state.level)) level = Math.max(0, Math.min(100, state.level));
        if (Number.isFinite(state.speed)) speed = Math.max(15, Math.min(180, state.speed));
        if (Number.isFinite(state.density)) density = Math.max(0, Math.min(100, state.density));
      }
    } catch {
      /* A damaged preference cannot prevent playback. */
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function media() {
      reduce = mq.matches;
    }
    media();
    mq.addEventListener("change", media);
    const rail = follow(
      main,
      book,
      solo,
      (v) => {
        if (Math.round(v) !== i) {
          custom = -1;
          message = "";
          if (document.activeElement?.closest(".ft-copy"))
            (document.activeElement as HTMLElement).blur();
        }
        p = reduce ? Math.round(v) : v;
      },
      () => quiet,
      (u) => void goto(u, { replace: true, shallow: true }),
    );
    move = rail.seek;
    ready = true;
    return () => {
      mq.removeEventListener("change", media);
      rail.destroy();
    };
  });
  function go(n: number) {
    if (menu.open) {
      menu.close();
      open = false;
    }
    if (n < 0 || n > 63) return;
    if (solo >= 0) location.assign(url(s, n, false));
    else move(n);
  }
  function browse() {
    open = true;
    menu.showModal();
    menu.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  }
  function png() {
    const live = main.querySelector("canvas");
    if (!live?.dataset.frame) {
      message = "Please wait for the artwork";
      return;
    }
    const poster = document.createElement("canvas");
    poster.width = 1440;
    poster.height = 1800;
    const c = poster.getContext("2d")!,
      face = getComputedStyle(live).getPropertyValue("--face");
    c.fillStyle = back;
    c.fillRect(0, 0, 1440, 1800);
    c.drawImage(live, 0, 100, 1440, 1440);
    c.fillStyle = fg;
    c.font = "30px 'Space Mono'";
    c.fillText(s.theme.toUpperCase(), 63, 84);
    c.textAlign = "right";
    c.fillText(s.medium + " / " + pad(i + 1), 1377, 84);
    c.textAlign = "left";
    c.font = "bold 206px " + face;
    c.fillText(caption.trim() || s.name, 55, 1668, 1320);
    c.font = "28px 'Space Mono'";
    c.fillText(ch.label + "  /  " + effects[fx], 66, 1753, 1308);
    poster.toBlob((blob) => {
      if (blob) {
        save(s.slug + "-" + pad(i + 1) + ".png", blob);
        message = "Print exported";
      }
    });
  }
  function csv() {
    save(s.slug + ".csv", heading + sheet(s, location.origin));
  }
  function archive() {
    save(
      s.slug + ".json",
      JSON.stringify(
        { site: s.name, ...routine(), links: saved.map((v) => location.origin + url(s, v)) },
        null,
        2,
      ),
    );
  }
</script>

<svelte:head>
  <title>{s.name} — {s.theme} · Festival</title>
  <meta name="description" content={s.intro} />
</svelte:head>
<div
  bind:this={main}
  class={["ft ft-film ft-s" + s.skin + " ft-d" + stage, { one: solo >= 0 || bad, still: quiet }]}
  style:--bg={back}
  style:--fg={fg}
  style:--alt={s.colors[4]}
  style:--a={s.colors[1]}
  style:--d={delta}
  style:--n={i}
  data-film={s.slug}
  data-at={i + 1}
  data-ready={ready}
>
  <div class="ft-pin">
    {#if bad}
      <a href={url(s)} data-sveltekit-reload>Scene unavailable · Return to {s.name} ↗</a>
    {:else}
      <div class="ft-wall"></div>
      <header>
        <a
          class="ft-logo"
          href={"/festival/?medium=" + s.medium}
          data-sveltekit-reload
          aria-label="All festival sites"
        >
          <span>✳</span> {s.name}
        </a>
        <small class="ft-wide">{s.theme}　 /　{s.medium}</small><button
          class="ft-circle"
          aria-label={pause ? "Resume" : "Pause"}
          disabled={reduce}
          onclick={() => (pause = !pause)}
        >
          {quiet ? "▶" : "Ⅱ"}
        </button>
        <button onclick={browse}>Scenes　☰</button>
      </header>
      <div class="ft-picture">
        <Stage
          site={s}
          {p}
          {fx}
          {word}
          {quiet}
          {back}
          {finish}
          angle={angle / 100}
          phase={phase / 10}
          size={size / 100}
          {tracking}
          level={level / 100}
          speed={speed / 100}
          density={density / 100}
        />
      </div>
      {#if i > 0 && a !== 7 && [1, 3, 5, 7].includes(b)}
        <div aria-hidden="true" class="ft-marquee">
          {#each Array(6) as _}<span>{word} ✳</span>{/each}
        </div>
      {/if}
      <main>
        {#key i}
          <section
            class={["ft-copy sf-scroll ft-act" + a + " ft-beat" + b, { cover: i === 0 }]}
            style:--letters={Math.max(4, Math.max(...title.split(" ").map((t) => t.length)))}
            style:opacity={Math.max(0, 1 - Math.abs(delta) * 2.22)}
          >
            <small>
              <i></i>{#if i === 0}
                {s.category}　 /　{s.theme}
              {:else}
                {pad(a + 1)}　{ch.word}　 /　{ch.title}
              {/if}
            </small>
            <h1 {@attach fit} aria-label={title} class={{ sentence: i === 1 }}>
              {#each title.split(" ") as part}
                <span class="ft-word">
                  {#each [...part] as l, j}<span style:--j={j}>{l}</span>{/each}
                </span>{" "}
              {/each}
            </h1>
            {#if i === 0}
              <p>{s.intro}</p>
              <button class="ft-fill" onclick={() => go(1)}>Enter {s.name}　↓</button>
            {:else if i === 1}
              <button onclick={() => go(8)}>Start with {s.marks[0]}　↘</button>
            {:else if i === 2}
              <p>
                {s.medium === "3D"
                  ? "Orbit the model, separate its parts and choose a finish for your print."
                  : "Compose a moving illustration, change the inks and take a poster home."}
              </p>
              <button onclick={() => go(3)}>Plan a route　→</button>
            {:else if i === 3 || i === 58}
              <div class="ft-picks">
                {#each s.marks as name, z}
                  <button onclick={() => go(8 + z * 8)}>{pad(z + 1)}　{name}</button>
                {/each}
              </div>
            {:else if
              a > 0 &&
              a < 7 &&
              ((b === 2 && a === 5) || (b === 5 && a === 6) || (b === 4 && a === 2))
            }
              <p>
                {s.medium === "3D" ? "Choose a surface to inspect." : "Choose a printing process."}
              </p>
              <div class="ft-picks">
                {#each finishes[s.medium === "3D" ? 1 : 0] as f, j}
                  <button aria-pressed={finish === j} onclick={() => (finish = j)}>{f}</button>
                {/each}
              </div>
            {:else if (a === 1 && b === 4) || (a === 5 && b === 4) || (a === 6 && b === 2)}
              <label>
                Scale　{size}%<input
                  type="range"
                  aria-label="Scale"
                  min="50"
                  max="120"
                  bind:value={size}
                />
              </label>
            {:else if (a === 4 && b === 2) || (a === 1 && b === 2) || (a === 6 && b === 1)}
              <label>
                {s.medium === "3D" ? "Camera orbit" : "Rotation"}　{angle}<input
                  type="range"
                  aria-label="Angle"
                  min="-100"
                  max="100"
                  bind:value={angle}
                />
              </label>
            {:else if (a === 3 && b === 2) || (a === 3 && b === 4)}
              <label>
                Tracking　{tracking}px<input
                  type="range"
                  aria-label="Tracking"
                  min="-6"
                  max="20"
                  bind:value={tracking}
                />
              </label>
            {:else if b === 1 && (a === 2 || a === 5 || a === 3)}
              <label>
                Time offset　{phase / 10}s<input
                  type="range"
                  aria-label="Time offset"
                  bind:value={phase}
                />
              </label>
            {:else if i === 4 || (a > 0 && a < 7 && b === 5)}
              <p>Choose a backdrop for {s.name}.</p>
              <div class="ft-swatches">
                {#each s.colors as col, j}
                  <button
                    aria-label={"Use " + col}
                    aria-pressed={tone === j}
                    style:background={col}
                    onclick={() => (tone = j)}
                  ></button>
                {/each}
              </div>
            {:else if i === 5 || (a > 0 && a < 7 && b === 1)}
              <label>
                Playback　{speed}%<input
                  type="range"
                  aria-label="Playback"
                  min="15"
                  max="180"
                  bind:value={speed}
                  disabled={quiet}
                />
              </label>
              {#if quiet}<small>Playback is paused</small>{/if}
            {:else if i === 6 || i === 59}
              <p>{s.name}　/　{s.medium}　/　{formats[s.skin]}</p>
              <p>{s.intro}</p>
              <button onclick={csv}>Scene directory ↓</button>
            {:else if i === 7 || i === 57}
              <p>
                {i === 7
                  ? "Six movements, from " +
                    s.marks[0].toLowerCase() +
                    " to " +
                    s.marks[5].toLowerCase() +
                    "."
                  : s.intro}
              </p>
              <button class="ft-fill" onclick={() => go(8)}>{s.marks[0]}　↗</button>
            {:else if i === 60}
              {#if saved.length}
                <div class="ft-picks">
                  {#each saved as n}
                    <button onclick={() => go(n)}>{pad(n + 1)}　{book.chapters[n].title}</button>
                  {/each}
                </div>
                <button onclick={archive}>Saved scenes ↓</button>
              {:else}
                <p>Use the star below to save a scene here.</p>
                <button onclick={browse}>Explore all scenes</button>
              {/if}
            {:else if i === 62}
              <button onclick={csv}>64 scene links ↓</button><button onclick={archive}>
                Your settings ↓
              </button><button onclick={reset}>Reset artwork ↺</button>
            {:else if i === 63}
              <p>Next up　/　{next.theme}</p>
              <footer>
                <button onclick={() => go(0)}>Replay ↺</button><a
                  href={url(next)}
                  data-sveltekit-reload
                >
                  {next.name} ↗
                </a>
              </footer>
            {:else if i === 56 || i === 61 || b === 7}
              <p>
                {a === 7
                  ? "A 1440 × 1800 poster with your title and colour."
                  : ch.word + "　/　" + effects[fx]}
              </p>
              <div class="ft-actions">
                <button onclick={png}>Save print ↓</button><button
                  class="ft-fill"
                  onclick={() => go(i + 1)}
                >
                  {a === 7 ? "Continue" : book.acts[a + 1]}　→
                </button>
              </div>
            {:else if b === 0}
              <p>{direction(s.id, a)}</p>
              <div class="ft-actions">
                <button onclick={() => go(i - 8)}>← {book.acts[a - 1]}</button><button
                  onclick={() => go(i + 8)}
                >
                  {book.acts[a + 1]} →
                </button>
              </div>
            {:else if b === 2}
              <label>
                {s.medium === "3D" ? "Assembly spread" : "Illustration tilt"}　{level}%<input
                  type="range"
                  aria-label="Form"
                  bind:value={level}
                />
              </label>
            {:else if b === 3}
              <label>
                Effect<select
                  aria-label="Effect"
                  value={fx}
                  onchange={(e) => (custom = Number(e.currentTarget.value))}
                >
                  {#each effects as name, j}<option value={j}>{name}</option>{/each}
                </select>
              </label>
            {:else if b === 4}
              <label>
                Pattern density　{density}%<input
                  aria-label="Pattern density"
                  type="range"
                  bind:value={density}
                />
              </label>
            {:else}
              <label>
                Poster title<input
                  aria-label="Poster title"
                  placeholder={ch.word}
                  maxlength="22"
                  bind:value={caption}
                />
              </label><button onclick={png}>Export print ↓</button>
            {/if}
            {#if message}<small role="status">{message}</small>{/if}
          </section>
        {/key}
      </main>
      <nav aria-label="Journey">
        <button
          aria-label="Previous scene"
          class="ft-circle"
          disabled={i === 0}
          onclick={() => go(i - 1)}
        >
          ←
        </button>
        <small>{pad(i + 1)} / 64</small>
        <div class="ft-rail">
          {#each book.acts as act, j}
            <button
              title={act}
              aria-label={"Act " + (j + 1) + " " + act}
              onclick={() => go(j * 8)}
              style:--percent={Math.min(1, Math.max(0, (p + 1) / 8 - j))}
            ></button>
          {/each}
        </div>
        <button
          class="ft-circle"
          aria-pressed={saved.includes(i)}
          aria-label="Save scene"
          onclick={() => toggle(i)}
        >
          {saved.includes(i) ? "★" : "☆"}
        </button>
        <a data-sveltekit-reload href={url(s, i, solo < 0)}>{solo < 0 ? "Solo" : "Full"} ↗</a>
        <button
          class="ft-circle"
          aria-label="Next scene"
          disabled={i === 63}
          onclick={() => go(i + 1)}
        >
          →
        </button>
      </nav>
      {#if Math.abs(delta) > 0.21}
        <div
          class={"ft-veil ft-v" + ((a + (delta < 0 && b === 0 ? -1 : 0) + s.skin) % 8)}
          aria-hidden="true"
          style:--v={Math.min(1, (Math.abs(delta) - 0.21) * 3.85)}
        >
          {#each Array(14) as _, z}<div style:--z={z}></div>{/each}
        </div>
      {/if}
      <dialog aria-label="Scene directory" bind:this={menu} onclose={() => (open = false)}>
        <header>
          <strong>{s.name} / 64</strong><button onclick={reset}>Reset</button><button onclick={csv}>
            CSV ↓
          </button><button onclick={() => menu.close()}>Close ×</button>
        </header>
        {#each book.acts as act, j}
          <h2>{pad(j + 1)}　{act}</h2>
          {#each book.chapters.slice(j * 8, j * 8 + 8) as row}
            <div class="ft-list">
              <button
                aria-current={row.index === i ? "step" : undefined}
                onclick={() => go(row.index)}
              >
                {pad(row.index + 1)}　{row.title}
              </button><button aria-label={"Star " + row.title} onclick={() => toggle(row.index)}>
                {saved.includes(row.index) ? "★" : "☆"}
              </button><a data-sveltekit-reload href={url(s, row.index)}>Solo ↗</a>
            </div>
          {/each}
        {/each}
      </dialog>
    {/if}
  </div>
</div>
