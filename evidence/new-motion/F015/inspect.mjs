import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const dest = process.env.OUT || "/private/tmp/post015";
mkdirSync(dest, { recursive: true });
const url = (process.env.BASE || "http://127.0.0.1:4519/") + "atlas50/return-address/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const [width, height] = process.argv[2].split("x").map(Number);
  const p = await browser.newPage({ viewport: { width, height } });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => console.log("runtime", e));
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log("console", m.text().slice(0, 1400));
  });
  await p.goto(url);
  console.log("body", (await p.locator("body").innerText()).slice(0, 220));
  await p.waitForSelector(".postal[data-ready]");
  await p.waitForTimeout(100);
  console.log(
    await p.evaluate(() => {
      const c = document.querySelector("canvas");
      return [c.width, c.height, c.dataset.draws, document.querySelector(".postal").className];
    }),
  );
  if (process.env.SECOND)
    await p.evaluate(() => {
      const q = document.querySelector("#s6");
      q.scrollIntoView({ behavior: "instant" });
    });
  if (process.env.SECOND) await p.getByRole("button", { name: /Port Alder/ }).click();
  const stops = process.argv[3]
    ? process.argv[3].split(",").map(Number)
    : Array.from({ length: 20 }, (_, i) => i);
  for (const i of stops) {
    const pos = await p.evaluate(async (i) => {
      const sections = [...document.querySelectorAll(".rail section")];
      const s = sections[Math.floor(i)];
      scrollTo({
        top: scrollY + s.getBoundingClientRect().top + s.getBoundingClientRect().height * (i % 1),
        behavior: "instant",
      });
      for (let j = 0; j < 3; j++) await new Promise(requestAnimationFrame);
      return [
        document.querySelector(".postal").dataset.stop,
        document.querySelector("canvas").dataset.draws,
      ];
    }, i);
    console.log(i, pos.join(" "));
    await p.screenshot({ path: dest + "/" + width + "-" + i + ".jpg", type: "jpeg", quality: 88 });
  }
} finally {
  await browser.close();
}
