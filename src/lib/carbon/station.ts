export const files = [
  {
    name: "Headphones",
    code: "118",
    found: "Under a seat in the buffet car",
    time: "20.14",
    mark: "Cream shell, coiled cord",
    evidence: "The right ear is silent.",
    owner: "Lou Marks",
    claim: "The sound only comes through on the left.",
    destination: "North Quay",
    train: "21.50",
    platform: 3,
  },
  {
    name: "Umbrella",
    code: "119",
    found: "Hooked over the brass rail at the kiosk",
    time: "20.26",
    mark: "Red cloth, wooden handle",
    evidence: "One metal rib is stitched with green thread.",
    owner: "Eve Park",
    claim: "My sister mended one of the spokes in green.",
    destination: "St Agnes",
    train: "22.10",
    platform: 6,
  },
  {
    name: "Camera",
    code: "120",
    found: "On a bench outside the photo booth",
    time: "20.41",
    mark: "Olive case, blank tag",
    evidence: "The frame counter has stopped at eleven.",
    owner: "Kit Bell",
    claim: "The dial sticks just after the tenth picture.",
    destination: "Salt Marsh",
    train: "22.34",
    platform: 4,
  },
];
export const scenes = [
  "Night office",
  "Found objects",
  "Time of arrival",
  "Hidden detail",
  "Inside the machine",
  "Three leaves",
  "Type the record",
  "Read the carbon",
  "Transfer test",
  "Missing reports",
  "Verify the ticket",
  "Last connections",
  "Route the case",
  "Claim slip",
  "End of shift",
];
export const pad = (n: number) => String(n).padStart(2, "0");
export const desk = {
  item: 1,
  pressure: 54,
  line: "",
  claim: -1,
  stamp: false,
  track: 0,
  opened: false,
};
export type RecordData = typeof desk;
export function restore(): RecordData {
  try {
    const data = JSON.parse(sessionStorage.getItem("cc-desk-1") || "null");
    if (
      data &&
      Object.keys(desk).every((k) => typeof data[k] === typeof desk[k as keyof RecordData]) &&
      files[data.item] &&
      Number.isInteger(data.item) &&
      data.pressure >= 0 &&
      data.pressure <= 100 &&
      data.line.length <= 24
    )
      return data;
  } catch {
    /* private browsing */
  }
  return { ...desk };
}
export function watchForms(
  doc: HTMLElement,
  report: (n: number) => void,
  update: (hash: string) => void,
) {
  const sections = [...doc.querySelectorAll("section")];
  let raf = 0,
    last = -1;
  const read = () => {
    raf = 0;
    let i = 0;
    while (
      i + 1 < sections.length &&
      sections[i + 1].getBoundingClientRect().top <= innerHeight * 0.32
    )
      i++;
    if (last !== i) {
      if (last >= 0 && location.hash !== "#s" + (i + 1)) update("#s" + (i + 1));
      last = i;
      report(i + 1);
    }
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(read);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  read();
  return () => {
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
    cancelAnimationFrame(raf);
  };
}
