export const chapters = [
  ["cover", "Cover"],
  ["hub", "The distance"],
  ["proof", "First proof"],
  ["dispatch", "Dispatch"],
  ["course", "The oval"],
  ["riders", "The rivals"],
  ["drive", "Gear table"],
  ["release", "The start"],
  ["break", "Breakaway"],
  ["chase", "The chase"],
  ["bell", "The bell"],
  ["sprint", "Last 200"],
  ["line", "Photo finish"],
  ["result", "The verdict"],
  ["bench", "Workshop"],
  ["roll", "Contact sheet"],
  ["voices", "After the line"],
  ["notes", "Press notes"],
  ["ticket", "Race ticket"],
  ["credits", "Back page"],
] as const;
export type Chapter = (typeof chapters)[number];
export const sectors = [
  [
    "Home straight",
    "0 m",
    "A white stripe across the boards. The sprinters start here, side by side, with a mechanic holding each saddle.",
  ],
  [
    "South bend",
    "62.5 m",
    "The high line costs distance. In exchange, the rider gets a downhill run back to the black line.",
  ],
  [
    "Back straight",
    "125 m",
    "The loudest part of the track is suddenly out of earshot. Listen for a wheel coming up behind.",
  ],
  [
    "North bend",
    "187.5 m",
    "The banking runs out here. Pick a line before the last turn opens, or spend the sprint going sideways.",
  ],
];
export const plates = [
  "The oval track at sunset",
  "Emilio Serra after the race",
  "Five cyclists on the banking",
  "A shoe clipped to a steel crank",
  "The official ringing the bell",
  "A portrait of Luca Bassi",
  "Two helmets in a blur",
  "Front wheels at the finish",
];
export const notes = [
  [
    "About this issue",
    "This is a fictional race report set in Milan in 1978. The riders, Pista Ovest, interviews and times were invented for this edition. The artwork is generated imagery, not archival photography.",
  ],
  [
    "How the clock works",
    "The finish replay is a diagram. Both wheels travel at an illustrative 16.7 metres per second. At that speed twelve milliseconds separates them by about twenty centimetres.",
  ],
  [
    "Reading the negatives",
    "Frames 01–04 belong to the first roll. The race desk added frames 05–08 after the finish. Choose one in the contact sheet to take it with you.",
  ],
  [
    "Corrections",
    "The first proof listed Serra on a 48-tooth chainring. The workshop count was 49. The gear table now opens on 49 × 15.",
  ],
];
export function ticketFile(plate: number, picture: string) {
  const n = String(plate + 1).padStart(2, "0");
  const bars = Array.from(
    { length: 57 },
    (_, i) =>
      '<rect x="' + (36 + i * 8) + '" y="311" width="' + (1 + ((i * 13) % 6)) + '" height="40"/>',
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="400" viewBox="0 0 960 400">
 <rect width="960" height="400" fill="#f8f1d8"/><g fill="#14140f" font-family="Helvetica,Arial,sans-serif"><path fill="#fa4224" d="M698 0H960V400H698z"/>
 <text x="32" y="62" font-size="26" letter-spacing="4">SLIPSTREAM  /  MILANO 1978</text>
 <text x="26" y="183" font-size="98" font-weight="900" letter-spacing="-6">VELODROME</text>
 <text x="34" y="257" font-family="Georgia" font-style="italic" font-size="43">The final lap · 0.012 s</text>
 ${bars}<image x="712" y="10" width="234" height="157" href="${picture}"/>
 <text x="709" y="300" font-size="158" font-weight="900">${n}</text>
 <text x="725" y="351" font-size="24">12 SET 1978</text></g></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
