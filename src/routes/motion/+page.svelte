<script lang="ts">
  import { onMount, tick } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { studies, groups, stock, inks, serial, match } from "#lib/motion/catalog";
  import { limitText, firstEdition } from "#lib/motion/editions";
  import {
    studioStart,
    mixStride,
    sameDesign,
    decode,
    studios,
    encode,
    directions,
  } from "#lib/motion/studio";
  import "#lib/base.css";
  import "@fontsource-variable/roboto-flex";
  import "./gallery.css";
  let canvas: HTMLCanvasElement,
    still: HTMLCanvasElement,
    panel: HTMLDialogElement,
    stage: HTMLDivElement;
  let index = $state(0),
    fraction = $state(0.28),
    rate = $state(1);
  let playing = $state(false),
    loaded = $state(false),
    ready = $state(false),
    failed = $state(false),
    reduced = $state(false);
  let saved = $state<number[]>([]),
    onlySaved = $state(false);
  let group = $state(-1),
    search = $state(""),
    settings = $state(false);
  let palette = $state(-1),
    phrases = $state<Record<number, string>>({});
  let notice = $state("");
  const item = $derived(studies[index]);
  const editable = $derived(limitText(item.group));
  const max = studies.length;
  // A stride coprime to the library size visits each study exactly once.
  const mixed = studies.map((_, i) => studies[(studioStart + i * mixStride) % max]);
  let offset = $state(0);
  const pageSize = 24;
  const filtered = $derived(
    (group === -1 && !onlySaved && !search ? mixed : studies).filter(
      (s) =>
        (!onlySaved || saved.includes(s.id)) &&
        (group === -1 || group === s.group || (group === -2 && sameDesign(index, s.id))) &&
        match(s, search),
    ),
  );
  function thumbnail(id: number) {
    return (el: HTMLCanvasElement) => {
      let stopped = false;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          void (async () => {
            const api = await import("#lib/motion/render");
            await api.prepare(id);
            if (!stopped) {
              api.draw(el, studies[id], 0.41);
              el.dataset.rendered = "yes";
            }
          })();
        },
        { root: panel, rootMargin: "300px" },
      );
      observer.observe(el);
      return () => {
        stopped = true;
        observer.disconnect();
      };
    };
  }
  const params = $derived(decode(index));
  function changeVariant(form: number, action: number, route: number) {
    const id = encode(params.family, form, action, route);
    if (phrases[index] && !phrases[id]) phrases[id] = phrases[index];
    void loadStudy(id, fraction);
  }
  function goPage(n: number) {
    offset = n;
    panel.scrollTop = 0;
  }
  let engine: typeof import("#lib/motion/render") | undefined;
  let direction = 1,
    target = 0,
    prev = 0,
    raf = 0,
    serialNo = 0,
    lastSet = -1,
    alive = false;
  let animation: Animation | undefined;
  let timer: number | undefined;
  let wasPlaying = false;
  let lastPaint = -1;
  function notify(message: string) {
    notice = message;
    clearTimeout(timer);
    timer = window.setTimeout(() => (notice = ""), 2000);
  }
  function paint() {
    if (!ready || !engine || !canvas) return;
    engine.draw(canvas, item, fraction, phrases[index], palette);
    canvas.dataset.frame = String(index);
    lastPaint = index;
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.max(1, Math.round(stage.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(stage.clientHeight * dpr));
    paint();
  }
  const limit = (x: number) => Math.min(max - 0.00001, Math.max(0, x));
  const stride = () => Math.max(1, (document.documentElement.scrollHeight - innerHeight) / max);
  function align() {
    lastSet = Math.round(limit(index + fraction) * stride());
    window.scrollTo({ top: lastSet, behavior: "instant" });
  }
  function wake() {
    if (!raf && alive) {
      prev = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(60, Math.max(0, now - prev));
    prev = now;
    if (panel.open || document.hidden || !alive) return;
    if (playing && ready) {
      fraction += direction * dt * 0.000185 * rate;
      if (fraction >= 0.999 || fraction <= 0.001) {
        direction *= -1;
        fraction = Math.max(0.001, Math.min(0.999, fraction));
      }
      target = index + fraction;
      align();
      paint();
    } else if (!playing && ready) {
      const old = index + fraction;
      const gap = target - old;
      const value = limit(
        Math.abs(gap) < 0.00014 || reduced ? target : old + gap * (1 - Math.exp(-dt / 145)),
      );
      const id = Math.floor(value);
      if (id !== index) {
        void loadStudy(id, value - id, true);
        return;
      }
      fraction = value - id;
      paint();
    }
    if (ready && (playing || Math.abs(target - index - fraction) > 0.000001))
      raf = requestAnimationFrame(frame);
  }
  function scroll() {
    if (!alive || panel.open || Math.abs(window.scrollY - lastSet) <= 1) return;
    playing = false;
    target = limit(window.scrollY / stride());
    lastSet = window.scrollY;
    wake();
  }
  async function loadStudy(id: number, progress = 0.28, scrolled = false) {
    const seq = ++serialNo;
    const fresh = (id + max) % max;
    const changing = lastPaint >= 0 && lastPaint !== fresh;
    if (changing) {
      animation?.cancel();
      still.width = canvas.width;
      still.height = canvas.height;
      still.getContext("2d")?.drawImage(canvas, 0, 0);
      still.hidden = false;
    }
    ready = false;
    failed = false;
    index = fresh;
    fraction = progress;
    direction = 1;
    if (!scrolled) {
      target = index + fraction;
      align();
    }
    try {
      await engine?.prepare(index);
      if (seq !== serialNo || !alive) return;
      await tick();
      if (seq !== serialNo || !alive) return;
      ready = true;
      resize();
      loaded = true;
      if (location.hash.split("?")[0] !== "#" + item.key)
        await goto("#" + item.key, { shallow: true, replace: true, state: page.state });
      if (seq !== serialNo || !alive) return;
      if (changing && !reduced) {
        animation = still.animate(
          [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }],
          { duration: 850, easing: "cubic-bezier(.74,0,.18,1)" },
        );
        animation.onfinish = () => (still.hidden = true);
      } else still.hidden = true;
      wake();
    } catch (e) {
      if (seq === serialNo) {
        failed = true;
        playing = false;
        still.hidden = true;
        console.error(e);
      }
    }
  }
  function toggle() {
    playing = !playing;
    target = index + fraction;
    align();
    wake();
  }
  function seek(value: number) {
    playing = false;
    fraction = Math.min(0.99999, value);
    target = index + fraction;
    align();
    paint();
  }
  function mark() {
    saved = saved.includes(index) ? saved.filter((n) => n !== index) : [...saved, index];
    try {
      localStorage.setItem("sakae-motion-saved", JSON.stringify(saved));
    } catch {
      notify("Saved for this visit");
    }
  }
  function open(edit: boolean) {
    wasPlaying = playing;
    playing = false;
    search = "";
    offset = 0;
    settings = edit;
    group = -1;
    onlySaved = false;
    panel.showModal();
    panel.scrollTop = 0;
  }
  function close() {
    playing = wasPlaying;
    align();
    wake();
  }
  function select(id: number) {
    panel.close();
    void loadStudy(id);
  }
  function shareLink() {
    const link = new URL(location.href);
    const params = new URLSearchParams();
    if (phrases[index]) params.set("text", phrases[index]);
    if (palette !== -1) params.set("palette", String(palette));
    params.set("frame", fraction.toFixed(4));
    params.set("rate", String(rate));
    link.hash = item.key + "?" + params.toString();
    return link.href;
  }
  function save() {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "sakae-" + item.key + ".png";
    a.click();
  }
  function key(e: KeyboardEvent) {
    if (
      panel.open ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement
    )
      return;
    if (e.key === "ArrowRight" || e.key === "PageDown") void loadStudy(index + 1);
    else if (e.key === "ArrowLeft" || e.key === "PageUp") void loadStudy(index - 1);
    else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) toggle();
    else if (e.key.toLowerCase() === "m") void loadStudy(index + mixStride);
    else if (e.key.toLowerCase() === "i") open(false);
    else return;
    e.preventDefault();
  }
  onMount(() => {
    alive = true;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      reduced = media.matches;
      if (reduced) playing = false;
    }
    preference();
    try {
      const stored = JSON.parse(localStorage.getItem("sakae-motion-saved") || "[]");
      if (Array.isArray(stored)) saved = stored.filter((n) => Number.isInteger(n) && studies[n]);
    } catch {
      /* Local storage is optional. */
    }
    const observer = new ResizeObserver(() => {
      if (loaded) {
        resize();
        align();
      }
    });
    observer.observe(stage);
    const visibility = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", preference);
    const [name, encoded] = location.hash.slice(1).split("?");
    const initial = studies.findIndex((s) => s.key === name);
    const options = new URLSearchParams(encoded);
    const start = Number(options.get("frame"));
    if (initial >= 0) {
      const tint = Number(options.get("palette"));
      if (options.has("palette") && Number.isInteger(tint) && stock[tint]) palette = tint;
      if (limitText(studies[initial].group))
        phrases[initial] = (options.get("text") || "").slice(0, limitText(studies[initial].group));
      const speed = Number(options.get("rate"));
      if ([0.5, 1, 1.5, 2].includes(speed)) rate = speed;
    }
    async function init() {
      engine = await import("#lib/motion/render");
      await Promise.all(
        [
          '400 100px "Archivo Black"',
          '700 100px "Barlow Condensed"',
          '400 100px "Instrument Serif"',
          '400 100px "Roboto Flex Variable"',
          '400 100px "Space Mono"',
        ].map((s) => document.fonts.load(s)),
      );
      if (!alive) return;
      const shared =
        initial >= 0 && options.has("frame") && Number.isFinite(start) && start >= 0 && start <= 1;
      playing = !reduced && !shared;
      await loadStudy(
        Math.max(initial, 0),
        shared ? Math.min(0.99999, start) : reduced ? 0.53 : 0.28,
      );
      if (alive) window.addEventListener("scroll", scroll, { passive: true });
    }
    void init().catch((e) => {
      failed = true;
      console.error(e);
    });
    return () => {
      alive = false;
      serialNo++;
      cancelAnimationFrame(raf);
      animation?.cancel();
      clearTimeout(timer);
      observer.disconnect();
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("scroll", scroll);
    };
  });
</script>

<svelte:head>
  <title>{item.title} · Sakae Motion Library</title>
  <meta
    name="description"
    content={
      "Scroll through " +
      max +
      " reversible motion studies. Edit text, compare techniques and save a frame."
    }
  />
</svelte:head>
<svelte:window onkeydown={key} />
<div class="filmtrack" aria-hidden="true" style:height={max * 165 + 100 + "dvh"}></div>
<div class="library">
  <div class="mast">
    <button
      class="identity"
      onclick={() => void loadStudy(0)}
      aria-label="Sakae Motion Library home"
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {#each Array(12) as _, i (i)}
          <path
            d="M20 1L20 14"
            stroke="currentColor"
            stroke-width="5"
            transform={"rotate(" + i * 30 + " 20 20)"}
          />
        {/each}
      </svg>
      Sakae<span>Motion Library</span>
    </button>
    <a href="/">Websites ↗</a>
    <button class="catalogue" onclick={() => open(false)}><i></i>Index <small>{max}</small></button>
  </div>
  <div class="poster" bind:this={stage} style:background={inks(item, palette)[0]}>
    <canvas
      bind:this={canvas}
      aria-label={item.title + " · " + (phrases[index] || item.copy)}
    ></canvas>
    <canvas hidden aria-hidden="true" bind:this={still}></canvas>
    {#if failed}
      <button class="pending" onclick={() => location.reload()}>Reload study</button>
    {:else if !loaded}
      <div class="pending">Preparing type…</div>
    {/if}
  </div>
  <div class="console">
    <div class="details">
      <div class="byline">
        <span>{serial(index)} / {max}</span> <span>{item.category}</span>
        <span>{item.library}</span>
      </div>
      <h1>{item.title}</h1>
    </div>
    <div class="actions">
      <button
        title="Save to favorites"
        aria-label="Favorite"
        aria-pressed={saved.includes(index)}
        onclick={mark}
      >
        {saved.includes(index) ? "★" : "☆"}
      </button>
      <button class="edit" onclick={() => open(true)}>Adjust</button>
      <button class="mix" title="Mix studies (M)" onclick={() => void loadStudy(index + mixStride)}>
        Mix
      </button>
      <button class="arrow" aria-label="Previous study" onclick={() => void loadStudy(index - 1)}>
        ←
      </button>
      <button class="arrow" aria-label="Next study" onclick={() => void loadStudy(index + 1)}>
        →
      </button>
    </div>
    <div class="player">
      <button class="play" aria-label={playing ? "Pause" : "Play"} onclick={toggle}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path
            fill="currentColor"
            d={playing ? "M4 3H8V17H4ZM12 3H16V17H12Z" : "M5 2L18 10L5 18Z"}
          />
        </svg>
      </button>
      <input
        aria-label="Animation progress"
        type="range"
        min="0"
        max="1"
        step=".001"
        value={fraction}
        oninput={(e) => seek(e.currentTarget.valueAsNumber)}
      />
      <span>{Math.round(fraction * 100)}%</span>
      <button
        aria-label="Playback speed"
        onclick={() => (rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.5 : 1)}
      >
        {rate}×
      </button>
      <small>Scroll to scrub ↓</small>
    </div>
  </div>
  {#if notice}<div class="toast" role="status">{notice}</div>{/if}
  <dialog bind:this={panel} onclose={close} aria-label={settings ? "Adjust study" : "Motion index"}>
    <div class="cap">
      <strong>{settings ? item.title : "Motion index"}</strong>
      <button onclick={() => panel.close()}>Close ×</button>
    </div>
    {#if settings}
      <div class="adjust">
        <div class="eyeline">{item.category} · {item.library}</div>
        {#if editable}
          <label>
            Sample text<input
              type="text"
              maxlength={editable}
              placeholder={item.copy}
              value={phrases[index] ?? ""}
              oninput={(e) => {
                phrases[index] = e.currentTarget.value;
                paint();
              }}
            />
          </label>
        {/if}
        {#if index >= studioStart}
          <div class="director">
            <select
              aria-label="Composition"
              onchange={(e) => changeVariant(+e.currentTarget.value, params.action, params.route)}
              value={params.form}
            >
              {#each studios[params.family].forms as name, i (name)}
                <option value={i}>{name}</option>
              {/each}
            </select>
            <select
              aria-label="Treatment"
              onchange={(e) => changeVariant(params.form, +e.currentTarget.value, params.route)}
              value={params.action}
            >
              {#each studios[params.family].actions as name, i (name)}
                <option value={i}>{name}</option>
              {/each}
            </select>
            <select
              aria-label="Movement"
              onchange={(e) => changeVariant(params.form, params.action, +e.currentTarget.value)}
              value={params.route}
            >
              {#each directions as name, i (name)}<option value={i}>{name}</option>{/each}
            </select>
          </div>
        {/if}
        <div class="inks">
          {#each stock as colors, i (colors)}
            <button
              aria-label={"Palette " + (i + 1)}
              aria-pressed={inks(item, palette) === colors}
              style:background={colors[0]}
              style:color={colors[1]}
              onclick={() => {
                palette = i;
                paint();
              }}
            >
              Aa
            </button>
          {/each}
        </div>
        <div class="btnrow">
          <button
            onclick={() => {
              palette = -1;
              phrases[index] = "";
              paint();
            }}
          >
            Reset
          </button>
          <button onclick={save} disabled={!ready}>Save PNG ↓</button>
          <button
            disabled={!ready}
            onclick={async () => {
              try {
                await navigator.clipboard.writeText(shareLink());
                notify("Link copied");
              } catch {
                await goto(shareLink(), { shallow: true, replace: true, state: page.state });
                notify("Copy the link from the address bar");
              }
              panel.close();
            }}
          >
            Copy link
          </button>
          <button class="catalogue" onclick={() => panel.close()}>Done</button>
        </div>
      </div>
    {:else}
      <a href="/motion/composer/">Composer · 224,000 combinations ↗</a>
      <div class="filterbar">
        <input
          type="search"
          placeholder="Search names, libraries or #ID"
          aria-label="Search studies"
          oninput={() => (offset = 0)}
          bind:value={search}
        />
        <select aria-label="Filter techniques" onchange={() => (offset = 0)} bind:value={group}>
          <option value={-1}>All techniques</option>
          {#if index >= firstEdition}<option value={-2}>Same composition</option>{/if}
          {#each groups as g, i (g.name)}<option value={i}>{g.name}</option>{/each}
        </select>
        <button
          aria-pressed={onlySaved}
          onclick={() => {
            offset = 0;
            onlySaved = !onlySaved;
          }}
        >
          ★ Saved ({saved.length})
        </button>
      </div>
      {#snippet pages()}
        <div class="pager">
          <span aria-live="polite">
            {filtered.length ? offset + 1 : 0}–{Math.min(offset + pageSize, filtered.length)} /
            {filtered.length}
          </span>
          <button disabled={!offset} onclick={() => goPage(offset - pageSize)}>← Back</button>
          <button
            disabled={offset + pageSize >= filtered.length}
            onclick={() => goPage(offset + pageSize)}
          >
            More →
          </button>
        </div>
      {/snippet}
      {@render pages()}
      <div class="library-grid">
        {#each filtered.slice(offset, offset + pageSize) as s (s.key)}
          <button onclick={() => select(s.id)} aria-current={s.id === index ? "page" : undefined}>
            <span class="thumb" style:background={inks(s, -1)[0]}>
              {#if s.id >= studioStart}
                <canvas
                  width="252"
                  height="144"
                  aria-hidden="true"
                  {@attach thumbnail(s.id)}
                ></canvas>
              {:else}
                <img
                  class={{ strip: s.id >= firstEdition }}
                  style:transform={
                    s.id >= firstEdition ? "translateX(" + -12.5 * s.slot + "%)" : undefined
                  }
                  src={
                    "/motion-index/" +
                    (s.id < firstEdition
                      ? s.key
                      : "strip-" + Math.floor((s.id - firstEdition) / 8)) +
                    ".webp"
                  }
                  loading="lazy"
                  alt=""
                />
              {/if}
            </span>
            <strong>{serial(s.id)} &nbsp; {s.title}</strong>
            <small>{s.library}</small>
          </button>
        {:else}
          <p>{onlySaved ? "Star a study to keep it here." : "No matching studies."}</p>
        {/each}
      </div>
      {#if filtered.length > pageSize}{@render pages()}{/if}
    {/if}
  </dialog>
</div>
