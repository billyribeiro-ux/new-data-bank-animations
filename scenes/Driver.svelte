<script lang="ts">
  import Panel from "#lib/Panel.svelte";
  import { saveFile } from "#lib/catalog";
  let { go, progress }: { go: (n: number) => void; progress: number } = $props();
  const rounds = [
    ["Estoril", "08 May", "20270508", "4.182 km", "13 corners"],
    ["Spa", "19 June", "20270619", "7.004 km", "19 corners"],
    ["Monza", "12 Sept", "20270912", "5.793 km", "11 corners"],
  ];
  const stats = [
    ["326", "km/h", "Top speed"],
    ["2.9", "sec", "Off the line to 100 km/h"],
    ["690", "kg", "Dry weight"],
  ];
  const tyres = [
    ["Soft", "Fastest on a single lap. Plan for an early stop.", 14],
    ["Medium", "A steady opening run with room to push late.", 23],
    ["Hard", "Stay out longer while the field cycles through the pits.", 31],
  ] as const;
  let metric = $state(0);
  let tyre = $state(1);
  let round = $state(0);
  function add() {
    const date = rounds[round][2];
    saveFile(
      "sector27.ics",
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Sector27//Race pass//EN",
        "BEGIN:VEVENT",
        "UID:" + date + "@sector27.example",
        "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
        "DTSTART;VALUE=DATE:" + date,
        "SUMMARY:Sector 27 - " + rounds[round][0] + " (fictional series)",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ].join("\r\n"),
      "text/calendar",
    );
  }
</script>

<Panel index={0} design="shade racehero">
  <img src="/images/race0.webp" class="backdrop" alt="Driver in a vermilion helmet in the garage" />
  <div class="safe driver">
    <div class="eyebrow">Luca Serra / Independent driver</div>
    <h1>Sector<br /><em>27</em></h1>
    <button class="action" onclick={() => go(3)}>Race calendar</button>
  </div>
  <div class="track"><b style:width={Math.min(100, 20 + progress * 180) + "%"}></b></div>
</Panel>
<Panel index={1} design="machine">
  <img src="/images/race1.webp" alt="Number 27 on the straight" class="car" />
  <div class="safe telemetry">
    <div class="eyebrow">S27 / Car data</div>
    {#key metric}
      <h2>{stats[metric][0]}<small>{stats[metric][1]}</small></h2>
    {/key}
    <div class="tabs">
      {#each stats as stat, i (stat[2])}
        <button aria-pressed={metric === i} onclick={() => (metric = i)}>{stat[2]}</button>
      {/each}
    </div>
  </div>
</Panel>
<Panel index={2} design="shade">
  <img class="backdrop" src="/images/race2.webp" alt="Pit crew at a tyre change" />
  <div class="safe tyres">
    <span class="eyebrow">Pit wall / Select a compound</span>
    <h2>{tyres[tyre][2]} laps</h2>
    <div class="tabs">
      {#each tyres as compound, i (compound[0])}
        <button aria-pressed={tyre === i} onclick={() => (tyre = i)}>{compound[0]}</button>
      {/each}
    </div>
    <p>{tyres[tyre][1]}</p>
  </div>
</Panel>
<Panel index={3} design="calendar">
  <div class="safe schedule">
    <div class="eyebrow">2027 / Exhibition series</div>
    <h2>Race dates</h2>
    {#each rounds as race, i (race[0])}
      <button
        onclick={() => {
          round = i;
          go(4);
        }}
      >
        <span>{race[1]}</span>{race[0]}<b>↗</b>
      </button>
    {/each}
  </div>
</Panel>
<Panel index={4} design="shade">
  <img class="backdrop" src="/images/race3.webp" alt="Cockpit at sunset" />
  <div class="safe ticket">
    <span class="eyebrow">Race pass / {rounds[round][1]} 2027</span>
    <h2>{rounds[round][0]}</h2>
    <p>{rounds[round][3]} · {rounds[round][4]} · {tyres[tyre][0]} tyres</p>
    <button class="action" onclick={add}>Add to calendar</button>
    <button class="line" onclick={() => go(3)}>Change race</button>
    <small>Fictional series · personal calendar preview</small>
  </div>
</Panel>

<style>
  :global(.sector) {
    --display: "Barlow Condensed", sans-serif;
  }
  :global(.sector .brand) {
    font: italic 700 26px "Barlow Condensed";
    text-transform: uppercase;
  }
  :global(.sector .brand span) {
    color: var(--accent);
    font-weight: 900;
    font-style: italic;
  }
  h1,
  h2,
  .schedule button {
    text-transform: uppercase;
    font-weight: 700;
    font-style: italic;
  }
  h1 {
    font-size: min(27vw, 22vh);
    line-height: 0.78;
    transform: translateX(calc(var(--distance) * -60%));
  }
  em,
  .schedule b {
    color: var(--accent);
  }
  .driver {
    justify-content: end;
    padding-bottom: 5vh;
    gap: 4vh;
  }
  .driver:before,
  .tyres:before,
  .ticket:before {
    content: "";
    position: absolute;
    inset: -20vh -10vw;
    z-index: -1;
    background: linear-gradient(90deg, #080808c9, transparent 85%);
  }
  .track {
    position: absolute;
    bottom: var(--foot);
    left: var(--g);
    right: var(--g);
    height: 4px;
    background: #fff4;
    transform: skewX(-35deg);
  }
  .track b {
    display: block;
    height: 100%;
    background: repeating-linear-gradient(90deg, var(--accent) 0 22px, transparent 22px 25px);
  }
  :global(.machine) {
    background: #151514;
  }
  .car {
    width: 100%;
    height: 44%;
    position: absolute;
    top: 30%;
    transform: translateX(calc(var(--offset) * -31%)) scale(1.12);
  }
  .telemetry {
    justify-content: space-between;
    padding: 2vh 0;
  }
  .telemetry h2 {
    position: absolute;
    top: 5%;
    font-size: min(31vw, 20vh);
    text-shadow: 0 4px 24px #0006;
    animation: score 0.36s ease-out;
  }
  @keyframes score {
    from {
      opacity: 0;
      transform: translateX(45px);
    }
  }
  small {
    font: 14px var(--mono);
    margin-left: 8px;
  }
  .tyres {
    justify-content: end;
    padding-bottom: 7vh;
  }
  .tyres p {
    min-height: 5em;
  }
  .tabs button {
    background: #101010cc;
  }
  :global(.calendar) {
    background: #191919;
  }
  .schedule {
    gap: 0;
  }
  .schedule h2 {
    margin: 2vh 0 4vh;
  }
  .schedule button {
    width: 100%;
    border-top: 1px solid #fff5;
    display: grid;
    grid-template-columns: 23% 1fr auto;
    text-align: left;
    align-items: center;
    font: italic 700 min(12vw, 9vh) var(--display);
    padding: 1vh 0;
  }
  .schedule span {
    font: clamp(12px, 1.6vw, 23px) var(--mono);
  }
  .ticket h2,
  .tyres h2 {
    font-size: min(23vw, 22vh);
  }
  @media (min-width: 760px) {
    .driver {
      justify-content: center;
    }
    .car {
      top: 21%;
      height: 56%;
    }
    .tyres {
      justify-content: center;
    }
    .ticket {
      padding-left: 5vw;
    }
    .telemetry h2 {
      font-size: 23vh;
    }
  }
</style>
