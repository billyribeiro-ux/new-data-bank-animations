<script lang="ts">
  import { onMount, untrack } from "svelte";
  import {
    type Site,
    sites,
    address,
    initial,
    restore,
    usd,
    cost,
    finishes,
    pad,
    receipt,
    picture,
  } from "./catalog";
  import { pose, follow } from "./timeline";
  import { save, csv } from "./files";
  import { air } from "./audio";
  import Studio from "./Studio.svelte";
  import Model from "./Model.svelte";
  import Film from "./Film.svelte";
  import Draw from "./Draw.svelte";
  import "./style.css";
  let { s, solo }: { s: Site; solo: number } = $props();
  let rail: HTMLDivElement, sheet: HTMLDialogElement;
  let p = $state(untrack(() => Math.max(solo, 0))),
    plan = $state(untrack(() => initial(s))),
    ready = $state(false),
    reduced = $state(false),
    paused = $state(false),
    sound = $state(false),
    feedback = $state("");
  let seek = (i: number) => {
      void i;
    },
    audio: ReturnType<typeof air> | undefined,
    storeTimer: ReturnType<typeof setTimeout>;
  const current = $derived(Math.round(p)),
    part = $derived(s.chapters[current]),
    key = $derived(part.key),
    poseNow = $derived(pose(s, p)),
    quiet = $derived(reduced || paused);
  const count = $derived(s.chapters.length),
    slot = $derived(s.spec),
    name = $derived("flagships:v1:" + s.slug);
  const offer = $derived(Number(key.slice(1)) || 0),
    selection = $derived(s.offers[plan.offer]);
  const right = $derived((current + s.id) % 2 === 1);
  const money = $derived(usd(cost(s, plan)));
  const at = (k: string) => s.chapters.findIndex((c) => c.key === k);
  const link = (i: number) => address(s) + "?chapter=" + (i + 1);
  function go(i: number) {
    if (i < 0 || i >= count) return;
    sheet.close();
    if (solo < 0) {
      seek(i);
      return;
    }
    location.assign(link(i));
  }
  function cross(next: number) {
    const ix = Math.round(next);
    if (ix !== current) {
      feedback = "";
      audio?.play(ix);
      if (document.activeElement?.closest(".sf-page"))
        (document.activeElement as HTMLElement).blur();
    }
    p = reduced ? ix : next;
  }
  function toggleAudio() {
    if (audio) {
      audio.close();
      audio = undefined;
      sound = false;
      return;
    }
    try {
      audio = air();
      sound = true;
      audio.play(current);
    } catch {
      feedback = "Sound unavailable";
    }
  }
  function cache() {
    try {
      localStorage.setItem(name, JSON.stringify(plan));
    } catch {
      /* Session only. */
    }
  }
  $effect(() => {
    if (!ready) return;
    const draft = JSON.stringify(plan);
    clearTimeout(storeTimer);
    storeTimer = setTimeout(() => {
      try {
        localStorage.setItem(name, draft);
      } catch {
        /* Session only. */
      }
    }, 160);
  });
  onMount(() => {
    try {
      plan = restore(s, localStorage.getItem(name));
    } catch {
      /* Storage blocked. */
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function setMedia() {
      reduced = mq.matches;
    }
    setMedia();
    mq.addEventListener("change", setMedia);
    const timeline = follow(rail, s, solo, cross, () => quiet);
    seek = timeline.seek;
    ready = true;
    window.addEventListener("pagehide", cache);
    return () => {
      clearTimeout(storeTimer);
      cache();
      timeline.destroy();
      audio?.close();
      mq.removeEventListener("change", setMedia);
      window.removeEventListener("pagehide", cache);
    };
  });
  function savePlan() {
    save(s.slug + "-brief.json", JSON.stringify(receipt(s, plan), null, 2));
    feedback = "Saved to this device";
  }
  function still() {
    const canvas = rail.querySelector("canvas");
    if (!canvas?.dataset.position) {
      const link = document.createElement("a");
      link.href = picture(s);
      link.download = s.slug + ".webp";
      link.click();
      feedback = "Saved the fallback poster";
      return;
    }
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = s.slug + "-" + pad(current + 1) + ".png";
    a.click();
  }
</script>

{#snippet action(label: string, to: number)}
  <button class="sf-cta" onclick={() => go(to)}>{label}<span>↗</span></button>
{/snippet}
{#snippet slider(
  label: string,
  field: "level" | "amount" | "yaw" | "count",
  min: number,
  max: number,
  step: number,
  unit: string,
)}
  <label class="sf-range">
    {label}<output>{plan[field]} {unit}</output>
    <input aria-label={label} type="range" {min} {max} {step} bind:value={plan[field]} />
  </label>
{/snippet}
{#snippet chip()}
  <small class="sf-eyebrow"><b></b> {pad(current + 1)}　 /　 {s.industry}</small>
{/snippet}
<div
  class={[
    "sf sf-l" + s.layout + " sf-c" + s.sector,
    { "sf-dark": s.dark, "sf-still": quiet, "sf-solo": solo >= 0 },
  ]}
  style:--accent={s.color}
  style:--length={s.name.length}
  style:--n={count}
  style:--travel={p}
  data-site={s.slug}
  data-chapter={current + 1}
  data-ready={ready}
  bind:this={rail}
>
  <div class="sf-pin">
    <div class="sf-field" style:--drift={p * 12 + "deg"}></div>
    <header>
      <a class="sf-mark" data-sveltekit-reload href={solo < 0 ? "/flagships/" : link(current)}>
        <i></i>{s.name}
      </a>
      <small class="sf-wide">{s.industry}　/　{pad(s.id + 1)}</small>
      <button class="sf-wide" onclick={toggleAudio}>Sound {sound ? "on" : "off"}</button>
      <button
        aria-label={paused ? "Resume motion" : "Pause motion"}
        disabled={reduced}
        onclick={() => (paused = !paused)}
      >
        {quiet ? "▷" : "Ⅱ"}
      </button>
      <button class="sf-menu" onclick={() => sheet.showModal()}>Index <span>☰</span></button>
    </header>
    <div class="sf-stage" data-key={key}>
      {#if key === "z"}
        <div class="sf-title" style:opacity={poseNow.opacity} aria-hidden="true">{s.name}</div>
      {/if}
      <Model {s} {p} {plan} {quiet} freeze={key === "b"} />
      {#key current}
        <div
          class={["sf-page", { "sf-right": right, "sf-full": ["z", "s", "b", "k"].includes(key) }]}
          style:opacity={quiet ? 1 : poseNow.opacity}
          style:--slide={(current - p) * 12 + "vh"}
          style:--cut={quiet ? 0 : current - p}
        >
          {#if key === "z"}
            <div class="sf-start">
              <div>
                {@render chip()}
                <h1>{s.subject}</h1>
              </div>
              {@render action("Explore", 1)}
            </div>
          {:else if key === "b"}
            <Film {s} progress={quiet ? 0 : p - current} />
          {:else if key === "k"}
            <div class="sf-marquee">
              {#each [s.subject, s.name, s.control] as word}
                <div>{#each Array(12) as _}{word} ✳{/each}</div>
              {/each}
            </div>
          {:else if key === "s"}
            <footer>
              <small>End　/　{s.industry}</small>
              <h2>{s.name}</h2>
              <div class="sf-set">
                <button onclick={() => go(0)}>Replay</button><button onclick={() => go(at("r"))}>
                  {slot.workflow} ↗
                </button><a href={address(sites[(s.id + 1) % sites.length])}>Next site ↗</a><a
                  href="/flagships/"
                >
                  All 120 ↗
                </a>
              </div>
              <small>Independent concept · {s.name} / {slot.unit} · {pad(count)} chapters</small>
            </footer>
          {:else}
            <article class="sf-scroll">
              {@render chip()}
              {#if key === "a"}
                <h2>{s.subject}</h2>
                <p>{s.copy}</p>
                {@render action("Try " + s.control.toLowerCase(), at("c"))}
              {:else if key === "c"}
                <h2>{s.control}</h2>
                <p>{s.copy.split(". ")[0]}.</p>
                {@render slider(s.control, "level", 0, 100, 1, "%")}
                <div class="sf-set">
                  <button onclick={() => (plan.level = 50)}>Reset</button><button onclick={still}>
                    Save frame ↓
                  </button>
                </div>
              {:else if key === "d"}
                <h2>Inside {s.name}</h2>
                <p>{s.copy.split(". ").slice(1).join(". ")}</p>
                <div class="sf-set">
                  {#each [-65, 0, 75] as angle, i}
                    <button aria-pressed={plan.yaw === angle} onclick={() => (plan.yaw = angle)}>
                      {["Left", "Centre", "Right"][i]}
                    </button>
                  {/each}
                </div>
              {:else if key === "e"}
                <h2>References</h2>
                <div class="sf-reference">
                  {#each [0, 1, 2] as n}
                    <img
                      alt={s.industry + " reference " + (n + 1)}
                      src={"/images/" + slot.photo + ((s.variant + n) % 4) + ".webp"}
                    />
                  {/each}
                </div>
                <p>{s.subject} · Studies in light, scale and surface.</p>
              {:else if key === "f"}
                <h2>Draw a line</h2>
                <p>Sketch the movement of {s.name}. Save it as a self-drawing vector.</p>
                <Draw {s} bind:plan />
              {:else if key === "g"}
                <h2>Finish</h2>
                <div class="sf-swatches">
                  {#each finishes(s) as color, i}
                    <button
                      aria-pressed={plan.finish === i}
                      aria-label={"Select " + color}
                      style:background={color}
                      onclick={() => (plan.finish = i)}
                    ></button>
                  {/each}
                </div>
                <small>{finishes(s)[plan.finish]}　/　{selection}</small>
              {:else if key === "j"}
                <h2>In motion</h2>
                <p>{s.copy}</p>
                <div class="sf-set">
                  <button disabled={reduced} onclick={() => (paused = !paused)}>
                    {quiet ? "Resume" : "Freeze"}
                  </button><button onclick={still}>Capture ↓</button>
                </div>
              {:else if key === "l"}
                <h2>Orbit</h2>
                {@render slider("Viewing angle", "yaw", -180, 180, 1, "°")}
                <div class="sf-set">
                  <button onclick={() => (plan.yaw = 0)}>Front</button><button
                    onclick={() => (plan.yaw = 90)}
                  >
                    Profile
                  </button><button onclick={() => (plan.yaw = 180)}>Reverse</button>
                </div>
              {:else if key === "m"}
                <h2>Air in motion</h2>
                <p>Hear a short rush of air each time you cross a chapter. Sound starts muted.</p>
                <button class="sf-cta" onclick={toggleAudio}>
                  {sound ? "Mute" : "Enable sound"}
                </button>
              {:else if key.startsWith("h")}
                <small>{pad(offer + 1)} / 03　 {slot.workflow}</small>
                <h2>{part.title}</h2>
                <p>
                  {s.subject} · {slot.options[plan.tier]}<br />{usd(cost(s, plan, offer))} ·
                  {plan.count} {slot.unit}
                </p>
                <button
                  class="sf-cta"
                  aria-pressed={plan.offer === offer}
                  onclick={() => {
                    plan.offer = offer;
                    feedback = part.title + " selected";
                  }}
                >
                  {plan.offer === offer ? "Selected ✓" : "Choose " + part.title}
                </button>
              {:else if key === "i"}
                <h2>Compare</h2>
                <div class="sf-compare">
                  {#each s.offers as item, i}
                    <button aria-pressed={plan.offer === i} onclick={() => (plan.offer = i)}>
                      {item}<b>{usd(cost(s, plan, i))}</b>
                    </button>
                  {/each}
                </div>
                {@render action("Customise", at("o"))}
              {:else if key === "n"}
                <h2>{part.title}</h2>
                <Studio {s} bind:plan {quiet} />
              {:else if key === "o"}
                <h2>{slot.tier}</h2>
                <div class="sf-set">
                  {#each slot.options as option, i}
                    <button aria-pressed={i === plan.tier} onclick={() => (plan.tier = i)}>
                      {option}
                    </button>
                  {/each}
                </div>
                <p>{selection} · {money}</p>
                {@render action(slot.measure, at("p"))}
              {:else if key === "p"}
                <h2>{slot.measure}</h2>
                {@render slider(
                  slot.measure,
                  "amount",
                  slot.min,
                  slot.min + slot.step * 9,
                  slot.step,
                  slot.dimension,
                )}
                {@render slider("Number of " + slot.unit, "count", 1, 12, 1, "")}
                {@render action(money + " · Review", at("r"))}
              {:else if key === "q"}
                <h2>Questions</h2>
                <details open>
                  <summary>What have I selected?</summary>
                  <p>
                    {selection}, {slot.options[plan.tier].toLowerCase()}, {plan.amount}
                    {slot.dimension}. Your illustrative estimate is {money}.
                  </p>
                </details>
                <details>
                  <summary>What happens when I save?</summary>
                  <p>
                    Your {slot.workflow.toLowerCase()} downloads locally. No order or reservation is
                    sent.
                  </p>
                </details>
                <details>
                  <summary>Can I start again?</summary>
                  <button
                    class="sf-cta"
                    onclick={() => {
                      plan = initial(s);
                      go(0);
                    }}
                  >
                    Clear choices & restart
                  </button>
                </details>
              {:else if key === "r"}
                <h2>{slot.workflow}</h2>
                <p>
                  {selection}　·　{slot.options[plan.tier]}<br />{plan.count} {slot.unit}　/　{
                    plan.amount
                  }
                  {slot.dimension}　/　{money}
                </p>
                <textarea
                  aria-label="Notes"
                  rows="2"
                  maxlength="500"
                  placeholder="Add a note to your brief"
                  bind:value={plan.note}
                ></textarea>
                <button class="sf-cta" onclick={savePlan}>Save brief ↓</button>
                <small>Local estimate · No booking or charge</small>
              {/if}
              {#if feedback}<small role="status">{feedback}</small>{/if}
            </article>
          {/if}
        </div>
      {/key}
    </div>
    <nav aria-label="Chapter navigation">
      <span class="sf-announce" aria-live="polite">{current + 1} of {count} · {part.title}</span>
      <button aria-label="Previous chapter" disabled={!current} onclick={() => go(current - 1)}>
        ←
      </button>
      <small>{pad(current + 1)} / {pad(count)}</small>
      <div class="sf-meter"><i style:width={(100 * (p + 1)) / count + "%"}></i></div>
      {#if solo >= 0}
        <a data-sveltekit-reload href={link(current)}>Full site ↗</a>
      {:else}
        <span class="sf-wide">{current ? part.title : "Scroll to explore"}</span><a
          href={address(s, current)}
        >
          Solo ↗
        </a>
      {/if}
      <button
        aria-label="Next chapter"
        disabled={current === count - 1}
        onclick={() => go(current + 1)}
      >
        →
      </button>
    </nav>
    <dialog class="sf-sheet" bind:this={sheet}>
      <div class="sf-tools">
        <a href="/flagships/">All sites ↗</a><button onclick={() => csv([s])}>CSV ↓</button><button
          onclick={() => sheet.close()}
        >
          Close ✕
        </button>
      </div>
      {#each s.chapters as chapter}
        <div class="sf-item">
          <button
            aria-current={current === chapter.index ? "step" : undefined}
            onclick={() => go(chapter.index)}
          >
            {pad(chapter.index + 1)}　 {chapter.title}
          </button><a href={address(s, chapter.index)}>Solo ↗</a>
        </div>
      {/each}
    </dialog>
  </div>
</div>
