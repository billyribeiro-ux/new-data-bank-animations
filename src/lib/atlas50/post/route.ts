export const stops = ["Number six", "Night desk", "Exchange", "Hangar", "Airfield"];
export const destinations = [
  {
    name: "Muir Island",
    street: "The Lighthouse",
    code: "MI 08",
    bay: "A",
    time: "05:10",
    service: "Island post",
  },
  {
    name: "Port Alder",
    street: "17 Orchard Row",
    code: "PA 41",
    bay: "B",
    time: "05:35",
    service: "Coastal post",
  },
];
export const pad = (i: number) => String(i).padStart(2, "0");
export const stage = (i: number) => (i < 4 ? 0 : i < 9 ? 1 : i < 13 ? 2 : i < 16 ? 3 : 4);
export function chapters(route: number) {
  const d = destinations[route];
  const data: [string, string, number][] = [
    ["Return Address", "A letter for an empty house. Trace its journey back to the writer.", 58],
    ["Number six", "The last tenant left in June. The postman still comes every Tuesday.", 39],
    [
      "Back through the brass",
      "The spring flap lifts. The paper slips flat against the brass.",
      55,
    ],
    ["The narrowest point", "A finger’s width of daylight separates the hinges from the sill.", 48],
    ["The night clerk", "On the other side, every undelivered letter lands on the same desk.", 60],
    [
      "Two addresses",
      "Mara keeps a room by the sea and another above the orchard. Where should we send it?",
      92,
    ],
    [
      "Return to sender",
      "One strike of the stamp cancels Number Six. The new address stays in blue.",
      66,
    ],
    [
      "The register",
      "The clerk files the letter under " + d.code + ". Follow the brass label above the rack.",
      62,
    ],
    ["Box " + d.bay, "At the back of the pigeonhole, a short drop feeds the exchange.", 43],
    ["The exchange", "The midnight train has unloaded. Our letter joins the morning sort.", 92],
    ["Against the grain", "Steel rollers pull the returns away from the incoming parcels.", 62],
    [
      "The junction",
      "The " +
        (route ? "right" : "left") +
        " belt takes mail for " +
        d.name +
        ". Parcels cross on the bridge above.",
      65,
    ],
    [
      "Up to the gallery",
      "Heavy parcels stay below. The light mail climbs to the flight floor.",
      69,
    ],
    [
      "The iron bridge",
      "A narrow gantry carries the last of the night’s post into the hangar.",
      55,
    ],
    [
      "Before first light",
      "The dispatch clock runs five minutes fast. No pilot ever had to wait for a letter.",
      58,
    ],
    [
      "Bay " + d.bay,
      d.service + " closes at " + d.time + ". The last cart rolls out to the apron.",
      78,
    ],
    ["First light", "The doors face east. Beyond them the runway lamps are still burning.", 68],
    ["By air", "A single propeller carries the post across the water to " + d.name + ".", 62],
    [
      "The takeoff run",
      "The wheels turn faster. By the time the postman reaches Number Six, the mail will be airborne.",
      68,
    ],
    [
      "Homeward bound",
      "For Mara Vale, " + d.street + ", " + d.name + ". Save a record of the return.",
      100,
    ],
  ];
  return data.map(([title, body, span]) => ({ title, body, span }));
}
export function receipt(route: number) {
  const d = destinations[route];
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 460" width="720" height="460">
 <rect width="100%" height="100%" fill="#f9eeda"/>
 <g font-family="monospace" fill="#163942" font-size="20"><path d="M34 36H686M34 420H686" stroke="#b83623" stroke-width="10" stroke-dasharray="26 14"/>
 <text x="38" y="89">NIGHT MAIL   /   RETURN No. 015</text><text x="680" y="89" text-anchor="end">TUESDAY</text>
 <path d="M36 119H684M36 335H684" stroke="#163942" stroke-dasharray="3 3"/>
 <text x="38" y="202" font-size="67" font-family="Georgia,serif" font-style="italic">Mara Vale</text><text x="40" y="255">${d.street}</text><text x="40" y="289">${d.name} · ${d.code}</text>
 <g transform="translate(563 226)rotate(-10)" stroke="#b83623" fill="none"><circle r="84" stroke-width="4"/><circle r="75"/><path d="M-72 -18H72M-72 18H72"/><g stroke="none" fill="#b83623" text-anchor="middle"><text y="-36">VIA AIR</text><text y="8">BAY ${d.bay}</text><text y="52">${d.time}</text></g></g>
 <text x="38" y="386">RETURN ADDRESS</text><text x="680" y="386" text-anchor="end">SOUVENIR · NO POSTAL VALUE</text></g></svg>`)
  );
}
