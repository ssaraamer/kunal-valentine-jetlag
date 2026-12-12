import { test, expect, Page } from "@playwright/test";
import { answers } from "../lib/engine";
test("two phones • full trip, reconnect, private media and print", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    }),
    s = await browser.newPage({ baseURL });
  async function click(page: Page, name: string) {
    await page.getByRole("button", { name, exact: true }).first().click();
  }
  for (const [page, code] of [
    [p, "demo-player"],
    [s, "demo-sponsor"],
  ] as const) {
    await page.goto("/");
    expect((await page.request.get("/api/game")).status()).toBe(401);
    await expect(page.getByText(/DEMO • demo/)).toBeVisible();
    if (code === "demo-sponsor") await click(page, "Sara · Set up & print");
    else await click(page, "Kunal · Play the missions");
    await expect(
      page.getByRole("heading", {
        name: "Escape from Santa Clara",
        exact: true,
      }),
    ).toBeVisible();
  }
  await expect(p.getByRole("button", { name: "What to print" })).toHaveCount(0);
  await click(p, "Go to mission 1 →");
  await click(s, "What to print");
  await expect(s.getByText("What do I print?")).toBeVisible();
  await click(s, "← Back to missions");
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
  await click(p, "Wallet");
  await p.context().setOffline(true);
  await p.getByLabel("Amount").fill("10.99");
  await click(p, "Log expense");
  await expect(p.getByRole("status")).toContainText("pending");
  await p.context().setOffline(false);
  await expect(s.getByText("$189.01")).toBeVisible({ timeout: 12000 });
  await p.reload();
  await expect(p.getByText("$189.01")).toBeVisible();
  const id = crypto.randomUUID();
  await Promise.all([
    post(p, "expense", 1, "2400", id),
    post(p, "expense", 1, "2400", id),
    post(s, "expense", 2, "500"),
  ]);
  expect((await state(s)).expenses.length).toBe(3);
  await click(p, "Start mission");
  await expect(p.getByLabel("Puzzle answer")).toBeVisible();
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await p.context().setOffline(true);
  await p.reload();
  await expect(p.getByText(/Offline • Mission 1/)).toBeVisible();
  await p.context().setOffline(false);
  await p.getByLabel("Puzzle answer").fill("C");
  await click(p, "Submit for review");
  await expect(
    s.getByRole("button", { name: "Approve", exact: true }),
  ).toBeVisible({ timeout: 8000 });
  await click(s, "Approve");
  await click(p, "Collect reward");
  await expect(p.getByText("100 XP", { exact: true })).toBeVisible();
  for (let i = 1; i < 6; i++) {
    expect((await post(p, "start", i)).ok()).toBeTruthy();
    if (i === 1 || i === 5) {
      const r = await p.request.post("/api/game?mission=" + i, {
        headers: {
          origin: baseURL!,
          "x-game": "1",
          "Content-Type": "image/png",
        },
        data: await p.screenshot(),
      });
      expect(r.ok()).toBeTruthy();
      const url = (await r.json()).links[0];
      expect((await p.request.get(url)).ok()).toBeTruthy();
      expect((await s.request.get(url)).ok()).toBeFalsy();
    }
    if (i === 3) await post(p, "lunch", i, "1");
    expect((await post(p, "submit", i, answers[i])).ok()).toBeTruthy();
    await post(s, "approve", i);
    expect((await post(p, "collect", i)).ok()).toBeTruthy();
  }
  const secretPhoto = await s.request.post(
    "/api/game?mission=6&caption=surprise",
    {
      headers: { origin: baseURL!, "x-game": "1", "Content-Type": "image/png" },
      data: await s.screenshot(),
    },
  );
  expect(secretPhoto.ok()).toBeTruthy();
  expect((await state(p)).links.length).toBe(2);
  await click(s, "Sponsor controls");
  await click(s, "Unlock finale");
  await expect(p.getByText(/Open performance/)).toBeVisible({ timeout: 9000 });
  expect((await state(p)).links.length).toBe(3);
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
