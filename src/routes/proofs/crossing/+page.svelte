<script lang="ts">
  import Folio from "#lib/proofs/Folio.svelte";
  import "./design.css";
  let who = $state(0);
  const names = ["Passenger", "Deckhand", "Captain"];
</script>

<Folio id={8}>
  <section id="s1" aria-label="Prologue" tabindex="-1" class="pin film">
    <div class="stage">
      <div class="photo full q2"></div>
      <small>35 mm / An island story</small>
      <h1>Last<br />Crossing</h1>
      <p>18:42　—　19:16</p>
    </div>
  </section>
  <section id="s2" aria-label="Pier" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:43　/　Pier</div>
    <blockquote>
      {
        ["The ticket was still warm.", "I untied the bow line.", "One red light on the console."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s3" aria-label="Boarding" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:45　/　Boarding</div>
    <blockquote>
      {
        ["I counted the empty benches.", "Two bicycles. No cars.", "I checked the manifest twice."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s4" aria-label="Signal" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:47　/　Signal</div>
    <blockquote>
      {
        ["The horn shook the thermos.", "A gull left the rail.", "We had six minutes of light."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s5" aria-label="Breakwater" tabindex="-1" class="frame">
    <div class="photo full sea q0"></div>
    <div class="clock">REC ●　18:49　/　Breakwater</div>
    <blockquote>
      {
        [
          "My reflection took the next seat.",
          "I rinsed the salt off my hands.",
          "The sea turned the colour of tin.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s6" aria-label="Outer bay" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:51　/　Outer bay</div>
    <blockquote>
      {
        [
          "A town slipped between the window frames.",
          "A canvas strap worked loose.",
          "I brought us round to port.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s7" aria-label="Cabin" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:53　/　Cabin</div>
    <blockquote>
      {
        [
          "I drew a door in the condensation.",
          "I carried coffee up the ladder.",
          "The cup rattled on its saucer.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s8" aria-label="Rain" tabindex="-1" class="frame">
    <div class="photo full sea q0"></div>
    <div class="clock">REC ●　18:55　/　Rain</div>
    <blockquote>
      {
        [
          "The window filled in my drawing.",
          "I went below for oilskins.",
          "The wipers clicked out of time.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s9" aria-label="Midpoint" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:57　/　Midpoint</div>
    <blockquote>
      {
        ["I could see neither shore.", "The radio tapped my hip.", "A white dot crossed our bow."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s10" aria-label="Silence" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　18:59　/　Silence</div>
    <blockquote>
      {["The engine note fell.", "I heard my name.", "I closed the throttle."][who]}
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s11" aria-label="Search" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　19:01　/　Search</div>
    <blockquote>
      {
        [
          "A yellow sleeve pointed out to sea.",
          "I switched on the deck lamp.",
          "I swung the light to starboard.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s12" aria-label="Discovery" tabindex="-1" class="frame">
    <div class="photo full sea q1"></div>
    <div class="clock">REC ●　19:03　/　Discovery</div>
    <blockquote>
      {
        [
          "A white sail, small as a hand.",
          "It was a paper boat.",
          "I thought of the school on the island.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s13" aria-label="Drift" tabindex="-1" class="frame">
    <div class="photo full sea q2"></div>
    <div class="clock">REC ●　19:05　/　Drift</div>
    <blockquote>
      {
        [
          "The boat stayed beside my window.",
          "I found a second one.",
          "The current carried an entire fleet.",
        ][who]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s14" aria-label="Message" tabindex="-1" class="frame">
    <div class="photo full sea q1"></div>
    <div class="clock">REC ●　19:07　/　Message</div>
    <blockquote>
      {
        ["Blue pencil on every bow.", "Someone had written a wish.", "One said come home early."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s15" aria-label="Resume" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　19:09　/　Resume</div>
    <blockquote>
      {
        ["I folded my ticket in half.", "I held the door for her.", "I eased the lever forward."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s16" aria-label="Lanterns" tabindex="-1" class="frame">
    <div class="photo full sea q2"></div>
    <div class="clock">REC ●　19:11　/　Lanterns</div>
    <blockquote>
      {
        ["I put my boat on the rail.", "The wind took it.", "The pier lights came on together."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s17" aria-label="Harbour" tabindex="-1" class="frame">
    <div class={"photo full " + ["q2", "a2 q1", "a2 q2"][who]}></div>
    <div class="clock">REC ●　19:13　/　Harbour</div>
    <blockquote>
      {["A boy was counting from the wall.", "I coiled the line.", "Sixteen minutes late."][who]}
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s18" aria-label="Landing" tabindex="-1" class="frame">
    <div class="photo full sea q3"></div>
    <div class="clock">REC ●　19:15　/　Landing</div>
    <blockquote>
      {
        ["He waved at my empty hands.", "I tied a knot in the rain.", "We were the last boat in."][
          who
        ]
      }
    </blockquote>
    <div class="switcher">
      {#each names as x, k}
        <button aria-pressed={who === k} onclick={() => (who = k)}>{x}</button>
      {/each}
    </div>
  </section>
  <section id="s19" aria-label="Manifest" tabindex="-1" class="last">
    <h2>Ship’s log</h2>
    <p>Channel 03 · 17 entries · {names[who]}</p>
    <a
      href={"/proofs/crossing/#s2"}
      onclick={(e) => {
        if (!location.search) {
          e.preventDefault();
          who = (who + 1) % 3;
          document.getElementById("s2")?.scrollIntoView();
        }
      }}
    >
      Read another account ↑
    </a>
  </section>
  <section id="s20" aria-label="Credits" tabindex="-1" class="last">
    <small>A photographic novella</small>
    <h2>Three witnesses.<br />One crossing.</h2>
    <p>Fictional voices and generated stills. The boats belong to the children.</p>
  </section>
</Folio>
