<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  import "@fontsource-variable/roboto-flex/full.css";
  let width = $state(115),
    weight = $state(740),
    space = $state(-3),
    leading = $state(105),
    phrase = $state("Even the rain\nreads between\nthe lines."),
    invert = $state(false);
  const spec = $derived('"wdth" ' + width + ', "wght" ' + weight);
</script>

<Folio id={6}>
  <section id="s1" aria-label="Title" tabindex="-1" class="pin ruler">
    <div class="stage">
      <small>NM® &nbsp; An open type workshop</small>
      <h1>Narrow<br />Measure</h1>
      <b>01—20　↘</b>
    </div>
  </section>
  <section id="s2" aria-label="Uppercase" tabindex="-1" class="sample">
    <small>Uppercase</small><b style:--shift="-1">ABCDEF</b>
  </section>
  <section id="s3" aria-label="Lowercase" tabindex="-1" class="sample">
    <small>Lowercase</small><b style:--shift="1">abcdefg</b>
  </section>
  <section id="s4" aria-label="Figures" tabindex="-1" class="sample">
    <small>Figures</small><b style:--shift="-1">012345</b>
  </section>
  <section id="s5" aria-label="Symbols" tabindex="-1" class="sample">
    <small>Symbols</small><b style:--shift="1">&?;!@</b>
  </section>
  <section id="s6" aria-label="Ligatures" tabindex="-1" class="sample">
    <small>Ligatures</small><b style:--shift="-1">fl fi ff</b>
  </section>
  <section id="s7" aria-label="Counters" tabindex="-1" class="sample">
    <small>Counters</small><b style:--shift="1">OpeQ</b>
  </section>
  <section id="s8" aria-label="Width" tabindex="-1" class="set">
    <label>Width / {width}<input type="range" min="35" max="151" bind:value={width} /></label>
    <div
      style:font-variation-settings={spec}
      style:letter-spacing={space / 100 + "em"}
      style:line-height={leading / 100}
    >
      Wide
    </div>
  </section>
  <section id="s9" aria-label="Weight" tabindex="-1" class="set">
    <label>Weight / {weight}<input type="range" min="100" max="990" bind:value={weight} /></label>
    <div
      style:font-variation-settings={spec}
      style:letter-spacing={space / 100 + "em"}
      style:line-height={leading / 100}
    >
      Grain
    </div>
  </section>
  <section id="s10" aria-label="Tracking" tabindex="-1" class="set">
    <label>Tracking / {space}<input type="range" min="-8" max="18" bind:value={space} /></label>
    <div
      style:font-variation-settings={spec}
      style:letter-spacing={space / 100 + "em"}
      style:line-height={leading / 100}
    >
      AIR
    </div>
  </section>
  <section id="s11" aria-label="Leading" tabindex="-1" class="set">
    <label>Leading / {leading}<input type="range" min="85" max="170" bind:value={leading} /></label>
    <div
      style:font-variation-settings={spec}
      style:letter-spacing={space / 100 + "em"}
      style:line-height={leading / 100}
    >
      Cut<br />up
    </div>
  </section>
  <section id="s12" aria-label="Copy" tabindex="-1" class="copy">
    <small>Write a short poem</small><textarea
      aria-label="Poem"
      rows="4"
      maxlength="84"
      bind:value={phrase}
    ></textarea>
  </section>
  <section id="s13" aria-label="Polarity" tabindex="-1" class="copy">
    <button class="act" onclick={() => (invert = !invert)}>Flip paper / ink ◐</button>
    <p>{invert ? "Paper on black" : "Black on paper"}</p>
  </section>
  <section id="s14" aria-label="Typeset" tabindex="-1" class="pin proof">
    <div class="stage">
      <div style:background={invert ? "black" : "#eee"} style:color={invert ? "white" : "black"}>
        <p
          style:font-variation-settings={spec}
          style:letter-spacing={space / 100 + "em"}
          style:line-height={leading / 100}
        >
          {phrase}
        </p>
      </div>
    </div>
  </section>
  <section id="s15" aria-label="Rag" tabindex="-1" class="manual">
    <small>Rag</small>
    <h2>Where do your lines end?</h2>
    <p>The shortest line can make a long silence.</p>
  </section>
  <section id="s16" aria-label="Stress" tabindex="-1" class="manual">
    <small>Stress</small>
    <h2>Lean into one word.</h2>
    <p>Put the heaviest sound on a line by itself.</p>
  </section>
  <section id="s17" aria-label="Spacing" tabindex="-1" class="manual">
    <small>Spacing</small>
    <h2>Hold two letters apart.</h2>
    <p>Try a wider space before a word you want to slow down.</p>
  </section>
  <section id="s18" aria-label="Rhythm" tabindex="-1" class="manual">
    <small>Rhythm</small>
    <h2>Repeat a shape.</h2>
    <p>Compare the open mouths of e and c.</p>
  </section>
  <section id="s19" aria-label="Typeface" tabindex="-1" class="manual">
    <small>Typeface</small>
    <h2>Roboto Flex</h2>
    <p>This proof uses a variable font. Width and weight can change independently.</p>
  </section>
  <section id="s20" aria-label="Export" tabindex="-1" class="copy">
    <h2>Keep the setting.</h2>
    <a
      class="act"
      download="specimen.txt"
      href={
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          phrase + "\n\nRoboto Flex · " + spec + " · tracking " + space + " · leading " + leading,
        )
      }
    >
      Export poem + values ↓
    </a>
  </section>
</Folio>
