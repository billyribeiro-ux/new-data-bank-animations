import { additions } from "../../scenes/editions";
import { collections } from "../../scenes/collection";
export const editions = [
  {
    slug: "",
    name: "Casa Lume",
    subject: "Museum of light",
    mark: "◒",
    image: "coast",
    color: "#e7dfcc",
    ink: "#23211d",
    cut: "Aperture",
    chapters: ["The museum", "Light court", "Sea passage", "Reading room", "Plan a visit"],
  },
  {
    slug: "sector",
    name: "Sector 27",
    subject: "Motorsport",
    mark: "//",
    image: "race0",
    color: "#ff4822",
    ink: "#161615",
    cut: "Overtake",
    chapters: ["The driver", "The machine", "Pit wall", "The calendar", "Race pass"],
  },
  {
    slug: "pelagic",
    name: "Pelagic",
    subject: "Marine field guide",
    mark: "≈",
    image: "tide0",
    color: "#baf9f6",
    ink: "#052737",
    cut: "Dive",
    chapters: ["Open ocean", "Drifters", "The shoal", "Gliders", "Field notes"],
  },
  {
    slug: "north",
    name: "Northline",
    subject: "Alpine travel",
    mark: "△",
    image: "snow0",
    color: "#e53224",
    ink: "#ffffff",
    cut: "Traverse",
    chapters: ["The traverse", "Approach", "Ice field", "Base camp", "Packing list"],
  },
  {
    slug: "offset",
    name: "Offset®",
    subject: "Creative studio",
    mark: "✳",
    image: "work0",
    color: "#d8ff3c",
    ink: "#141414",
    cut: "Press",
    chapters: ["The studio", "Identities", "Campaigns", "Objects", "Start a project"],
  },
  {
    slug: "vesper",
    name: "Vesper",
    subject: "Perfume house",
    mark: "✴",
    image: "scent0",
    color: "#ffe9c1",
    ink: "#502513",
    cut: "Leaves",
    chapters: ["The collection", "Top note", "Heart note", "The ritual", "Your selection"],
  },
  {
    slug: "flux",
    name: "Flux Lab",
    subject: "Generative light",
    mark: "◉",
    image: "",
    color: "#ccff78",
    ink: "#0c0a17",
    cut: "Orbit",
    chapters: ["Light studies", "Geometry", "Material", "Movement", "Export artwork"],
  },
  {
    slug: "pace",
    name: "Pace",
    subject: "Travel savings",
    mark: "✳",
    image: "",
    color: "#3829c0",
    ink: "#fff",
    cut: "Stack",
    chapters: ["Meet Pace", "Your destination", "The target", "Weekly rhythm", "Your plan"],
  },
  ...additions,
  ...collections,
] as const;
export type Edition = (typeof editions)[number];
export type Cut = Edition["cut"];
export type Journey = { step: number; progress: number; go: (step: number) => void };
export function address(site: Edition) {
  return site.slug ? "/" + site.slug + "/" : "/";
}
export function saveFile(filename: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export function number(index: number) {
  return String(index + 1).padStart(2, "0");
}
