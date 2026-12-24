<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go, progress }: { go: (n: number) => void; progress: number } = $props();
  const stages = [
    [
      "Approach",
      "1,930 m",
      "Climb out of the larch forest and trace the long shoulder above the valley. The first night is in a stone refuge.",
      "6 km",
      "4 hours",
    ],
    [
      "Ice field",
      "2,740 m",
      "At first light the guide leads the team across blue ice. The col opens onto a hanging glacier.",
      "4 km",
      "5 hours",
    ],
    [
      "Base camp",
      "3,180 m",
      "Watch the light leave the ridge from camp, then begin the return to the valley after breakfast.",
      "8 km",
      "6 hours",
    ],
  ];
  const items = [
    "Insulated shell",
    "Glacier glasses",
    "Headlamp",
    "Sleeping bag",
    "Water bottle",
    "Camera",
  ];
  let packed = $state<string[]>([]);
  let metric = $state(true);
  function download() {
    const entries = items.map((item) => (packed.includes(item) ? "[x] " : "[ ] ") + item);
    saveFile(
      "northline.txt",
      ["Northline / Haute trace", ...stages.map((s) => s.join(" · ")), ...entries].join("\n"),
    );
  }
</script>

<Panel index={0} design="shade">
  <img class="backdrop" src="/images/snow0.webp" alt="The summit above a sea of cloud" />
  <div class="safe peak">
    <div class="eyebrow">Alpine journeys · Valais</div>
    <h1>Haute<br />Trace<span>.</span></h1>
    <button class="action" onclick={() => go(1)}>Explore the route</button>
  </div>
  <div class="altimeter" style:transform={"translateY(" + -progress * 50 + "%)"}>
    <span>3,180 m</span>
  </div>
</Panel>
{#each stages as s, i (s[0])}
  <Panel index={i + 1} design={"leg leg" + i}>
    <img src={"/images/snow" + (i + 1) + ".webp"} class="photo" alt={s[0]} />
    <div class="safe data">
      <div class="eyebrow">
        Day 0{i + 1}　/　{s[4]}　/　{metric ? s[3] : (parseInt(s[3]) * 0.62137).toFixed(1) + " mi"}
      </div>
      <h2>{s[0]}</h2>
      <p>{s[2]}</p>
      <button class="units" onclick={() => (metric = !metric)}>
        {metric
          ? s[1]
          : Math.round(Number(s[1].replace(/\D/g, "")) * 3.28084).toLocaleString("en-US") +
            " ft"}　⇄ {metric ? "ft" : "m"}
      </button>
    </div>
  </Panel>
{/each}
<Panel index={4} design="pack">
  <div class="safe checklist">
    <div>
      <p class="eyebrow">Camp notebook / {packed.length} of 6 packed</p>
      <h2>Pack list<span>.</span></h2>
    </div>
    <div class="items">
      {#each items as item (item)}
        <label><input type="checkbox" bind:group={packed} value={item} />{item}</label>
      {/each}
    </div>
    <button class="action" onclick={download}>Download checklist</button>
  </div>
</Panel>

<style>
  :global(.north) {
    --display: "Space Grotesk", sans-serif;
  }
  :global(.north .brand) {
    font-family: var(--display);
  }
  .peak {
    justify-content: end;
    padding-bottom: 5vh;
  }
  h1 {
    font-size: min(22vw, 19vh);
    letter-spacing: -0.085em;
    font-weight: 600;
    line-height: 0.85;
  }
  h1 span,
  h2 span {
    color: #ff4225;
  }
  .altimeter {
    position: absolute;
    right: var(--g);
    top: 25%;
    height: 45%;
    width: 20px;
    background: repeating-linear-gradient(transparent 0 11px, #fff9 11px 12px);
  }
  .altimeter span {
    position: absolute;
    top: 50%;
    right: 0;
    width: 106px;
    border-top: 2px solid #ff4022;
    text-align: right;
    font: 14px/2 var(--mono);
  }
  :global(.leg) {
    background: #091c2f;
  }
  :global(.leg0) {
    color: #122038;
    background: #e7edf4;
  }
  .photo {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 47%;
    transform: scale(calc(1 + var(--distance) * 0.25));
  }
  .data {
    justify-content: end;
    gap: 1.5vh;
    padding-bottom: 2vh;
  }
  .data h2,
  .checklist h2 {
    font-size: clamp(44px, 10vw, 9vh);
    letter-spacing: -0.065em;
  }
  .units {
    border-bottom: 1px solid;
    font-family: var(--mono);
  }
  :global(.pack) {
    background: #112a3f;
  }
  .items {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr;
  }
  label {
    display: flex;
    align-items: center;
    gap: 14px;
    border-top: 1px solid #fff5;
    cursor: pointer;
    padding: 2px 0;
  }
  input[type="checkbox"] {
    margin: 0;
    min-width: 44px;
    accent-color: #ff5635;
  }
  @media (min-width: 760px) {
    .photo {
      height: 100%;
      width: 50%;
      left: 50%;
    }
    .data {
      width: 39%;
      justify-content: center;
      gap: 3vh;
    }
    .data h2 {
      font-size: 8vw;
    }
    .peak {
      padding-left: 3vw;
    }
    .items {
      grid-template-columns: 1fr 1fr;
      gap: 0 4vw;
    }
    label {
      padding: 1.8vh 0;
      font-size: 23px;
    }
    .checklist {
      max-width: 940px;
      margin: auto;
    }
  }
  @media (max-height: 560px) {
    .photo {
      width: 40%;
      height: 100%;
      left: 60%;
    }
    .data {
      width: 52%;
    }
    .items {
      grid-template-columns: repeat(3, 1fr);
    }
    label {
      font-size: 12px;
      padding: 0;
    }
  }
</style>
