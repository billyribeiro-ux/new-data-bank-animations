import { subjects } from "./subjects";
export { subjects };
export const formats = [
  [
    "Field journal",
    "Review",
    "Read the issue",
    "A visual essay on",
    "Build a reading list",
    "reading list",
    "Opening essay|Reading desk|Margin notes|Reading time|Bookmarks|Reading list",
    "Open the reading desk and mark the pieces you want to carry with you.",
    "Each essay pairs a first impression with a closer observation.",
  ],
  [
    "Print shop",
    "Press",
    "Shop prints",
    "A photographic print series about",
    "Choose your prints",
    "print order",
    "Print rack|Paper stock|Frame shop|Size chart|Quantity|Basket",
    "Pick your prints, choose the paper and frame, then download an itemised estimate.",
    "Prices are illustrative. There is no payment or shipping.",
  ],
  [
    "Retreat",
    "House",
    "Plan a stay",
    "A studio retreat devoted to",
    "Design a stay",
    "stay plan",
    "The house|Rooms|Arrival date|Length of stay|Guests|Stay estimate",
    "Choose a room, an arrival date and a length of stay for your personal itinerary.",
    "Your plan is saved on this device. Availability is illustrative.",
  ],
  [
    "Exhibition",
    "Gallery",
    "Visit the show",
    "An exhibition exploring",
    "Curate your visit",
    "gallery guide",
    "Floor plan|Viewing room|Caption archive|Route order|Slow looking|Shortlist",
    "Collect works, arrange their order and choose how long to spend with each.",
    "Use the viewing room to compare the details of three works.",
  ],
  [
    "Workshop",
    "School",
    "Start learning",
    "A practical short course in",
    "Build a study plan",
    "lesson plan",
    "Syllabus|Demonstration|Observation quiz|Exercise|Study pace|Progress",
    "Use the syllabus to mark lessons complete and the exercise to record your own observations.",
    "Study at your own pace. Progress stays in this browser.",
  ],
  [
    "Festival",
    "Week",
    "See the lineup",
    "A three-stage festival of",
    "Make a schedule",
    "festival schedule",
    "Lineup|Stage map|Running order|Day pass|Party size|My schedule",
    "Add sessions to your day, choose a pass and save the running order.",
    "All times follow the programme clock. No ticket is issued.",
  ],
].map(([label, suffix, cta, tag, action, file, steps, how, about]) => ({
  label,
  suffix,
  cta,
  tag,
  action,
  file,
  steps: steps.split("|"),
  how,
  about,
}));
const extra = [
  "Quarterly|Notes|Report|Digest|Index|Pages|Letters|Dispatch|Paper|Review",
  "Editions|Prints|Supply|Objects|Press|Store|Edit|Goods|Works|Studio",
  "House|Lodge|Haven|Suites|Inn|Villa|Rest|Rooms|Club|Guesthouse",
  "Gallery|Museum|Annex|Salon|Space|Pavilion|Archive|Hall|Collection|Show",
  "School|Class|Academy|Lab|Institute|Sessions|Practice|Workshop|Lessons|Course",
  "Live|Days|Week|Forum|Fest|Weekend|Assembly|Day|Gathering|Nights",
].map((x) => x.split("|"));
const routes = [
  "cover intro lead quote spread study rack essay pair wall detail pen spectrum lens poster people time list note pin help review export footer",
  "cover rack spread intro study stock pair frame detail spectrum size lens essay wall people quantity poster note quote pin help review export footer",
  "cover lodge intro spread rooms pair study detail lens wall essay people date nights party spectrum note quote poster pin help review export footer",
  "cover intro floor spread view study labels lens detail essay pair wall order timer people quote spectrum note pin poster help review export footer",
  "cover intro rack demo study detail spread test pair drill spectrum lens wall people pace essay quote poster note pin help review export footer",
  "cover lineup intro stages spread people schedule study wall lens detail pass party pair essay quote poster spectrum note pin help review export footer",
].map((s) => s.split(" "));
const shared: Record<string, string> = {
  cover: "Welcome",
  intro: "The idea",
  spread: "Three studies",
  study: "Close reading",
  pair: "Compare",
  wall: "Contact sheet",
  detail: "Second look",
  spectrum: "Colour study",
  lens: "Magnifier",
  poster: "Motion poster",
  people: "Contributors",
  essay: "Field notes",
  quote: "In their words",
  note: "Notebook",
  pin: "Your picks",
  help: "Questions",
  export: "Take it with you",
  footer: "Directory",
};
export const pad = (n: number) => String(n).padStart(2, "0");
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const sites = subjects.flatMap((field, f) =>
  field.topics.flatMap((topic, j) =>
    formats.map((format, m) => {
      const id = (f * 10 + j) * 6 + m,
        name = topic.name + " " + extra[m][(j + f * 3) % 10];
      const layouts = [
        "spread study pair detail wall lens quote poster spectrum essay people",
        "wall detail lens pair spectrum spread study people quote essay poster",
        "quote people essay study spread lens pair detail spectrum poster wall",
        "poster spectrum lens pair wall detail study essay spread people quote",
        "spectrum pair wall study detail spread lens poster people essay quote",
        "people quote study spread essay wall detail pair spectrum lens poster",
        "lens detail study pair essay spread people poster wall spectrum quote",
        "essay spread study detail lens people wall pair quote spectrum poster",
        "pair study detail spread wall spectrum lens quote essay poster people",
        "detail quote spread study people wall essay lens poster spectrum pair",
      ][j].split(" ");
      const keys = routes[m].map((key) => (layouts.includes(key) ? "" : key));
      let cursor = 0;
      for (let t = 0; t < keys.length; t++) if (!keys[t]) keys[t] = layouts[cursor++];

      let k = 0;
      const chapters = keys.map((type) => ({ type, label: shared[type] ?? format.steps[k++] }));
      const action = keys.findIndex((key) => !shared[key]);
      return {
        field,
        topic,
        format,
        id,
        m,
        j,
        slug: slugify(name),
        name,
        chapters,
        action,
        price: 28 + ((j * 11 + f * 3) % 14) * 4,
        names: [
          ["Mina Lau", "Ren Ito", "Aya Ortega", "Ivo Cole", "Kit Shah", "Luz Ray"][m],
          ["An Ellis", "Kai Reed", "Fia Mar", "Bo Park", "Oli Shaw", "Sol Cruz"][(f + j) % 6],
        ],
        color: field.paper,
        ink: field.ink,
        cut: (f * 7 + j * 3 + m) % 10,
      };
    }),
  ),
);
export type Site = (typeof sites)[number];
export const bySlug = new Map(sites.map((site) => [site.slug, site]));
export function image(site: Site, k = 0) {
  const { field: f, m, j } = site;
  if (f.photo !== "-" && ((k < 4 && j < 5) || (k >= 4 && k < 8 && j >= 5))) {
    if (f.photo === "coast") return "/images/coast.webp";
    return "/images/" + f.photo + ((j + m + k) % 4) + ".webp";
  }
  const count = f.folder === "cinema" ? 200 : f.folder === "pleat" ? 210 : 240;
  return (
    "/" + f.folder + "/" + (f.base + ((j * 17 + m * 37 + k * 11 + f.index * 5) % count)) + ".webp"
  );
}
export const address = (site: Site, part = -1) =>
  "/dispatch/" + site.slug + "/" + (part < 0 ? "" : pad(part + 1) + "/");
export function group(site: Site) {
  const { m, price } = site;
  return site.field.studies.map((study, i) => ({
    ...study,
    price: price + i * 12,
    title: [
      study.title + " essay",
      study.title + " print",
      study.title + " suite",
      study.title + " / " + pad(i + 1),
      "Lesson " + (i + 1) + " · " + study.title,
      ["10:00", "13:30", "17:00"][i] + " · " + study.title,
    ][m],
  }));
}
export function duration(site: Site, i: number) {
  return 4 + ((site.id + 3 * i) % 8);
}
export function adjacent(site: Site, offset: number) {
  return sites[(site.id + offset + sites.length) % sites.length];
}
export function walk(site: Site) {
  const a = site.field.studies;
  return [
    site.format.tag + " " + site.topic.subject + ".",
    site.field.brief,
    ...a.map((x) => x.title + " — " + x.body),
  ];
}
