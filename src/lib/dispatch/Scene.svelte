<script lang="ts">
  import { address, adjacent, image, group, pad, duration, type Site } from "./catalog";
  import { sum, summary, savePlan, paper, frame, scale, pass, type Plan } from "./plan";
  import Poster from "./Poster.svelte";
  let {
    site,
    i,
    go,
    plan = $bindable(),
  }: { site: Site; i: number; go: (n: number) => void; plan: Plan } = $props();
  const part = $derived(site.chapters[i]),
    type = $derived(part.type),
    m = $derived(site.m),
    items = $derived(group(site));
  const chosen = $derived(plan.selected),
    topic = $derived(site.topic),
    format = $derived(site.format);
  const focus = $derived((site.j + site.m) % 3);
  let amount = $state(46),
    active = $state(0),
    show = $state(false),
    saved = $state(false);
  function select(n: number) {
    if (m === 2) {
      plan.selected = [n];
      return;
    }
    plan.selected = chosen.includes(n) ? chosen.filter((x) => x !== n) : [...chosen, n];
  }
  function find(key: string) {
    go(site.chapters.findIndex((x) => x.type === key));
  }
  const message = $derived(
    ["Bookmark", "Add print", "Choose room", "Collect", "Complete", "Attend"][m],
  );
  const value = $derived(
    type === "quantity"
      ? plan.count
      : type === "nights"
        ? plan.nights
        : type === "party"
          ? plan.guests
          : type === "timer"
            ? plan.minutes
            : plan.pace,
  );
  function change(dir: number) {
    const n = Math.max(
      1,
      Math.min(type === "party" ? 6 : 12, (type === "timer" ? value / 5 : value) + dir),
    );
    if (type === "quantity") plan.count = n;
    if (type === "nights") plan.nights = n;
    if (type === "party") plan.guests = n;
    if (type === "timer") plan.minutes = n * 5;
    if (type === "pace") plan.pace = n;
  }
</script>

{#snippet photo(n: number, alt = "")}
  <img src={image(site, n)} {alt} draggable="false" />
{/snippet}
{#snippet itemButton(k: number)}
  <button class="pill" aria-pressed={chosen.includes(k)} onclick={() => select(k)}>
    {chosen.includes(k) ? "✓ Selected" : message + " ＋"}
  </button>
{/snippet}
{#snippet kicker()}
  <small>{pad(i + 1)} &nbsp; / &nbsp; {part.label}</small>
{/snippet}
{#snippet range(text: string)}
  <label class="range">
    {text} <input aria-label={text} type="range" min="0" max="100" bind:value={amount} />
  </label>
{/snippet}
{#snippet title()}
  <h1 style:--fit={Math.max(6, ...site.name.split(" ").map((w) => w.length))}>{site.name}</h1>
{/snippet}
{#snippet enter()}
  <button class="pill" onclick={() => go(site.action)}>{format.cta} ↗</button>
{/snippet}
{#if type === "cover"}
  <div class={"screen cover cover" + m + " variant" + site.j}>
    {#if m === 0}
      <figure>{@render photo(0, topic.subject)}</figure>
      <div>
        <small>{site.field.field} &nbsp; / &nbsp; Issue {pad(site.j + 1)}</small>{@render title()}
        <p>{format.tag} {topic.subject}.</p>
        {@render enter()}
      </div>
    {:else if m === 1}
      <div class="shopline"><small>Limited series</small><small>01 — 03</small></div>
      {@render title()}
      <figure>{@render photo(0, topic.subject)}</figure>
      <div class="shopline">
        <div>
          <strong>{topic.subject}</strong>
          <p>From ${site.price} / print</p>
        </div>
        {@render enter()}
      </div>
    {:else if m === 2}
      <figure>{@render photo(0, topic.subject)}</figure>
      <div>
        <small>Private retreat &nbsp; ✳ &nbsp; {site.field.field}</small>{@render title()}
        <p>Three rooms. One shared interest in {topic.subject}.</p>
        {@render enter()}
      </div>
    {:else if m === 3}
      <div>
        <small>Showing now / Gallery {pad(site.j + 1)}</small>{@render title()}
        <p>{format.tag} {topic.subject}.</p>
        {@render enter()}
      </div>
      <div class="stack">
        {#each [2, 1, 0] as k}<figure style:--j={k}>{@render photo(k)}</figure>{/each}
      </div>
    {:else if m === 4}
      <div>
        <small>Short course · Three lessons</small>{@render title()}
        <p>{format.tag} {topic.subject}.</p>
        {@render enter()}
      </div>
      <div class="graphic"><Poster {site} /></div>
    {:else}
      <div class="stripe">
        <span>
          {site.field.field} / One day / Three stages / {topic.subject} / {site.field.field} / One
          day / Three stages / {topic.subject} /
        </span>
      </div>
      <div class="gig">
        <figure>{@render photo(0, topic.subject)}</figure>
        {@render title()}
      </div>
      <div class="shopline">
        <strong>{pad(8 + site.j)} Nov · 10:00—21:00</strong>{@render enter()}
      </div>
    {/if}
  </div>
{:else if type === "intro"}
  <div class="screen manifesto dark">
    {@render kicker()}
    <h2>{site.field.brief}</h2>
    <div class="line"><strong>{site.name}</strong><span>{format.tag} {topic.subject}.</span></div>
  </div>
{:else if type === "spread"}
  <div class="screen wide">
    {@render kicker()}
    <div class="triptych">
      {#each items as item, k}
        <button
          onclick={() => {
            plan.highlight = k;
            plan.zoomImage = k + 1;
            find("study");
          }}
        >
          <figure>{@render photo(k + 1, item.title)}</figure>
          <strong>{pad(k + 1)} / {item.title}</strong>
        </button>
      {/each}
    </div>
  </div>
{:else if type === "study"}
  <div class="screen split">
    <figure>{@render photo(plan.highlight + 1)}</figure>
    <div>
      {@render kicker()}
      <h2>{items[plan.highlight].title}</h2>
      <p>{items[plan.highlight].body}</p>
      <div class="row">
        {#each items as item, k}
          <button
            aria-label={item.title}
            aria-pressed={k === plan.highlight}
            onclick={() => {
              plan.highlight = k;
              plan.zoomImage = k + 1;
            }}
          >
            {pad(k + 1)}
          </button>
        {/each}
      </div>
      {@render itemButton(plan.highlight)}
    </div>
  </div>
{:else if type === "pair"}
  <div class="screen wide">
    <div class="line">{@render kicker()}<span>{items[0].title} / {items[1].title}</span></div>
    <div class="compare">
      <figure>{@render photo(0)}</figure>
      <figure style:clip-path={"inset(0 " + (100 - amount) + "% 0 0)"}>{@render photo(5)}</figure>
      <b style:left={amount + "%"}></b>
    </div>
    {@render range("Reveal")}
  </div>
{:else if type === "wall"}
  <div class="screen wide dark">
    {@render kicker()}
    <div class="wall">
      {#each [0, 1, 2, 3, 4, 5, 6, 7] as k}
        <button
          aria-pressed={active === k}
          aria-label={"Select image " + (k + 1)}
          onclick={() => (active = k)}
        >
          {@render photo(k)}
        </button>
      {/each}
    </div>
    <button
      class="pill"
      onclick={() => {
        plan.highlight = active % 3;
        plan.zoomImage = active;
        find("lens");
      }}
    >
      Inspect image {pad(active + 1)} ↗
    </button>
  </div>
{:else if type === "detail"}
  <div class="screen closeup">
    <figure>{@render photo(2)}</figure>
    <article>
      {@render kicker()}
      <h2>{items[1].title}</h2>
      <p>{items[1].body}</p>
      {@render itemButton(1)}
    </article>
  </div>
{:else if type === "spectrum"}
  <div class="screen wide swatches">
    {@render kicker()}
    <h2>{site.field.field} in colour</h2>
    <div class="swatch">
      {#each [site.ink, site.color, "#f4f0e9", "#161716"] as colour, k}
        <button
          aria-label={"Select " + colour}
          style:background={colour}
          style:color={k === 0 || k === 3 ? "white" : "#101010"}
          class={{ chosen: active === k }}
          onclick={() => (active = k)}
        >
          {colour}
        </button>
      {/each}
    </div>
    <button
      class="pill"
      onclick={() => {
        plan.note += (plan.note ? " " : "") + [site.ink, site.color, "#f4f0e9", "#161716"][active];
        saved = true;
      }}
    >
      {saved ? "Added to notebook ✓" : "Add colour to notebook ＋"}
    </button>
  </div>
{:else if type === "lens"}
  <div class="screen lens dark">
    <figure>
      <div style:transform={"scale(" + (1 + amount / 40) + ")"}>
        {@render photo(plan.zoomImage)}
      </div>
    </figure>
    <div>
      {@render kicker()}
      <h2>{items[plan.highlight].title}</h2>
      <p>{items[plan.highlight].body}</p>
      {@render range("Zoom")}
    </div>
  </div>
{:else if type === "poster"}
  <div class="screen split dark">
    <Poster {site} {amount} />
    <div>
      {@render kicker()}
      <h2>{topic.name}</h2>
      <p>Move the control to change the spacing of the lines.</p>
      {@render range("Shape")}
    </div>
  </div>
{:else if type === "people"}
  <div class="screen wide credits">
    {@render kicker()}
    <h2>Made together</h2>
    {#each site.names as person, k}
      <button class="line" aria-expanded={active === k} onclick={() => (active = k)}>
        <strong>{person}</strong><span>
          {k ? "Visual direction" : "Editor"} {k === active ? "−" : "＋"}
        </span>
      </button>
      {#if k === active}
        <p>
          {k
            ? "Composed the images around the three studies in " +
              site.field.field.toLowerCase() +
              "."
            : "Selected the work and wrote the notes for this project on " + topic.subject + "."}
        </p>
      {/if}
    {/each}
  </div>
{:else if type === "essay"}
  <div class="screen spread">
    <div>
      {@render kicker()}
      <h2>{items[2].title}</h2>
      <p>{items[2].body}</p>
      <p>{site.field.brief}</p>
      {@render itemButton(2)}
    </div>
    <figure>{@render photo(3)}</figure>
  </div>
{:else if type === "quote"}
  <div class="screen quote dark">
    <figure>{@render photo(4)}</figure>
    <div>
      <small>“</small>
      <h2>{items[focus].body}</h2>
      <p>{site.names[0]} · {site.name}</p>
    </div>
  </div>
{:else if type === "note" || type === "pen" || type === "drill"}
  <div class="screen notebook">
    {@render kicker()}
    <h2>
      {type === "drill"
        ? "Try it yourself"
        : type === "pen"
          ? "Between the lines"
          : "Keep a thought"}
    </h2>
    <p>
      {type === "drill"
        ? items[focus].body
        : type === "pen"
          ? "What would you ask " + site.names[0] + " about " + topic.subject + "?"
          : "Take a note for your " + format.file + ". It stays in this browser."}
    </p>
    <textarea
      aria-label={part.label}
      placeholder="Write here…"
      maxlength="1000"
      bind:value={plan[type === "pen" ? "margin" : type === "drill" ? "exercise" : "note"]}
    ></textarea>
  </div>
{:else if type === "pin"}
  <div class="screen wide dark">
    {@render kicker()}
    <h2>Saved chapters</h2>
    <p>Use ☆ in the top bar to collect any chapter for your {format.file}.</p>
    <div class="row">
      {#each plan.favorites as j}
        <button onclick={() => go(j)}>{pad(j + 1)} {site.chapters[j].label}</button>
      {:else}
        <button onclick={() => (plan.favorites = [0, 2, 4])}>Start with three highlights ＋</button>
      {/each}
    </div>
  </div>
{:else if type === "help"}
  <div class="screen wide faq">
    {@render kicker()}
    <h2>Good to know</h2>
    {#each
      [
        ["How do I get started?", format.how],
        ["What should I expect?", format.about],
        [
          "Can I take this with me?",
          "Download a text copy of your " + format.file + " with your notes and starred chapters.",
        ],
      ] as question, k
    }
      <details name="questions" open={k === 0}>
        <summary>{question[0]}</summary>
        <p>{question[1]}</p>
      </details>
    {/each}
  </div>
{:else if type === "review" || type === "export"}
  <div class={"screen receipt " + (type === "export" ? "dark" : "")}>
    <div>
      {@render kicker()}
      <h2>{type === "export" ? format.action : part.label}</h2>
      <p>{format.about}</p>
    </div>
    <article>
      <small>{site.name}</small>
      <p>{summary(site, plan)}</p>
      <strong>{sum(site, plan)}</strong>
      {#if type === "export"}
        <button
          class="pill"
          onclick={() => {
            savePlan(site, plan);
            saved = true;
          }}
        >
          {saved ? "Download again ↓" : "Download " + format.file + " ↓"}
        </button>
      {:else}
        <button
          class="pill"
          onclick={() => find(["rack", "rack", "rooms", "view", "rack", "lineup"][m])}
        >
          Edit choices ↗
        </button><button onclick={() => find("export")}>Save a copy →</button>
      {/if}
    </article>
  </div>
{:else if type === "footer"}
  <footer class="screen end dark">
    <small>24 / 24 · {site.field.field}</small>{@render title()}
    <div class="row">
      <a href={address(site)}>Back to start ↑</a><a href={address(adjacent(site, 1))}>
        Next · {adjacent(site, 1).name} ↗
      </a><a href="/dispatch/">Browse Dispatch ↗</a>
    </div>
    <p>Independent concept · Fictional programme · No transactions</p>
  </footer>
{:else if type === "list"}
  <div class="screen wide labels">
    {@render kicker()}
    <h2>Bookmarks</h2>
    {#each chosen as j}
      <button
        class="line"
        onclick={() => {
          plan.highlight = j;
          plan.zoomImage = j + 1;
          find("study");
        }}
      >
        <strong>{items[j].title} ↗</strong>
        <p>{items[j].body}</p>
      </button>
    {:else}
      <p>Mark a piece in the reading desk to find it here.</p>
    {/each}
    <button class="pill" onclick={() => find("rack")}>Edit bookmarks</button>
  </div>
{:else if ["rack", "rooms", "lineup", "view"].includes(type)}
  <div class="screen wide">
    {@render kicker()}
    <h2>{part.label}</h2>
    <div class={"options mode" + m}>
      {#each items as item, k}
        <button aria-pressed={chosen.includes(k)} onclick={() => select(k)}>
          <figure>{@render photo(k + 1)}</figure>
          <span>{item.title}</span>
          <small>
            {m === 1
              ? "$" + item.price
              : m === 2
                ? "$" + (88 + item.price) + " per night"
                : m === 0
                  ? duration(site, k) + " min"
                  : m === 5
                    ? "Stage " + (k + 1)
                    : item.body}
          </small>
          <b>{chosen.includes(k) ? "✓" : message + " ＋"}</b>
        </button>
      {/each}
    </div>
    <div class="line">
      <strong>{sum(site, plan)}</strong><button class="pill" onclick={() => find("review")}>
        Review →
      </button>
    </div>
  </div>
{:else if ["quantity", "nights", "party", "timer", "pace"].includes(type)}
  <div class="screen counter dark">
    {@render kicker()}
    <div class="line">
      <button aria-label="Decrease" onclick={() => change(-1)}>−</button><strong>
        {pad(value)}
      </strong><button aria-label="Increase" onclick={() => change(1)}>＋</button>
    </div>
    <h2>
      {type === "quantity"
        ? "Copies per print"
        : type === "timer"
          ? "Minutes per work"
          : type === "nights"
            ? "Nights"
            : type === "pace"
              ? "Sessions a week"
              : "Guests"}
    </h2>
    <p>{sum(site, plan)}</p>
  </div>
{:else if ["frame", "stock", "size", "pass"].includes(type)}
  <div class="screen split product">
    <figure style:border-width={plan.frame * 10 + 1 + "px"} style:width={65 + plan.size * 10 + "%"}>
      {@render photo(chosen[0] ?? 0)}
    </figure>
    <div>
      {@render kicker()}
      <h2>{part.label}</h2>
      {#each
        type === "frame"
          ? frame
          : type === "stock"
            ? paper
            : type === "size"
              ? scale
              : pass as option, k
      }
        <button
          class="option"
          aria-pressed={plan[type as "frame" | "stock" | "size" | "pass"] === k}
          onclick={() => (plan[type as "frame" | "stock" | "size" | "pass"] = k)}
        >
          {option}
        </button>
      {/each}
      <strong>{sum(site, plan)}</strong>
    </div>
  </div>
{:else if type === "lead" || type === "lodge"}
  <div class="screen panorama">
    <figure>{@render photo(1)}</figure>
    <div>
      <small>{part.label}</small>
      <h2>{topic.subject}</h2>
      <p>{site.field.brief} {format.about}</p>
    </div>
  </div>
{:else if type === "time" || type === "schedule" || type === "order"}
  <div class="screen wide timeline dark">
    {@render kicker()}
    <h2>{sum(site, plan)}</h2>
    {#each chosen as k, j}
      <div class="line">
        <strong>{items[k].title}</strong>
        {#if type === "order"}
          <button
            disabled={j === 0}
            onclick={() => {
              const a = [...chosen];
              a.splice(j, 1);
              a.splice(j - 1, 0, k);
              plan.selected = a;
            }}
          >
            Move up ↑
          </button>
        {:else}
          <span>{type === "time" ? duration(site, k) + " min" : "Stage " + (k + 1)}</span>
        {/if}
      </div>
    {:else}
      <p>Select a study to begin.</p>
    {/each}
    <button
      class="pill"
      onclick={() => find(type === "order" ? "view" : type === "time" ? "rack" : "lineup")}
    >
      Edit selection ↗
    </button>
  </div>
{:else if type === "date"}
  <div class="screen notebook">
    {@render kicker()}
    <h2>When will you arrive?</h2>
    <label>Check in<input type="date" bind:value={plan.date} /></label>
    <p>{format.about}</p>
  </div>
{:else if type === "floor" || type === "stages"}
  <div class="screen split map">
    <div class="rooms">
      {#each items as item, k}
        <button aria-pressed={active === k} onclick={() => (active = k)}>{pad(k + 1)}</button>
      {/each}
    </div>
    <div>
      {@render kicker()}
      <h2>{items[active].title}</h2>
      <p>{items[active].body}</p>
      {@render itemButton(active)}
    </div>
  </div>
{:else if type === "labels"}
  <div class="screen wide labels">
    {@render kicker()}
    {#each items as item, k}
      <div class="line">
        <strong>{item.title}</strong>
        <p>{item.body}</p>
        {@render itemButton(k)}
      </div>
    {/each}
  </div>
{:else if type === "demo"}
  <div class="screen split">
    <figure class={{ demo: show }}>{@render photo(focus)}</figure>
    <div>
      {@render kicker()}
      <h2>{items[focus].title}</h2>
      <p>{items[focus].body}</p>
      <button class="pill" onclick={() => (show = !show)}>
        {show ? "Return to full frame" : "Isolate detail"}
      </button>
    </div>
  </div>
{:else if type === "test"}
  <div class="screen wide test dark">
    {@render kicker()}
    <h2>Which lesson?</h2>
    <p>{items[focus].body}</p>
    <div class="row">
      {#each items as item, k}
        <button aria-pressed={plan.answer === k} onclick={() => (plan.answer = k)}>
          {item.title}
        </button>
      {/each}
    </div>
    <p aria-live="polite">
      {plan.answer < 0
        ? "Choose one answer."
        : plan.answer === focus
          ? "Correct. Save the exercise in your lesson plan."
          : "Try again. " + items[plan.answer].body}
    </p>
  </div>
{/if}
