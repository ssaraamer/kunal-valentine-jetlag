import { test, expect, Page } from "@playwright/test";
import { readFileSync } from "node:fs";

test("field edition • first login to private finale", async ({
  browser,
  baseURL,
  browserName,
}) => {
  const phone = () =>
    browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
  const p = await phone(),
    s = await phone();
  const button = (page: Page, name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).first();
  const tap = async (name: string | RegExp, page = p) =>
    button(page, name).click({ timeout: 10000 });
  const see = async (label: string | RegExp, page = p) =>
    expect(page.getByText(label).first()).toBeVisible({ timeout: 9000 });
  const snap = async (name: string, page = p) => {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => i.decode().catch(() => {})),
      );
      const scene = document.querySelector(".scene");
      if (scene) {
        const im = new Image();
        im.src = getComputedStyle(scene).backgroundImage.slice(5, -2);
        await im.decode();
      }
      window.scrollTo(0, 0);
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    ).toBeTruthy();
    await page.screenshot({
      path: test.info().outputPath(name + ".jpg"),
      quality: 90,
      animations: "disabled",
    });
  };
  for (const page of [p, s]) {
    page.on("dialog", (d) => d.accept());
    await page.goto("/");
    expect((await page.request.get("/api/game")).status()).toBe(401);
    await see("DEMO • PRACTICE ONLY", page);
    if (page === p) await snap("00-ticket");
    await tap(page === p ? "Play as Kunal" : "Sara’s control room", page);
    await see(/Escape from Santa Clara/, page);
  }
  const state = async (page: Page) =>
    (await page.request.get("/api/game")).json();
  const epoch = (await state(p)).epoch;
  const post = (
    page: Page,
    type: string,
    i = 0,
    value = "",
    id = crypto.randomUUID(),
  ) =>
    page.request.post("/api/game", {
      headers: { origin: baseURL!, "x-game": "1" },
      data: { type, i, value, id, epoch },
    });
  expect((await post(p, "finale")).ok()).toBe(false);
  expect((await state(p)).missions[5].prompt).toBe("");
  await expect(p.locator("body")).not.toContainText(/valentine|romantic/i);
  await snap("40-live", s);
  await tap("Prepare", s);
  await snap("41-prepare", s);
  await tap("Print kit", s);
  await expect(s.locator(".kit img")).toHaveCount(6);
  await snap("42-print", s);
  await expect(s.locator(".kit > article")).toHaveCount(7);
  await expect(
    s.locator(".kit > article").filter({ hasText: "Private answers" }),
  ).toHaveCount(0);
  for (const [index, count] of [7, 1, 1, 1].entries()) {
    await s.emulateMedia({ media: "screen" });
    await s.locator(".packet").nth(index).click();
    if (browserName === "chromium") {
      await s.emulateMedia({ media: "print" });
      const pdf = await s.pdf({
        path: test.info().outputPath("packet-" + index + ".pdf"),
        format: "Letter",
      });
      expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(
        count,
      );
    }
  }
  await s.emulateMedia({ media: "screen" });
  await tap("Edit", s);
  await snap("43-edit", s);
  await tap("Live", s);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [430, 932],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await expect(p.locator(".meter")).toBeInViewport();
    await expect(p.locator(".launch")).toHaveCount(1);
    await expect(button(p, "Compare routes")).toBeInViewport();
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  const reward = async (i: number) => {
    await see("Mission clear");
    await snap("2" + i + "-reward");
    await tap(i === 6 ? "Finish the route" : "Next dispatch");
  };
  await snap("01-departure");
  await tap("Compare routes");
  await see("Beat the delay");
  await snap("02-delay");
  const rows = await p.locator(".departures button").allInnerTexts();
  const best = rows
    .map((row, n) => {
      const [ride, park, cost] = row.match(/\d+/g)!.map(Number);
      return { n, cost, time: ride + park * 2 + 10 };
    })
    .filter((r) => r.time <= 80)
    .sort((a, b) => a.cost - b.cost)[0];
  await p.locator(".departures button").nth(best.n).click();
  await tap("Lock in route");
  await reward(1);
  await snap("03-breakfast");
  await tap("Make a prediction");
  await see("Read Sara’s mind");
  await snap("04-guess");
  await tap("Savory");
  await see("Breakfast break");
  await snap("04b-break");
  await tap("Decode the topping");
  for (let n = 0; n < 3; n++) await tap(/Back −1/);
  await snap("05-code");
  await tap("Check topping");
  await reward(2);
  await snap("06-district");
  await tap("Choose a district");
  await see("Pick a lead");
  await tap("Chinatown");
  await snap("07-map");
  await tap("I found it");
  await see("Your field report");
  await snap("07b-report");
  await tap("Read the reports");
  await snap("08-witness");
  await tap(/File 01|FILE 01/i);
  await tap("Check hiding place");
  await see("Show Sara your find");
  await snap("09-review");
  await see(/REVIEW NEEDED/, s);
  await snap("44-verify", s);
  await tap("Approve", s);
  await reward(3);
  await snap("10-lunch");
  await tap("Choose a contract");
  await see("Pick a lunch deal");
  await snap("11-contracts");
  await tap(/The diplomat/);
  await see("Lunch is on Sara");
  await snap("11b-deal");
  await tap("See the menu");
  await tap(/Veggie bao/);
  await tap(/Chili noodles/);
  await snap("12-menu");
  await tap("Serve this pair");
  await reward(4);
  await snap("13-transit");
  await tap("Plan your move");
  await see("Risk or research?");
  await snap("14-powers");
  await tap("Offer documentary curse", s);
  await see("Twist from Sara");
  await tap(/Twist from Sara/);
  await tap("Use immunity");
  await expect(button(p, /Twist from Sara/)).toHaveCount(0);
  await tap(/Codebreaking/);
  await see("Codebreaking active");
  await tap("Read the timetable");
  await snap("15-ferry");
  await tap(/Bay Express/);
  await tap("Choose line");
  await reward(5);
  await snap("16-lookout");
  await tap("Set the compass");
  await see("One last photo");
  await snap("16b-photo");
  await tap("Open the compass");
  await tap("north");
  await snap("17-dial");
  await tap("Seal bearing");
  await reward(6);
  await see("Over to Sara");
  await snap("18-wait");
  await tap("Open travel kit");
  await snap("30-kit");
  await tap("Territory map");
  await snap("35-territories");
  await tap("← Home");
  await tap("Open travel kit");
  await tap("Photo album");
  await snap("36-album");
  await tap("← Home");
  await tap("Open travel kit");
  await tap(/Rules, recap/);
  await snap("37-handbook");
  await tap("← Home");
  await tap("Open travel kit");
  for (const [name, shot] of [
    ["Shop", "31-shop"],
    ["Inventory", "32-inventory"],
    ["Tech tree", "33-tree"],
  ]) {
    await tap(name);
    await snap(shot);
  }
  await tap("← Home");
  await tap("Open travel kit");
  await tap("Wallet");
  await snap("34-wallet");
  if (browserName === "chromium") {
    await p.context().setOffline(true);
    await p.getByLabel("Category").selectOption("2");
    await p.getByLabel("Amount").fill("10.99");
    await tap("Log expense");
    await expect(p.getByRole("status")).toContainText("pending");
    await p.context().setOffline(false);
    await see("$189.01", s);
    await p.reload();
    await see("$189.01");
    const id = crypto.randomUUID();
    await Promise.all([
      post(p, "expense", 2, "2400", id),
      post(p, "expense", 2, "2400", id),
      post(s, "expense", 2, "500"),
    ]);
    expect((await state(s)).expenses.length).toBe(3);
    await p.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await p.context().setOffline(true);
    await p.reload();
    await see(/Offline/);
    await p.context().setOffline(false);
    await see("Over to Sara");
  } else await tap("← Home");
  const file = readFileSync("public/trip/1.jpg");
  const upload = await s.request.post(
    "/api/game?mission=6&caption=San%20Francisco",
    {
      headers: {
        origin: baseURL!,
        "x-game": "1",
        "Content-Type": "image/jpeg",
      },
      data: file,
    },
  );
  expect(upload.ok()).toBeTruthy();
  const url = (await upload.json()).links[0];
  expect((await s.request.get(url)).ok()).toBeTruthy();
  expect((await p.request.get(url)).ok()).toBeFalsy();
  expect((await state(p)).links).toHaveLength(0);
  await tap("Send final dispatch", s);
  await see("Field review");
  await snap("50-review");
  await tap("Open Sara’s envelope");
  await snap("51-reveal");
  await tap("Look back together");
  await snap("52-memories");
  await tap("One last thing");
  await see("My favorite travel partner");
  await snap("53-letter");
  const end = await state(p);
  expect(
    end.missions.every((m: { status: string }) => m.status === "completed"),
  ).toBeTruthy();
  expect(end.xp).toBe(1235);
  expect(end.links.length).toBe(1);
});
