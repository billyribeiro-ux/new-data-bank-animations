<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { groups, sites } from "./editorial/index.ts";
  import {
    clamp,
    pad,
    url,
    count,
    position,
    plan,
    tracks,
    tempos,
    typography,
    forms,
    directions,
    rhythms,
    sample,
    veil,
    typeTransform,
    lag,
    timing,
    directory,
    type Film,
  } from "./score";
  import type { transport } from "./transport";
  import Brand from "./Brand.svelte";
  import "lenis/dist/lenis.css";
  import "./style.css";
  let { s }: { s: Film } = $props();
  let root: HTMLDivElement,
    canvas: HTMLCanvasElement,
    layer: HTMLDivElement,
    wipe: HTMLDivElement,
    copy: HTMLElement,
    menu: HTMLDialogElement,
    video = $state<HTMLVideoElement>();
  let player: ReturnType<typeof transport> | undefined;
  let index = $state(0),
    solo = $state(false),
    valid = $state(true),
    paused = $state(false),
    reduce = $state(false),
    clean = $state(false),
    ready = $state(false),
    kind = $state(""),
    camera = $state(""),
    shader = $state(""),
    editing = $state(false),
    rate = $state(100),
    gain = $state(100),
    change = $state(-1),
    override = $state(-1),
    issue = $state("");
  const sec = $derived(s.sections[index]),
    h = $derived(plan(s, index)),
    skin = $derived((s.variant + 3 * s.group) % 10),
    style = $derived((s.variant + s.group + Math.floor(index / 4)) % 5);
  function togglePause() {
    paused = !paused;
    player?.lock(paused);
  }
  // A seek can outlive the drawing pass that requested it, especially when
  // reduced motion only paints one frame. Always drain the newest request.
  let progress = 0;
  function seek() {
    if (!video || video.readyState < 1 || video.seeking || !Number.isFinite(video.duration)) return;
    const time = progress * Math.max(0, video.duration - 0.04);
    if (Math.abs(video.currentTime - time) > 0.019) video.currentTime = time;
  }
  function go(n: number) {
    if (menu.open) {
      menu.close();
      player?.lock(paused);
    }
    if (solo) location.assign(url(s, n));
    else player?.go(n, paused);
  }
  function open(direct = false) {
    editing = direct;
    player?.lock(true);
    menu.showModal();
    menu.scrollTop = 0;
  }
  function save(name: string, blob: Blob) {
    const a = document.createElement("a");
    a.download = s.slug + "-" + name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 8000);
  }
  function csv() {
    save("sections.csv", new Blob([directory(s, location.origin)], { type: "text/csv" }));
  }
  function settings() {
    save(
      "settings.json",
      new Blob(
        [
          JSON.stringify(
            {
              project: s.name,
              chapter: index + 1,
              rate,
              gain,
              camera,
              shader,
              track: tracks[change < 0 ? h.track : change],
              tempo: tempos[h.tempo],
              transition: [forms[override < 0 ? h.form : override], directions[h.move]],
              typography: [typography[h.type], rhythms[h.rhythm]],
              solo: location.origin + url(s, index, true),
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
  }
  function still() {
    canvas.toBlob((blob) => {
      if (blob) save(pad(index + 1) + ".png", blob);
    });
  }
  function fit(node: HTMLHeadingElement) {
    const parent = node.parentElement!;
    const resize = () => {
      if (!node.isConnected) return;
      node.style.removeProperty("font-size");
      const w = Math.max(
        ...Array.from(node.querySelectorAll<HTMLElement>(".ln-word"), (el) => el.scrollWidth),
      );
      const ratio = Math.min(
        1,
        (node.clientWidth * 0.93) / Math.max(w, 1),
        (innerHeight * (innerWidth < 740 ? 0.195 : 0.4)) / Math.max(node.offsetHeight, 1),
      );
      if (ratio < 1)
        node.style.fontSize = parseFloat(getComputedStyle(node).fontSize) * ratio + "px";
      // Variable font width and optical sizing can shift after the first measurement.
      if (node.scrollWidth > node.clientWidth + 1)
        node.style.fontSize =
          (parseFloat(getComputedStyle(node).fontSize) * node.clientWidth * 0.96) /
            node.scrollWidth +
          "px";
    };
    resize();
    document.fonts.ready.then(resize);
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    return () => ro.disconnect();
  }
  onMount(() => {
    const start = position(new URL(location.href).searchParams);
    solo = start.solo;
    valid = start.valid;
    index = start.index;
    let disposed = false,
      art: ReturnType<typeof import("./art/index").mountArt> | undefined;
    let t = 0,
      last = 0,
      previous = "",
      x = 0,
      y = 0,
      tx = 0,
      ty = 0;
    function move(e: PointerEvent) {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }
    function stamp(n: number) {
      if (!valid || solo) return;
      const addr = url(s, n);
      if (location.pathname + location.search !== addr)
        void goto(addr, { replace: true, shallow: true });
    }
    function render(pos: number, velocity: number, now: number, reduced: boolean, jump?: number) {
      if (!art || disposed) return;
      reduce = reduced;
      if (reduce && paused) {
        paused = false;
        player?.lock(menu.open);
      }
      const quiet = reduced;
      const p = quiet ? Math.round(pos) : pos;
      const prev = Math.floor(p),
        shot = plan(s, prev),
        step = p - prev,
        next = Math.round(p),
        diff = p - next;
      const scale = Math.min(
        devicePixelRatio,
        1.55,
        Math.sqrt(1572864 / Math.max(1, innerWidth * innerHeight)),
      );
      const width = Math.round(innerWidth * scale),
        height = Math.round(innerHeight * scale);
      const key = [p, width, height, quiet, gain, change, override].join("/");
      if (quiet && key === previous) return;
      previous = key;
      const delta = Math.min(0.06, Math.max(0, now - last));
      last = now;
      if (!quiet && !paused) {
        t += (delta * rate) / 100;
        x += (tx - x) * 0.09;
        y += (ty - y) * 0.09;
      }
      const flow = prev + timing(shot.tempo, step);
      const v = quiet ? 0 : (velocity * gain) / 100;
      const path = sample(change < 0 ? shot.track : change, flow, v);
      layer.style.transform =
        "translate(" +
        path.dx +
        "%," +
        path.dy +
        "%) scale(" +
        path.z +
        ") rotate(" +
        path.deg +
        "deg)";
      layer.style.filter = path.blur > 0.05 ? "blur(" + path.blur + "px)" : "";
      const amount = clamp((Math.abs(diff) - 0.1) / 0.385);
      // Cover the edit between distant chapters with a single continuous wipe.
      layer.style.opacity =
        jump === undefined ? "" : String(clamp((0.465 - Math.abs(diff)) / 0.22));
      if (amount > 0.002) {
        const mask = jump === undefined ? shot : plan(s, jump);
        const { clip, transform } = veil(override < 0 ? mask.form : override, mask.move, amount);
        wipe.style.clipPath = clip;
        wipe.style.transform = transform;
        wipe.style.opacity = String(0.38 * amount);
      } else wipe.style.opacity = "0";
      if (next !== index) index = next;
      copy.style.opacity = String(clamp(1 - (Math.abs(diff) - 0.12) * 2.82));
      const letters = copy.querySelectorAll<HTMLElement>(".ln-char");
      const score = plan(s, next);
      if (diff !== 0 || copy.dataset.moving === "1") {
        letters.forEach((el, i) => {
          const u =
            Math.sign(diff) *
            clamp(
              (Math.abs(diff) * 1.98) **
                (1 + lag(score.rhythm, i, letters.length, Number(el.dataset.word)) * 0.93),
            );
          el.style.transform = typeTransform(score.type, u);
        });
        copy.dataset.moving = diff === 0 ? "0" : "1";
      }
      art.draw({
        p: flow,
        t,
        x: quiet ? 0 : x,
        y: quiet ? 0 : y,
        velocity: v,
        width,
        height,
        quiet,
      });
      progress = clamp(flow / (count - 1));
      seek();
      canvas.dataset.p = String(p);
      canvas.dataset.time = String(t);
      ready = true;
    }
    if (valid)
      Promise.all([import("./art/index"), import("./transport")])
        .then(([m, a]) => {
          if (disposed) return;
          art = m.mountArt(canvas, s);
          kind = art.kind;
          camera = m.cameraName(s);
          shader = m.shaderName(s);
          player = a.transport(root, start.index, solo, s.id, render, stamp);
          window.addEventListener("pointermove", move);
        })
        .catch((e) => {
          console.error(e);
          issue = "Live artwork unavailable";
        });
    return () => {
      disposed = true;
      window.removeEventListener("pointermove", move);
      player?.destroy();
      art?.dispose();
    };
  });
</script>

<svelte:head>
  <title>{s.name} — Lens</title>
  <meta name="description" content={s.intro} />
</svelte:head>
<div
  class={["lens", "ln-film", "ln-skin" + skin, "ln-layout" + style, { solo, clean, reduce }]}
  bind:this={root}
  style:--ink={s.colors[1]}
  style:--matte={s.colors[0]}
  style:--spot={s.colors[2]}
  style:--other={s.colors[3]}
  data-slug={s.slug}
  data-ready={ready}
  data-kind={kind}
  data-index={index + 1}
>
  <div class="ln-stick">
    <div class="ln-layer" bind:this={layer}>
      <canvas bind:this={canvas} aria-label={s.name + " · " + groups[s.group]}></canvas>
      {#if s.group === 2}
        <video
          muted
          playsinline
          preload="auto"
          aria-hidden="true"
          bind:this={video}
          onloadedmetadata={seek}
          onloadeddata={seek}
          onseeked={seek}
          src={"/lens/reels/" + s.variant + ".mp4"}
        ></video>
      {/if}
    </div>
    <div class="ln-scrim"></div>
    <div class="ln-wipe" bind:this={wipe}></div>
    <header>
      <Brand href={"/lens/?group=" + (s.group + 1)} /><span class="ln-tag ln-desktop">
        {s.name}
      </span>
      <button
        class="ln-round"
        aria-label={paused ? "Resume" : "Pause"}
        disabled={reduce || !ready}
        onclick={togglePause}
      >
        {paused || reduce ? "▶" : "Ⅱ"}
      </button>
      <button class="ln-text" onclick={() => open()}>
        Chapters <span class="ln-menu-icon" aria-hidden="true"></span>
      </button>
    </header>
    <main bind:this={copy} class={{ cover: index === 0 }}>
      {#key index}
        <div class="ln-mark">
          <i></i>{index === 0 ? groups[s.group] : s.name + "　/　" + pad(index + 1)}
        </div>
        <h1 aria-label={sec.title} {@attach fit}>
          {#each sec.title.split(" ") as word, j}
            <span class="ln-word" aria-hidden="true">
              {#each [...word] as c}<span class="ln-char" data-word={j}>{c}</span>{/each}
            </span>{" "}
          {/each}
        </h1>
        <p>{sec.body}</p>
        {#if !valid}
          <a class="ln-start" href={url(s)} data-sveltekit-reload>Invalid chapter · Open story ↗</a>
        {:else if solo}
          <a class="ln-start" href={url(s, index)} data-sveltekit-reload>Full story ↗</a>
        {:else if index === 0}
          <button class="ln-start" onclick={() => go(1)}>Enter story <span>↓</span></button>
        {:else if index === 23}
          <footer>
            <button class="ln-start" onclick={() => go(0)}>Replay ↺</button><a
              href={url(sites[(s.id + 1) % sites.length])}
              data-sveltekit-reload
            >
              Next story ↗
            </a>
          </footer>
        {:else}
          <button class="ln-forward" onclick={() => go(index + 1)}>
            {s.sections[index + 1].title}　↘
          </button>
        {/if}
      {/key}
      {#if issue}<p>{issue}</p>{/if}
    </main>
    <div class="ln-grade">
      <button
        class="ln-round"
        aria-label={clean ? "Show text" : "Hide text"}
        onclick={() => (clean = !clean)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="22" aria-hidden="true">
          <path d="M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
    </div>
    <nav aria-label="Playback">
      <button
        class="ln-round"
        aria-label="Previous"
        disabled={index === 0}
        onclick={() => go(index - 1)}
      >
        ←
      </button><button
        class="ln-round"
        aria-label="Next"
        disabled={index === 23}
        onclick={() => go(index + 1)}
      >
        →
      </button>
      <span>{pad(index + 1)} <b>/ 24</b></span>
      <div class="ln-timeline">
        {#each s.sections as item, n}
          <button
            title={item.title}
            aria-label={"Chapter " + (n + 1)}
            class={{ seen: n <= index }}
            aria-current={n === index ? "step" : undefined}
            onclick={() => go(n)}
          ></button>
        {/each}
      </div>
      <a href={url(s, index, !solo)} data-sveltekit-reload>{solo ? "Full" : "Solo"} ↗</a>
      <button onclick={() => open(true)} aria-label="Director controls" class="ln-round">
        <svg
          viewBox="0 0 24 24"
          width="21"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
          aria-hidden="true"
        >
          <path d="M2 7H7M11 7H22M2 17H14M18 17H22" />
          <circle cx="9" cy="7" r="2.5" />
          <circle cx="16" cy="17" r="2.5" />
        </svg>
      </button>
    </nav>
    <dialog
      aria-label="Story menu"
      bind:this={menu}
      onclose={() => player?.lock(paused || menu.open)}
      data-lenis-prevent
    >
      <div class="ln-tabs">
        <button aria-pressed={!editing} onclick={() => (editing = false)}>Chapters</button><button
          aria-pressed={editing}
          onclick={() => (editing = true)}
        >
          Director
        </button><button aria-label="Close" onclick={() => menu.close()}>✕</button>
      </div>
      {#if editing}
        <section class="ln-direct">
          <strong>{s.name}</strong><small>{camera} · {shader}</small>
          <label>
            Camera track<select bind:value={change}>
              <option value={-1}>Score · {tracks[h.track]}</option>
              {#each tracks as k, i}<option value={i}>{k}</option>{/each}
            </select>
          </label>
          <label>
            Transition<select bind:value={override}>
              <option value={-1}>Score · {forms[h.form]}</option>
              {#each forms as k, i}<option value={i}>{k}</option>{/each}
            </select>
          </label>
          <label>
            Time scale　{rate}%<input type="range" min="10" max="180" bind:value={rate} />
          </label>
          <label>
            Velocity response　{gain}%<input type="range" min="0" max="150" bind:value={gain} />
          </label>
          <small>
            {tempos[h.tempo]} · {directions[h.move]} · {typography[h.type]} · {rhythms[h.rhythm]}
          </small>
          <div>
            <button onclick={still}>Artwork PNG ↓</button><button onclick={settings}>
              Settings ↓
            </button><button onclick={csv}>Links CSV ↓</button>
          </div>
          <button class="ln-start" onclick={() => menu.close()}>Back to film ↗</button>
        </section>
      {:else}
        {#each s.sections as item, n}
          <div class="ln-entry">
            <button aria-current={index === n ? "step" : undefined} onclick={() => go(n)}>
              <span>{pad(n + 1)}</span>{item.title}
            </button><a href={url(s, n, true)} data-sveltekit-reload>Solo ↗</a>
          </div>
        {/each}
      {/if}
    </dialog>
  </div>
</div>
