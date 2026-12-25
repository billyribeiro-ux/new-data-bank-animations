import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const base = "http://127.0.0.1:4480/";
async function run(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(base + "#sites");
  await page.waitForSelector("dialog[open] .posters");
  const posters = page.locator(".posters a");
  assert.equal(await posters.count(), 200);
  const sectors = page.getByLabel("Browse industries");
  for (const name of await sectors.locator("option").allTextContents()) {
    if (name === "All industries") continue;
    await sectors.selectOption({ label: name });
    assert.equal(await posters.count(), 12);
  }
  await sectors.selectOption({ label: "Print" });
  await posters.first().click();
  await page.waitForSelector(".landing [data-painted]");
  await page.waitForTimeout(1050);
  const capture = async () => page.locator(".landing canvas").evaluate((el) => el.toDataURL());
  const first = await capture();
  await page.waitForTimeout(450);
  assert.ok(first !== (await capture()), "hero animation");
  await page.mouse.wheel(0, height * 0.93);
  await page.waitForFunction(() => {
    const n = Number(document.querySelector(".panel").style.getPropertyValue("--distance"));
    return n > 0 && n < 1;
  });
  await page.waitForSelector(".guide:visible");
  await page.waitForFunction(
    () => document.querySelectorAll(".panel")[1].style.getPropertyValue("--offset") === "0",
  );
  await page.keyboard.press("ArrowUp");
  await page.waitForFunction(
    () => document.querySelector(".panel").style.getPropertyValue("--offset") === "0",
  );
  await page.keyboard.press("End");
  await page.waitForSelector(".directory");
  await page.getByRole("button", { name: "Motion ↗" }).click();
  await page.waitForSelector('canvas[data-frame="1056"]');
  await page.getByRole("button", { name: "Adjust", exact: true }).click();
  await page.getByLabel("Sample text").fill("SHIFT");
  await page.getByLabel("Composition").selectOption({ label: "Crossing" });
  await page.getByLabel("Treatment").selectOption({ label: "Flip" });
  await page.getByLabel("Movement").selectOption({ label: "Tornado" });
  await page.waitForSelector('canvas[data-frame="1138"]');
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.keyboard.press("i");
  await page.fill("input[type=search]", "#11056");
  await page.locator(".library-grid button").click();
  await page.waitForSelector('canvas[data-frame="11055"]');
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector('canvas[data-frame="0"]');
  assert.deepEqual(errors, []);
  console.log(
    width,
    "200 links, 14 filters, animated hero and wheel, reverse, footer, variant switch, last study and wrap passed",
  );
}
try {
  await Promise.all([run(390, 844), run(768, 1024), run(1440, 900)]);
} finally {
  await browser.close();
}
