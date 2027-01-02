export const titles = [
  "House lights",
  "Your rehearsal",
  "Running order",
  "The company",
  "Taping up",
  "The floor",
  "Costume rail",
  "Lighting call",
  "The handover",
  "Partner notes",
  "At the piano",
  "Standby",
  "The Current",
  "Seven entrances",
  "Final curtain",
  "House credits",
  "The way in",
  "Your notes",
  "Seat stub",
  "After hours",
];
export const parts = [
  {
    title: "Salt",
    kind: "Solo",
    zone: "Front stalls",
    art: "solo",
    call: "18.30",
    cast: "Inez Vale",
    lens: "From the floor, watch the hem lift before her heel leaves the boards.",
    note: "On the first turn she picks a face in the stalls. Her eyes return to that point before her shoulders do.",
    alt: "Inez, in pleated ivory, leans back under a shaft of amber light.",
  },
  {
    title: "Red Thread",
    kind: "Duet",
    zone: "Rear stalls",
    art: "duet",
    call: "18.42",
    cast: "Mira Yun & Teo Ames",
    lens: "Two bodies lean away from a single point of contact. Watch the hand beneath her ribs.",
    note: "The catch has to feel late. Teo waits until Mira has stopped supporting her own weight before he steps in.",
    alt: "Two dancers dressed in black share a deep supported bend against a red curtain.",
  },
  {
    title: "The Current",
    kind: "Ensemble",
    zone: "Dress circle",
    art: "ensemble",
    call: "18.56",
    cast: "The Sable Seven",
    lens: "Up here the gaps between seven dancers form a second, shifting line.",
    note: "The ripple starts at the apron. The next dancer moves only when the previous hand passes shoulder height.",
    alt: "Seven dancers reach in a diagonal across a dark stage seen from the balcony.",
  },
];
export const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "J"];
export const seats = rows.flatMap((row, r) =>
  Array.from({ length: 10 }, (_, i) => ({
    id: row + (i + 1),
    r,
    i,
    act: Math.floor(r / 3),
    taken: [
      1, 3, 9, 12, 17, 20, 23, 26, 31, 32, 39, 45, 51, 56, 57, 65, 68, 70, 72, 78, 83, 84,
    ].includes(r * 10 + i),
  })),
);
export const pad = (v: number) => String(v).padStart(2, "0");
export const path = (name: string) => "/atlas50/theatre/" + name + ".webp";

export function saveTicket(chair: (typeof seats)[number]) {
  const piece = parts[chair.act];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="536" viewBox="0 0 1200 536">
    <rect width="1200" height="536" fill="#1d0c11"/>
    <rect x="22" y="22" width="1156" height="492" rx="10" fill="#ffdfc6"/>
    <path d="M865 22V514M65 122H824M65 385H824" stroke="#410f1e" stroke-width="2" stroke-dasharray="6 5"/>
    <g fill="#410f1e" font-family="Georgia,serif">
      <text x="68" y="88" font-size="32" letter-spacing="3">THE SABLE THEATRE</text>
      <text x="68" y="255" font-size="110" font-style="italic">Dress Circle</text>
      <text x="68" y="345" font-size="60">${piece.title} · ${piece.kind}</text>
      <text x="1020" y="138" font-size="29" text-anchor="middle">SEAT</text>
      <text x="1020" y="321" font-size="135" text-anchor="middle">${chair.id}</text>
      <text x="1020" y="390" font-size="30" text-anchor="middle">${piece.zone}</text>
      <text x="68" y="459" font-size="26">Open rehearsal · ${piece.call} · Souvenir only · No admission</text>
    </g></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sable-" + chair.id + ".svg";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
