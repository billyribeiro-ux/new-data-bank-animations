<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  const text = [
    [
      "Station",
      "The hall was empty when we arrived.",
      "A man was selling pears beside the ticket window.",
    ],
    [
      "Clock",
      "We were ten minutes early.",
      "The clock had stopped. The second hand trembled like an insect.",
    ],
    ["Luggage", "My sister carried everything.", "I carried one shoe box. She had the case."],
    ["Tickets", "Two singles for the coast.", "There was a return portion tucked into my glove."],
    [
      "Weather",
      "Rain came down all afternoon.",
      "There is a photograph of us squinting into the sun.",
    ],
    ["Platform", "We waited on the western side.", "I remember the salt wind at our backs."],
    [
      "Goodbye",
      "Nobody saw us off.",
      "Our father was behind the glass. He would never wave in public.",
    ],
    ["Departure", "The train pulled away without a sound.", "A whistle rang in my head for hours."],
    ["Lunch", "We shared an apple.", "Two pears. Still warm from the seller’s coat."],
    ["Tunnel", "It went dark for a minute.", "Long enough to change seats without being seen."],
    ["River", "We crossed the bridge at noon.", "There were men working on the tracks below us."],
    ["Border", "The inspector never came.", "He punched a little star through both tickets."],
    ["Sleep", "She slept most of the way.", "I kept my eyes shut so she could cry."],
    ["Arrival", "The sea was the first thing we saw.", "A row of white sheets on a laundry line."],
    ["Address", "We knew where we were going.", "The address was written in pencil on my palm."],
    [
      "Room",
      "The landlady gave us her best room.",
      "We could see a slice of sea through the keyhole.",
    ],
  ];
  let choices = $state(Array<boolean>(16).fill(false));
  let count = $derived(choices.filter(Boolean).length);
</script>

<Folio id={12}>
  <section id="s1" aria-label="Cover" tabindex="-1" class="pin intro">
    <div class="stage">
      <small>Footnote Press　—　A disputed memoir</small>
      <h1>Errata<span>*</span></h1>
      <i>Two sisters,<br />one train.</i><b>01 / 16</b>
    </div>
  </section>
  <section id="s2" aria-label="Editor" tabindex="-1" class="editor">
    <h2>Who gets the last word?</h2>
    <p>
      Anna wrote the journey. Rose wrote in the margins. Select a red note to replace Anna’s
      sentence. Select it again to restore the original.
    </p>
  </section>
  <section id="s3" aria-label="Station" tabindex="-1" class="page">
    <small>§ 1　 {text[0][0]}</small>
    <h2 class={{ strike: choices[0] }}>{text[0][1]}</h2>
    <button aria-pressed={choices[0]} onclick={() => (choices[0] = !choices[0])}>
      <b>{choices[0] ? "✓ Adopted" : "* Rose"}</b> {text[0][2]}
    </button>
  </section>
  <section id="s4" aria-label="Clock" tabindex="-1" class="page">
    <small>§ 2　 {text[1][0]}</small>
    <h2 class={{ strike: choices[1] }}>{text[1][1]}</h2>
    <button aria-pressed={choices[1]} onclick={() => (choices[1] = !choices[1])}>
      <b>{choices[1] ? "✓ Adopted" : "* Rose"}</b> {text[1][2]}
    </button>
  </section>
  <section id="s5" aria-label="Luggage" tabindex="-1" class="page">
    <small>§ 3　 {text[2][0]}</small>
    <h2 class={{ strike: choices[2] }}>{text[2][1]}</h2>
    <button aria-pressed={choices[2]} onclick={() => (choices[2] = !choices[2])}>
      <b>{choices[2] ? "✓ Adopted" : "* Rose"}</b> {text[2][2]}
    </button>
  </section>
  <section id="s6" aria-label="Tickets" tabindex="-1" class="page">
    <small>§ 4　 {text[3][0]}</small>
    <h2 class={{ strike: choices[3] }}>{text[3][1]}</h2>
    <button aria-pressed={choices[3]} onclick={() => (choices[3] = !choices[3])}>
      <b>{choices[3] ? "✓ Adopted" : "* Rose"}</b> {text[3][2]}
    </button>
  </section>
  <section id="s7" aria-label="Weather" tabindex="-1" class="page">
    <small>§ 5　 {text[4][0]}</small>
    <h2 class={{ strike: choices[4] }}>{text[4][1]}</h2>
    <button aria-pressed={choices[4]} onclick={() => (choices[4] = !choices[4])}>
      <b>{choices[4] ? "✓ Adopted" : "* Rose"}</b> {text[4][2]}
    </button>
  </section>
  <section id="s8" aria-label="Platform" tabindex="-1" class="page">
    <small>§ 6　 {text[5][0]}</small>
    <h2 class={{ strike: choices[5] }}>{text[5][1]}</h2>
    <button aria-pressed={choices[5]} onclick={() => (choices[5] = !choices[5])}>
      <b>{choices[5] ? "✓ Adopted" : "* Rose"}</b> {text[5][2]}
    </button>
  </section>
  <section id="s9" aria-label="Goodbye" tabindex="-1" class="page">
    <small>§ 7　 {text[6][0]}</small>
    <h2 class={{ strike: choices[6] }}>{text[6][1]}</h2>
    <button aria-pressed={choices[6]} onclick={() => (choices[6] = !choices[6])}>
      <b>{choices[6] ? "✓ Adopted" : "* Rose"}</b> {text[6][2]}
    </button>
  </section>
  <section id="s10" aria-label="Departure" tabindex="-1" class="page">
    <small>§ 8　 {text[7][0]}</small>
    <h2 class={{ strike: choices[7] }}>{text[7][1]}</h2>
    <button aria-pressed={choices[7]} onclick={() => (choices[7] = !choices[7])}>
      <b>{choices[7] ? "✓ Adopted" : "* Rose"}</b> {text[7][2]}
    </button>
  </section>
  <section id="s11" aria-label="Lunch" tabindex="-1" class="page">
    <small>§ 9　 {text[8][0]}</small>
    <h2 class={{ strike: choices[8] }}>{text[8][1]}</h2>
    <button aria-pressed={choices[8]} onclick={() => (choices[8] = !choices[8])}>
      <b>{choices[8] ? "✓ Adopted" : "* Rose"}</b> {text[8][2]}
    </button>
  </section>
  <section id="s12" aria-label="Tunnel" tabindex="-1" class="page">
    <small>§ 10　 {text[9][0]}</small>
    <h2 class={{ strike: choices[9] }}>{text[9][1]}</h2>
    <button aria-pressed={choices[9]} onclick={() => (choices[9] = !choices[9])}>
      <b>{choices[9] ? "✓ Adopted" : "* Rose"}</b> {text[9][2]}
    </button>
  </section>
  <section id="s13" aria-label="River" tabindex="-1" class="page">
    <small>§ 11　 {text[10][0]}</small>
    <h2 class={{ strike: choices[10] }}>{text[10][1]}</h2>
    <button aria-pressed={choices[10]} onclick={() => (choices[10] = !choices[10])}>
      <b>{choices[10] ? "✓ Adopted" : "* Rose"}</b> {text[10][2]}
    </button>
  </section>
  <section id="s14" aria-label="Border" tabindex="-1" class="page">
    <small>§ 12　 {text[11][0]}</small>
    <h2 class={{ strike: choices[11] }}>{text[11][1]}</h2>
    <button aria-pressed={choices[11]} onclick={() => (choices[11] = !choices[11])}>
      <b>{choices[11] ? "✓ Adopted" : "* Rose"}</b> {text[11][2]}
    </button>
  </section>
  <section id="s15" aria-label="Sleep" tabindex="-1" class="page">
    <small>§ 13　 {text[12][0]}</small>
    <h2 class={{ strike: choices[12] }}>{text[12][1]}</h2>
    <button aria-pressed={choices[12]} onclick={() => (choices[12] = !choices[12])}>
      <b>{choices[12] ? "✓ Adopted" : "* Rose"}</b> {text[12][2]}
    </button>
  </section>
  <section id="s16" aria-label="Arrival" tabindex="-1" class="page">
    <small>§ 14　 {text[13][0]}</small>
    <h2 class={{ strike: choices[13] }}>{text[13][1]}</h2>
    <button aria-pressed={choices[13]} onclick={() => (choices[13] = !choices[13])}>
      <b>{choices[13] ? "✓ Adopted" : "* Rose"}</b> {text[13][2]}
    </button>
  </section>
  <section id="s17" aria-label="Address" tabindex="-1" class="page">
    <small>§ 15　 {text[14][0]}</small>
    <h2 class={{ strike: choices[14] }}>{text[14][1]}</h2>
    <button aria-pressed={choices[14]} onclick={() => (choices[14] = !choices[14])}>
      <b>{choices[14] ? "✓ Adopted" : "* Rose"}</b> {text[14][2]}
    </button>
  </section>
  <section id="s18" aria-label="Room" tabindex="-1" class="page">
    <small>§ 16　 {text[15][0]}</small>
    <h2 class={{ strike: choices[15] }}>{text[15][1]}</h2>
    <button aria-pressed={choices[15]} onclick={() => (choices[15] = !choices[15])}>
      <b>{choices[15] ? "✓ Adopted" : "* Rose"}</b> {text[15][2]}
    </button>
  </section>
  <section id="s19" aria-label="Reading copy" tabindex="-1" class="editor">
    <small>Your reading copy · {count} amendments</small>
    <p>{text.map((row, i) => row[choices[i] ? 2 : 1]).join(" ")}</p>
  </section>
  <section id="s20" aria-label="Imprint" tabindex="-1" class="editor">
    <h2>Signed by {count === 0 ? "Anna" : count === 16 ? "Rose" : "both"}.</h2>
    <a
      class="act"
      download="errata.txt"
      href={
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(text.map((row, i) => row[choices[i] ? 2 : 1]).join(" "))
      }
    >
      Export your text ↓
    </a><button class="act" onclick={() => (choices = choices.map(() => false))}>
      Restore original
    </button>
  </section>
</Folio>
