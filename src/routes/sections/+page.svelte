<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { saveFile } from "#lib/catalog";
  import { banks, entry, source, total, parse, type Entry } from "#lib/sections";
  let bank = $state(0),
    id = $state(0n),
    s = $state(0),
    ready = $state(false),
    message = $state(""),
    manual = $state(""),
    items = $state<Entry[]>([]),
    playing = $state(-1);
  const book = $derived(source(bank, id)),
    choice = $derived(entry(bank, id, s)),
    current = $derived(playing >= 0 ? items[playing] : choice);
  const fmt = (n: number | bigint) => n.toLocaleString("en-US");
  const storage = "sakae:sections:v1";
  const list = $derived(items.map((a) => a.key).join(","));
  function update() {
    message = manual = "";
    const params = new URLSearchParams({ bank: banks[bank].key, id: String(id), s: String(s) });
    if (items.length) params.set("reel", list);
    try {
      localStorage.setItem(storage, list);
    } catch {
      /* Private mode. */
    }
    void goto("?" + params.toString(), { shallow: true, replace: true, state: page.state });
  }
  function randomEdition() {
    const [hi, lo] = crypto.getRandomValues(new BigUint64Array(2));
    return ((hi << 64n) | lo) % BigInt(banks[bank].count);
  }
  function select(b: number, value: number | string | bigint, k: number) {
    let i = BigInt(value);
    if (i < 0n || i >= banks[b].count) i = 0n;
    const labels = source(b, i).labels;
    bank = b;
    id = i;
    s = Number.isInteger(k) && k >= 0 && k < labels.length ? k : 0;
    update();
  }
  function add() {
    if (items.length >= 64) {
      message = "This sequence holds 64 sections.";
      return;
    }
    items = [...items, choice];
    update();
  }
  function move(i: number, j: number) {
    const item = items.splice(i, 1)[0];
    if (j >= 0) items.splice(j, 0, item);
    update();
  }
  function play(i: number) {
    playing = i;
    window.scrollTo(0, 0);
  }
  function step(delta: number) {
    if (playing >= 0) play(Math.max(0, Math.min(items.length - 1, playing + delta)));
  }
  function key(e: KeyboardEvent) {
    if (
      playing < 0 ||
      (e.target && "matches" in e.target && (e.target as Element).matches("input,select,textarea"))
    )
      return;
    if (e.key === "Escape") play(-1);
    if (["ArrowDown", "ArrowRight", "PageDown", "ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
      e.preventDefault();
      step(["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key) ? -1 : 1);
    }
  }
  let lastWheel = -Infinity;
  function wheel(e: WheelEvent) {
    if (playing < 0 || Math.abs(e.deltaY) < 8 || e.ctrlKey) return;
    e.preventDefault();
    if (performance.now() - lastWheel > 800) {
      lastWheel = performance.now();
      step(Math.sign(e.deltaY));
    }
  }
  function attach(e: Event) {
    const doc = (e.currentTarget as HTMLIFrameElement).contentDocument;
    if (!doc || playing < 0) return;
    doc.addEventListener("wheel", wheel, { passive: false });
    doc.addEventListener("keydown", key);
    let y = 0;
    doc.addEventListener("touchstart", (e) => (y = e.touches[0].clientY), { passive: true });
    doc.addEventListener(
      "touchend",
      (e) => {
        const d = y - e.changedTouches[0].clientY;
        if (Math.abs(d) > 60) step(Math.sign(d));
      },
      { passive: true },
    );
  }
  function absolute(e: Entry) {
    return location.origin + e.url;
  }
  async function copy(mode: string) {
    const url = absolute(choice);
    const text =
      mode === "Link"
        ? url
        : mode === "Sequence"
          ? location.origin + "/sections/?reel=" + list
          : '<iframe title="Sakae section ' +
            (choice.s + 1) +
            '" src="' +
            url.replaceAll("&", "&amp;") +
            '" style="width:100%;height:100dvh;border:0" loading="lazy"></iframe>';
    manual = "";
    try {
      await navigator.clipboard.writeText(text);
      message = mode + " copied";
    } catch {
      manual = text;
      message = "Copy the text below.";
    }
  }
  function save() {
    saveFile(
      "sakae-sections.json",
      JSON.stringify(
        items.map((e) => ({ ...e, collection: banks[e.bank].name, url: absolute(e) })),
        null,
        2,
      ),
      "application/json",
    );
  }
  onMount(() => {
    const q = new URLSearchParams(location.search);
    let reel = q.get("reel");
    if (reel === null)
      try {
        reel = localStorage.getItem(storage);
      } catch {
        /* Private mode. */
      }
    items = parse(reel ?? "");
    const b = Math.max(
      0,
      banks.findIndex((a) => a.key === q.get("bank")),
    );
    const raw = q.get("id") ?? "",
      i = /^\d{1,31}$/.test(raw) ? BigInt(raw) : 0n,
      k = Number(q.get("s"));
    bank = b;
    id = i < banks[b].count ? i : 0n;
    s = Number.isInteger(k) && k >= 0 && k < source(bank, id).labels.length ? k : 0;
    ready = true;
  });
</script>

<svelte:head>
  <title>Section library — Sakae</title>
</svelte:head>
<svelte:window onkeydown={key} />
<main class={{ playing: playing >= 0 }}>
  {#if playing < 0}
    <div class="mast">
      <a href="/hadal/">Hadal ↗</a><a href="/sidera/">✴ Sidera</a><a href="/florica/">
        ✽ Florica
      </a><a href="/motif/">↯ Motif</a><a href="/wildlight/">☼ Wildlight</a><a href="/vitrine/">
        ◇ Vitrine
      </a><a href="/overdrive/">↗ Overdrive</a><a href="/cutaway/">◩ Cutaway</a><a
        href="/nocturne/"
      >
        ✧ Nocturne
      </a><a href="/playbill/">✳ Playbill</a><a href="/afterlight/">◒ Afterlight</a><small>
        {fmt(total)} section instances
      </small><a href="/lens/" data-sveltekit-reload>Lens · 12,000 chapter links ↗</a>
      <a href="/duet/" data-sveltekit-reload>Duet · 1,280,000 scene links ↗</a>
      <a href="/festival/" data-sveltekit-reload>Festival · 12,800 scenes ↗</a><a
        href="/paper/"
        data-sveltekit-reload
      >
        Paper 2D · 5,760,000 sections ↗
      </a><a href="/volume/" data-sveltekit-reload>Volume 3D · 5,760,000 sections ↗</a><a
        href="/meridian/"
        data-sveltekit-reload
      >
        Meridian · 5,760,000 sections ↗
      </a><a href="/overture/" data-sveltekit-reload>Overture · 360,000 scenes ↗</a><a
        href="/flagships/"
        data-sveltekit-reload
      >
        Flagships · 2,514 sections ↗
      </a><a href="/kino/" data-sveltekit-reload>Kino · 891,000,000,000 sections ↗</a><a
        href="/forma/"
        data-sveltekit-reload
      >
        Forma · 2,103,094,224 sections ↗
      </a><a href="/pulse/" data-sveltekit-reload>Pulse · 230,300,000 sections ↗</a><a
        href="/vista/"
        data-sveltekit-reload
      >
        Vista · 3,332,000 sections ↗
      </a><a href="/dispatch/" data-sveltekit-reload>Dispatch · 43,200 sections ↗</a><a
        href="/relay/"
      >
        Relay ↗
      </a><a href="/#sites">All sites ↗</a>
    </div>
    <h1>Section library</h1>
    <div class="layout">
      <aside>
        <label>
          Collection<select
            aria-label="Collection"
            value={bank}
            onchange={(e) => select(+e.currentTarget.value, 0, 0)}
          >
            {#each banks as b, i (b.key)}
              <option value={i}>{b.name} · {fmt(b.sections)}</option>
            {/each}
          </select>
        </label>
        <label>
          Edition of {fmt(banks[bank].count)}<input
            aria-label="Edition number"
            type="text"
            inputmode="numeric"
            pattern="[0-9]+"
            value={String(id + 1n)}
            onchange={(e) => {
              const v = e.currentTarget.value;
              if (/^\d{1,31}$/.test(v) && BigInt(v) > 0n && BigInt(v) <= banks[bank].count)
                select(bank, BigInt(v) - 1n, s);
              else message = "Enter an edition number in the displayed range.";
              e.currentTarget.value = String(id + 1n);
            }}
          />
        </label>
        <div class="bar">
          <button
            onclick={() => select(bank, id === 0n ? BigInt(banks[bank].count) - 1n : id - 1n, s)}
          >
            ← Prev
          </button><button onclick={() => select(bank, randomEdition(), s)}>Shuffle</button><button
            onclick={() => select(bank, (id + 1n) % BigInt(banks[bank].count), s)}
          >
            Next →
          </button>
        </div>
        <label>
          Section<select
            aria-label="Section"
            value={s}
            onchange={(e) => select(bank, id, +e.currentTarget.value)}
          >
            {#each book.labels as label, i (i)}<option value={i}>{i + 1} / {label}</option>{/each}
          </select>
        </label>
        <a
          href={"/relay/?bank=" + banks[bank].key + "&edition=" + (id + 1n) + "&section=" + (s + 1)}
          data-sveltekit-reload
        >
          Direct in Relay ↗
        </a><a href={book.url} data-sveltekit-reload>{book.title} ↗</a>
        <button class="primary" onclick={add}>+ Add to sequence</button>
      </aside>
      <div>
        {#if ready}
          {#key choice.url}<iframe title="Section preview" src={choice.url}></iframe>{/key}
        {/if}
        <div class="bar">
          <a href={choice.url} target="_blank" rel="noreferrer">Open section ↗</a><button
            onclick={() => copy("Link")}
          >
            Copy link
          </button><button onclick={() => copy("Embed")}>Copy embed</button>
        </div>
      </div>
    </div>
    <div class="bar">
      <h2>Sequence ({items.length})</h2>
      {#if items.length}
        <button onclick={() => play(0)}>Play ↗</button><button onclick={() => copy("Sequence")}>
          Share sequence
        </button><button onclick={save}>Save JSON ↓</button>
      {/if}
    </div>
    <p aria-live="polite">{message}</p>
    {#if manual}<textarea aria-label="Copy manually" readonly value={manual}></textarea>{/if}
    {#each items as item, i (i)}
      <div class="row">
        <button onclick={() => select(item.bank, item.id, item.s)}>
          {i + 1} &nbsp; {item.name} · {item.edition}
        </button><button aria-label="Move up" disabled={!i} onclick={() => move(i, i - 1)}>
          ↑
        </button><button
          aria-label="Move down"
          disabled={i === items.length - 1}
          onclick={() => move(i, i + 1)}
        >
          ↓
        </button><button aria-label="Remove" onclick={() => move(i, -1)}>×</button>
      </div>
    {:else}
      <p>
        Add sections from any collection. Reorder, play or share the sequence. Each section starts
        with its own defaults.
      </p>
    {/each}
  {:else}
    {#key playing}<iframe src={current.url} title="Playing section" onload={attach}></iframe>{/key}
    <div class="bar">
      <button onclick={() => play(-1)}>Exit</button><span>
        {playing + 1} / {items.length} · {current.name}
      </span><button disabled={!playing} onclick={() => step(-1)}>↑</button><button
        disabled={playing === items.length - 1}
        onclick={() => step(1)}
      >
        ↓
      </button>
    </div>
  {/if}
</main>

<style>
  select {
    color: inherit;
    max-width: 100%;
  }
  main {
    min-height: 100dvh;
    background: #f5f0e5;
    color: #191815;
    padding: 0 4vw 64px;
    font-size: 15px;
  }
  .mast,
  .bar,
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
  }
  .mast {
    justify-content: space-between;
    border-bottom: 1px solid;
    padding: 10px 0;
    font-weight: bold;
  }
  small,
  label {
    font: 12px var(--mono);
  }
  h1 {
    font-size: clamp(56px, 8vw, 135px);
    margin: 4vh 0;
  }
  h2 {
    font-size: clamp(36px, 4vw, 70px);
    margin-right: auto;
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(270px, 25%) 1fr;
    gap: 4vw;
    border-bottom: 1px solid;
    padding-bottom: 26px;
    margin-bottom: 30px;
  }
  label {
    display: block;
  }
  select,
  input,
  textarea {
    display: block;
    width: 100%;
    background: none;
    border: 0;
    border-bottom: 1px solid;
    border-radius: 0;
    font: 16px Manrope;
    margin: 0 0 12px;
  }
  textarea {
    min-height: 96px;
  }
  .bar {
    justify-content: space-between;
    margin: 8px 0;
  }
  .bar button,
  .bar a {
    border-bottom: 1px solid;
  }
  aside a {
    font-size: 21px;
    letter-spacing: -0.03em;
  }
  .primary {
    display: block;
    margin: 16px 0;
    width: 100%;
    background: #22221e;
    color: #fff;
  }
  button:hover,
  a:hover {
    color: #d4451d;
  }
  iframe {
    display: block;
    border: 0;
    width: 100%;
    height: clamp(435px, 62dvh, 850px);
    background: #191815;
  }
  .row {
    display: grid;
    grid-template-columns: 1fr repeat(3, 44px);
    border-bottom: 1px solid #aaa;
    gap: 0;
  }
  .row button:first-child {
    text-align: left;
  }
  .playing {
    background: #151515;
    color: white;
    padding: 0;
    position: fixed;
    inset: 0;
  }
  .playing iframe {
    height: calc(100dvh - 56px);
  }
  .playing .bar {
    padding: 0 3vw;
    margin: 0;
    height: 56px;
    font-size: 13px;
  }
  .playing span {
    flex: 1;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  @media (prefers-reduced-motion: no-preference) {
    .playing iframe {
      animation: rise 0.75s both;
    }
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(4%);
    }
  }
  @media (max-width: 830px) {
    .layout {
      display: block;
    }
    iframe {
      height: 74dvh;
      min-height: 570px;
    }
    .playing iframe {
      min-height: 0;
    }
    main {
      font-size: 14px;
    }
    .mast {
      gap: 6px;
    }
    .bar {
      gap: 6px;
    }
  }
</style>
