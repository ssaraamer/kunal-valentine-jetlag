import { test, expect, Page } from "@playwright/test";
import { answers } from "../lib/engine";
test("two phones • full trip, reconnect, private media and print", async ({
  browser,
  baseURL,
  browserName,
}) => {
  const p = await browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    }),
    s = await browser.newPage({
      baseURL,
      viewport: { width: 375, height: 667 },
      isMobile: true,
      hasTouch: true,
    });
  async function click(page: Page, name: string) {
    await page.getByRole("button", { name, exact: true }).first().click();
  }
  for (const [page, code] of [
    [p, "demo-player"],
    [s, "demo-sponsor"],
  ] as const) {
    await page.goto("/");
    expect((await page.request.get("/api/game")).status()).toBe(401);
    await expect(page.getByText(/DEMO • PRACTICE ONLY/)).toBeVisible();
    if (code === "demo-sponsor") await click(page, "Sara · Set up & print");
    else await click(page, "Kunal · Play the missions");
    await expect(
      page.getByRole("heading", {
        name: /Escape from Santa Clara/,
      }),
    ).toBeVisible();
  }
  await expect(p.getByRole("button", { name: "What to print" })).toHaveCount(0);
  async function fits(page: Page) {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
  ]) {
    await p.setViewportSize({ width, height });
    await s.setViewportSize({ width, height });
    for (const page of [p, s]) await fits(page);
    await expect(p.locator(".resources")).toBeInViewport();
    await expect(p.locator(".boarding .primary")).toHaveCount(1);
    await expect(
      p.getByRole("button", { name: "Start mission" }),
    ).toBeInViewport();
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await s.setViewportSize({ width: 375, height: 667 });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: test.info().outputPath("home.png") });
  await expect(p.getByText(/Solve a route puzzle/)).toBeVisible();
  await click(p, "Start mission");
  const prompt = await p.locator(".prompt").innerText();
  const options = [...prompt.matchAll(/([ABC]) (\d+) min \$(\d+)/g)];
  const choice = options
    .filter((o) => Number(o[2]) + 10 <= 75)
    .sort((a, b) => Number(a[3]) - Number(b[3]))[0][1];
  await expect(p.getByText(/Cross out routes/)).toBeVisible();
  await p.getByLabel("Puzzle answer").fill(choice);
  await click(p, "Submit for review");
  await expect(p.getByText("Waiting for Sara", { exact: true })).toBeVisible();
  await expect(
    s.getByRole("button", { name: "Approve", exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await click(s, "Approve");
  await click(p, "Collect reward");
  await expect(p.getByText("100 XP", { exact: true })).toBeVisible();
  await expect(
    p.getByRole("heading", { name: "Great Bagel Heist", exact: true }),
  ).toBeVisible();
  for (const name of [
    "Map",
    "Shop",
    "Inventory",
    "Tech tree",
    "Wallet",
    "Help",
    "Home",
  ]) {
    await click(p, name);
    await fits(p);
  }
  await click(s, "What to print");
  await expect(s.getByText("What do I print?")).toBeVisible();
  await fits(s);
  await click(s, "Edit");
  await expect(s.getByText("Mission editor")).toBeVisible();
  await fits(s);
  await click(s, "Live");
  p.on("dialog", (d) => d.accept());
  s.on("dialog", (d) => d.accept());
  const state = async (page: Page) =>
    (await page.request.get("/api/game")).json();
  const epoch = (await state(p)).epoch;
  async function post(
    page: Page,
    type: string,
    i = 0,
    value = "",
    id = crypto.randomUUID(),
  ) {
    return page.request.post("/api/game", {
      headers: { origin: baseURL!, "x-game": "1" },
      data: { type, i, value, id, epoch },
    });
  }
  expect((await post(p, "finale")).ok()).toBe(false);
  expect((await state(p)).missions[5].prompt).toBe("");
  if (browserName === "chromium") {
    await click(p, "Wallet");
    await p.context().setOffline(true);
    await p.getByLabel("Category").selectOption("2");
    await p.getByLabel("Amount").fill("10.99");
    await click(p, "Log expense");
    await expect(p.getByRole("status")).toContainText("pending");
    await p.context().setOffline(false);
    await expect(s.getByText("$189.01")).toBeVisible({ timeout: 12000 });
    await p.reload();
    await expect(p.getByText("$189.01")).toBeVisible();
    const id = crypto.randomUUID();
    await Promise.all([
      post(p, "expense", 2, "2400", id),
      post(p, "expense", 2, "2400", id),
      post(s, "expense", 2, "500"),
    ]);
    expect((await state(s)).expenses.length).toBe(3);
    await click(p, "Start mission");
    await expect(p.getByText(/Next • Add/)).toBeVisible();
    await p.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await p.context().setOffline(true);
    await p.reload();
    await expect(p.getByText(/Offline • Mission 2/)).toBeVisible();
    await p.context().setOffline(false);
  }
  for (let i = 1; i < 6; i++) {
    if (i !== 1 || browserName !== "chromium") await click(p, "Start mission");
    if (i === 1 || i === 5) {
      await p.locator("input[type=file]:visible").setInputFiles({
        name: "evidence.png",
        mimeType: "image/png",
        buffer: await p.screenshot(),
      });
      await click(p, "Upload photo");
      await expect(p.getByText(/Photo saved/).first()).toBeVisible();
      const url = (await state(p)).links[0];
      expect((await p.request.get(url)).ok()).toBeTruthy();
      expect((await s.request.get(url)).ok()).toBeFalsy();
    }
    if (i === 3) {
      await p.locator("select[name=target]").selectOption("1");
      await click(p, "Choose target");
    }
    if (i === 1 || i === 3) {
      await p.getByLabel("Meal cost").fill("23.50");
      await click(p, "Save to Wallet");
    }
    if (i === 2) {
      await p.getByText("Need a hint?").click();
      await click(p, "Buy hint • 15 coins");
      await click(p, "Use one saved hint");
      await expect(p.getByText(/Eliminate red/)).toBeVisible();
    }
    await p.getByLabel("Puzzle answer").fill(answers[i]);
    await click(p, "Submit for review");
    await click(s, "Approve");
    await click(p, "Collect reward");
    await fits(p);
  }
  await expect(p.getByText("All envelopes accounted for")).toBeVisible();
  const secretPhoto = await s.request.post(
    "/api/game?mission=6&caption=surprise",
    {
      headers: { origin: baseURL!, "x-game": "1", "Content-Type": "image/png" },
      data: await s.screenshot(),
    },
  );
  expect(secretPhoto.ok()).toBeTruthy();
  expect((await state(p)).links.length).toBe(2);
  await s.getByText("Emergency controls").click();
  await click(s, "Unlock finale");
  await expect(p.getByText(/Open performance/)).toBeVisible({ timeout: 9000 });
  expect((await state(p)).links.length).toBe(3);
  await click(s, "Prepare");
  await click(s, "Print kit");
  await s.emulateMedia({ media: "print" });
  await expect(s.locator(".kit img")).toHaveCount(6);
  await expect(s.locator(".kit > article")).toHaveCount(7);
  await expect(
    s.locator(".kit > article").filter({ hasText: "Private answers" }),
  ).toHaveCount(0);
  for (const [index, count] of [7, 1, 1, 1].entries()) {
    await s.emulateMedia({ media: "screen" });
    await s.locator(".packet").nth(index).click();
    await s.emulateMedia({ media: "print" });
    if (browserName !== "chromium") continue;
    const pdf = await s.pdf({
      path: test.info().outputPath("packet-" + index + ".pdf"),
      format: "Letter",
    });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(
      count,
    );
    if (index === 3)
      await expect(s.locator(".kit > article")).toContainText(
        "Private answers",
      );
  }
  expect((await state(p)).xp).toBe(1205);
});
