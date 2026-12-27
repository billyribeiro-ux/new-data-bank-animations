import { model, print } from "./vista-model.mjs";
import { zipSync, strToU8 } from "fflate";
import fs from "node:fs";
const { kinetic } = await import("../src/lib/vista/kinetic.ts");
const { features, link, fresh, score } = model;
const root = "http://127.0.0.1:4498/vista/";
const files = {};
const cards = features.map((s) => {
  const path = s.slug + ".svg";
  files[path] = strToU8(kinetic(s, print(s, fresh(s))));
  return (
    '<article><a href="' +
    path +
    '"><img src="' +
    path +
    '" alt="' +
    s.studio.product +
    '"><h2>' +
    s.name +
    " ↗</h2></a><p>" +
    s.topic.subject +
    " · " +
    s.studio.product +
    '</p><a download href="' +
    path +
    '">Save loop ↓</a></article>'
  );
});
const html =
  '<!DOCTYPE html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Vista — Moving prints</title><style>body{background:#f8f6f0;color:#191a16;margin:4vw;font:15px/1.5 system-ui}h1{font:normal clamp(56px,10vw,165px)/.95 Georgia;letter-spacing:-.08em;margin:.38em 0}h2{margin:12px 0 0;letter-spacing:-.05em;font-size:22px}p{margin:.15em 0 .7em}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:36px 16px}a{color:inherit;text-underline-offset:4px}a:first-child{text-decoration:none}img{width:100%;display:block;aspect-ratio:1}a:hover h2{text-decoration:underline}</style></head><body><b>✳ Vista &nbsp; / &nbsp; 14 studios</b><h1>Moving prints.</h1><main>' +
  cards.join("") +
  "</main></body></html>";
files["index.html"] = strToU8(html);
fs.writeFileSync(
  "evidence/vista-prints.zip",
  zipSync(files, { mtime: new Date(2026, 11, 27, 12), level: 8 }),
);
const intro = `# Vista

[Open the gallery](http://127.0.0.1:4498/vista/) · [14 moving prints](evidence/vista-prints.zip) · [Site directory](evidence/vista-sites.zip) · [Section CSV, compressed](http://127.0.0.1:4496/vista-sections.csv.gz) · [Offline gallery](http://127.0.0.1:4496/vista.zip)

[![Vista gallery with Hollow Dawn Atlas](evidence/vista-index.jpg)](http://127.0.0.1:4498/vista/)

## Pick a studio

Use the wheel, swipe, or use the arrow keys to change scenes. **Chapters** lets you jump to the workshop, turn off motion or slow it down. Adjust the three controls to draw your own design. Choose paper, ink and orientation, then save the still SVG, an animated SVG or your settings and notes at **Download**. The illustrations are creative studies. The maps, plans and charts contain no survey data.

Use **Solo** to open one section, or **Full site** to return at that point. In the gallery, choose a section type or open a site's section list. Star any chapters, then choose **Saved** to play them in selection order or export the links. Choices stay in the current browser where local storage is available. For links you can share with another device, serve the project on an address both devices can reach.

| Studio | Field | Chapters | Interactive workshop | Standalone artwork |
| --- | --- | ---: | --- | --- |
`;
const rows = features
  .map((s) => {
    const url = root + link(s),
      work = root + link(s, score(s).indexOf("param0")),
      proof = root + link(s, s.length - 2, true);
    return (
      "| [" +
      s.name +
      "](" +
      url +
      ") | " +
      s.field.field +
      " | " +
      s.length +
      " | [" +
      s.studio.cta +
      "](" +
      work +
      ") | [" +
      s.studio.product +
      "](" +
      proof +
      ") |"
    );
  })
  .join("\n");
const guide = `
## How to read the inventory

The [previous directory](evidence/dispatch-audit.json) at commit \`19cbee89\` contained 2,000 named sites and 45,136 section positions. Vista adds 98,000 named procedural editions with 3,332,000 positions. Together these directories contain **100,000 named sites and 3,377,136 section positions**. Other animation collections are counted separately.

Each of 350 subjects in 35 fields has 14 studio formats and 20 art directions. Each format has its own cover, artwork generator, three controls and motion loop. The editions reuse the same player, 40 section roles, written material and 6,467 local images. Each edition has 28, 30, 32, 34, 36, 38 or 40 chapters. Each length occurs 14,000 times. Hash links let the player resolve every chapter without storing millions of HTML files.

- [Inventory](evidence/vista-audit.json) checks all names, section orders, URL round trips, art references and default prints. It counts 97,782 distinct default SVG bodies with titles removed.
- [Svelte render audit](evidence/vista-render.json) renders all 3,332,000 chapters with initial settings. They produce 2,151,894 distinct HTML bodies. One change to text or an image can yield another hash. These counts measure markup variation.
- [Browser walkthrough](evidence/vista-browser.json) covers 476 chapters, all 40 roles and 42 controls across the 14 featured studios. Seven sites use a phone viewport and seven use a desktop viewport.
- [Wheel timing](evidence/vista-motion.json) checks the first transition in each featured studio with motion enabled. The browser walkthrough uses reduced motion for navigation.
- [Offline check](evidence/vista-offline.json) tests the [portable build](evidence/vista-export.json), downloads motion files and opens them individually with networking disabled. System reduced motion pauses the loops.

## Local use

For development, run \`pnpm exec vp dev --host 127.0.0.1 --port 4494\` and open [the SvelteKit page](http://127.0.0.1:4494/vista/). To use the portable gallery, extract the whole ZIP and open \`vista/index.html\`. For the small moving-print pack, extract and open \`index.html\`. The CSV files point to local port 4498. A spreadsheet may truncate the 3.3 million section rows. Use a streaming CSV reader to process the complete file.

The standalone exporter compiles the Svelte player and copies each referenced asset only if missing. The full gallery and compressed section table are generated under the ignored build directory. Running the project's full static build can replace that directory. Regenerate the exports after rebuilding.

\`\`\`sh
node evidence/vista-audit.mjs
node evidence/vista-render.mjs
node evidence/vista-export.mjs
node evidence/vista-prints.mjs
node evidence/vista-offline.mjs
python3 -m http.server 4498 --bind 127.0.0.1 --directory build
\`\`\`

In another terminal, use the following checks with Chrome installed. The optional second server provides the download links above.

\`\`\`sh
node evidence/vista-browser.mjs
node evidence/vista-motion.mjs
pnpm exec vp fmt VISTA.md evidence/vista-*.json
pnpm exec vp check
pnpm exec tsc --noEmit
pnpm exec vp test run
python3 -m http.server 4496 --bind 127.0.0.1 --directory build/offline
\`\`\`
`;
fs.writeFileSync("VISTA.md", intro + rows + "\n" + guide);
