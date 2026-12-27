import { filmAddress } from "../filmAddress";
import { two, inks, product } from "../playbill/catalog";
export { two, inks, product };
const split = (s: string) => s.split("|");
const studies = [
  [
    "Medusa",
    "Drifting light",
    "A transparent bell contracts. A forest of threadlike filaments follows a beat later.",
    "Bell|Pulse|Filaments",
    "Follow the bright seam around the hood.|Watch the lower rim draw inward before each ascent.|Trace the long strands as the current catches up.",
    "Moon|Comb|Crown|Lagoon|Nettle|Ghost",
  ],
  [
    "Echo",
    "Signal landscapes",
    "A single wave passes through a stack of luminous ribbons. Each layer remembers the last.",
    "Carrier|Amplitude|Afterimage",
    "Read the narrow ridge from left to right.|See two waves meet and build a taller peak.|Look through the crest to the last row of ripples.",
    "Chord|Drift|Phase|Noise|Surge|Tone",
  ],
  [
    "Helix",
    "Elastic structures",
    "Twin coils twist around an open axis. The bridges turn almost invisible seen edge on.",
    "Coils|Bridges|Torque",
    "Start at the nearest loop and follow it up.|Watch a ladder emerge between the strands.|Follow the twist as it travels from base to tip.",
    "Spiral|Spindle|Bond|Braid|Spring|Relay",
  ],
  [
    "Veil",
    "Polar curtains",
    "Bands of light spill down a folded curtain. The folds appear to trade places as the view shifts.",
    "Horizon|Fold|Radiance",
    "Find the ribbon at the bottom of the curtain.|Look for the edge where the curtain doubles back.|Watch the light gather at the crossings.",
    "Fjord|Vapor|Thaw|Aurora|Frost|Dusk",
  ],
  [
    "Corolla",
    "Clockwork gardens",
    "Curved ribs fan out from a single point. Every petal opens on a slightly different beat.",
    "Whorl|Petals|Bloom",
    "Count the gaps around the centre.|Follow one petal from its root to the outer rim.|Watch the inner ring unfurl through the outer one.",
    "Iris|Lily|Lotus|Poppy|Aster|Dahlia",
  ],
  [
    "Orrery",
    "Celestial mechanics",
    "Luminous tracers circle an empty centre. The rings tilt past each other in a slow procession.",
    "Orbit|Inclination|Transit",
    "Track the fastest bead around its ring.|Find the ring that looks like a straight line.|Notice the small lights passing through the same part of the sky.",
    "Axis|Transit|Halo|Apogee|Umbra|Eclipse",
  ],
];
const locations = split(
  "Blue|Glass|Amber|Silent|Pearl|Pale|Silver|Cold|Lost|Low|Dark|Gold|Still|Deep|Last|Quiet|Red|White|Soft|Neon|Black|Pure|Slow|Wild",
);
const ends = split("Hour|Current|Arc|Trace|Tide|Air|Rain|Wake|Dust|Light");
export const worlds = studies.map(([name, subject, intro, parts, hints, types], r) => {
  const groups = split(types).flatMap((x) => ["I", "II", "III", "IV"].map((y) => x + " " + y));
  const works = groups.flatMap((family, k) =>
    ends.map((_, v) => {
      const title = locations[(k + r * 5) % 24] + " " + ends[(v + 3 * r) % 10];
      return { title, slug: title.toLowerCase().replace(" ", "-"), family, k, v };
    }),
  );
  const labels = split(
    "Prelude|Study|Structure|Anatomy|Movement|Detail|Palette|Incline|Backdrop|Dust|Density|Key light|Oscillation|Origin|Lens|Surface|Distortion|Shutter|Trajectory|Constellation|Tempo|Scale|Viewpoint|Exposure|Cue one|Cue two|Cue three|Contact sheet|Notes|Shot list|Motion lab|Next study|Next room|Credits",
  );
  labels.splice(3, 3, ...split(parts));
  return {
    name,
    key: name.toLowerCase(),
    subject,
    intro,
    hints: split(hints),
    r,
    groups,
    labels,
    works,
  };
});
export const titles = split(
  "Tint|Incline|Backdrop|Dust|Density|Light|Wave|Start|Lens|Surface|Distortion|Shutter|Trajectory|Swarm|Score",
);
export const keys = split(
  "tint|incline|back|dust|density|light|wave|start|lens|surface|warp|shutter|path|swarm|score",
);
const range = (n: number, i: number) =>
  Array.from({ length: n }, (_, j) => titles[i] + " " + two(j + 1));
export const options = [
  inks.map((c) => c.name),
  ...[20, 20, 20, 32, 54, 108, 18, 12].map((n, i) => range(n, i + 1)),
  split("Mist|Silk|Glass|Satin|Fibre|Copper|Prism|Quartz|Chrome|Pearl"),
  range(12, 10),
  range(10, 11),
  split("Still|Breath|Pendulum|Crane|Orbit|Dolly|Corkscrew|Sweep|Drift|Arc|Figure eight|Tumble"),
  split("Halo|Cluster|Ribbon|Streak|Crown|Stream|Shell|Cloud|Fountain|Disc"),
  range(60, 14),
];
export const { index, read, sample, link, edition, address, perWork, pages } = filmAddress(
  worlds,
  options,
  keys,
  [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 19],
  [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 13],
  "/nocturne/",
);
export type Site = ReturnType<typeof edition>;
