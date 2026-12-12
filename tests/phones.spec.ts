import { test, expect, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
test("0214 · two independent phones through the transmission", async ({
  browser,
  baseURL,
  browserName,
}) => {
  test.setTimeout(220000);
  const phone = () =>
    browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
  const p = await phone(),
    s = await phone();
  const errors: string[] = [];
  for (const page of [p, s]) {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => d.accept());
    await page.goto("/");
    await expect(page.getByText("DEMO • PRACTICE ONLY")).toBeVisible();
    expect((await page.request.get("/api/game")).status()).toBe(401);
  }
  const click = (name: string | RegExp, page = p) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .first()
      .click({ timeout: 10000 });
  const see = (text: string, page = p) =>
    expect(page.getByText(text, { exact: false }).first()).toBeVisible({
      timeout: 9500,
    });
  const fill = (label: string, value: string, page = p) =>
    page.getByLabel(label).first().fill(value);
  const snap = async (name: string, page = p) => {
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
      const x = document.querySelector(".panorama");
      if (x) {
        const im = new Image();
        im.src = getComputedStyle(x)
          .backgroundImage.split('url("')[1]
          .split('"')[0];
        await im.decode();
      }
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    ).toBeTruthy();
    await page.screenshot({
      path: test.info().outputPath(name + ".jpg"),
      animations: "disabled",
      quality: 87,
    });
  };
  const state = async (page = p) =>
    (await page.request.get("/api/game")).json();
  const stage = async (a: string, page = p) =>
    expect
      .poll(async () => (await state(page)).trip.stage, { timeout: 6000 })
      .toBe(a);
  await snap("00-pass");
  await click("Play as Kunal");
  await click("Sara’s control room", s);
  await see("See strategies");
  await see("Start clock", s);
  await snap("01-welcome");
  await snap("60-live", s);
  for (const width of [320, 375, 430, 390]) {
    await p.setViewportSize({ width, height: 844 });
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await click("Prepare", s);
  await snap("61-prep", s);
  await s.getByText("Cut & pack").click();
  await snap("62-print", s);
  const folder = process.env.KIT_LOCAL;
  if (folder) {
    for (const [index, kind] of ["fragments", "sponsor", "player"].entries()) {
      const input = s.getByLabel(kind, { exact: true });
      const file =
        folder +
        "/" +
        readdirSync(folder).find(
          (x) => x.startsWith(index + 1 + "-") && x.endsWith(".pdf"),
        );
      await input.locator("../..").locator("summary").click();
      await input.setInputFiles(file);
      const packet = input.locator("../..");
      const href = await packet
        .getByText("Preview & print")
        .getAttribute("href");
      const data = await s.evaluate(
        async (url) => [
          ...new Uint8Array(await (await fetch(url!)).arrayBuffer()),
        ],
        href,
      );
      expect(Buffer.from(data).equals(readFileSync(file))).toBeTruthy();
      if (kind === "player") {
        await snap("63-local-preview", s);
        const preview = await phone();
        const { execFileSync } = await import("node:child_process");
        const png = execFileSync("pdftoppm", [
          "-scale-to",
          "820",
          "-f",
          "8",
          "-singlefile",
          "-png",
          file,
        ]);
        await preview.setContent(
          '<meta name="viewport" content="width=device-width"><body style="background:#1d3b63;color:white;font:18px sans-serif"><p>Player kit • US Letter · 100%</p><img style="width:100%" src="data:image/png;base64,' +
            png.toString("base64") +
            '"></body>',
        );
        await snap("private-print-preview", preview);
        await preview.close();
      }
      await packet.locator("summary").click();
    }
  }
  await click("Edit", s);
  await snap("64-edit", s);
  await click("Wallet", s);
  await snap("65-wallet", s);
  await click("Live", s);
  await click("Start clock", s);
  await click("See strategies");
  await see("Lock strategy");
  await snap("02-draft");
  await click(/THE ECONOMIST/);
  await click("Lock strategy");
  await see("Ask Sara for departure");
  await snap("03-departure");
  await see("Hijack breakfast", s);
  await snap("66-park", s);
  await click("Hijack breakfast", s);
  await see("Accept compensation");
  await snap("04-override");
  await click("Accept compensation");
  await see("At the bakery");
  await snap("05-bakery");
  await click(/At the bakery/);
  await see("Choose contract");
  await snap("06-contracts");
  await click(/KNOW THY/);
  await click("Choose contract");
  await see("Seal my answer");
  await snap("07-rank");
  await fill("Place 1", "A");
  await fill("Place 2", "B");
  await click("Seal my answer");
  await see("Sealed. Waiting");
  await snap("08-locked");
  await see("Seal my answer", s);
  await snap("67-secret", s);
  await fill("Place 1", "A", s);
  await fill("Place 2", "B", s);
  await click("Seal my answer", s);
  await see("Verify breakfast", s);
  await snap("68-verify", s);
  await see("Compare with Sara");
  await snap("09-reveal");
  await s.getByLabel("Matches").selectOption("2");
  await click("Verify breakfast", s);
  await see("0 / 2 captured");
  await snap("10-network");
  await click("Map");
  await snap("11-map");
  await click("Gear");
  await snap("12-shop");
  await click("Inventory");
  await snap("13-inventory");
  await click("Research");
  await snap("14-research");
  await click("Wallet");
  await snap("15-wallet");
  if (browserName === "chromium") {
    await p.context().setOffline(true);
    await fill("Amount in dollars", "19.25");
    await click("Log expense");
    await see("Pending");
    await p.context().setOffline(false);
    await see("$180.75", s);
    await p.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await p.context().setOffline(true);
    await p.reload();
    await see("Offline");
    await p.context().setOffline(false);
  } else await p.reload();
  await see("0 / 2 captured");
  await p.getByText("Photos & evidence").click();
  await p.locator('input[type="file"]').setInputFiles("public/trip/1.jpg");
  await fill("Caption", "San Francisco");
  await click("Save photo");
  await see("Photo saved");
  await p.locator("figure").first().scrollIntoViewIfNeeded();
  await p.screenshot({
    path: test.info().outputPath("38-album.jpg"),
    animations: "disabled",
    quality: 87,
  });
  await p.getByText("Photos & evidence").click();
  await click("CHINATOWN");
  await click(/Explore CHINATOWN/);
  await see("red lantern");
  for (const x of ["red lantern", "dragon motif", "painted storefront"])
    await click(x);
  await snap("16-bingo");
  await click("Show Sara my evidence");
  await see("in review");
  await snap("17-proof");
  await see("Verify capture", s);
  await snap("69-review", s);
  await click("Verify capture", s);
  await see("1 / 2 captured");
  await snap("18-stamp");
  await click("NORTH BEACH");
  await click(/Explore NORTH BEACH/);
  await see("green square");
  await snap("19-recon");
  await click("Show Sara my evidence");
  await see("Verify capture", s);
  await snap("70-checklist", s);
  await click("Verify capture", s);
  await see("Draw secret priority", s);
  await snap("71-draw", s);
  await see("Ask Sara to draw");
  await snap("20-lunch");
  await click("Draw secret priority", s);
  await see("Read Sara");
  await snap("21-ask");
  await fill("Yes or no", "Is territory your priority?");
  await click("Ask Sara");
  await expect(s.getByRole("button", { name: "Yes", exact: true })).toBeVisible(
    { timeout: 9500 },
  );
  await snap("72-answer", s);
  const priority = (await state(s)).trip.private.priority;
  await click(priority === 1 ? "Yes" : "No", s);
  await see("Choose a treaty");
  await click("Choose a treaty");
  await see("Sign treaty");
  await snap("22-treaties");
  await click(/EXPANSION TREATY/);
  await click("Sign treaty");
  await see("Finish lunch");
  await snap("23-signed");
  await click("Finish lunch");
  await see("Draw curse");
  await snap("24-draw");
  await click("Draw curse");
  await see("Accept curse");
  await snap("25-curse");
  await click(/Use immunity/);
  await see("Set route");
  await see("Allow Gambit", s);
  await snap("73-timing", s);
  await click(/Allow Gambit/, s);
  await expect(p.getByRole("button", { name: /GRAND GAMBIT/ })).toBeEnabled({
    timeout: 9000,
  });
  await snap("26-routes");
  await click(/GRAND GAMBIT/);
  await click("Set route");
  await see("One more field");
  await click("DOWNTOWN");
  await click(/Explore DOWNTOWN/);
  await see("Lock distance");
  await snap("27-predict");
  await fill("Your prediction", "1");
  await click("Lock distance");
  await see("Locked •");
  await snap("28-downtown");
  await click("Show Sara my evidence");
  await see("Measured miles", s);
  await fill("Measured miles", "1.1", s);
  await snap("74-measure", s);
  await click("Verify capture", s);
  await see("Confirm arrival", s);
  await snap("75-capital", s);
  await see("Tell Sara when");
  await snap("29-capital");
  await click("Confirm arrival", s);
  await see("I have the final");
  await snap("30-assembly");
  await click("I have the final piece");
  await see("Send transmission");
  await snap("31-code");
  await see("Release without code", s);
  await snap("76-release", s);
  expect((await state()).trip.private.code).toBe("");
  expect((await p.request.get("/api/game?kit=sponsor")).ok()).toBeFalsy();
  await fill("Transmission code", "DEMO00");
  await click("Send transmission");
  await stage("recap");
  await see("Open final dispatch");
  await snap("32-recap");
  await click("Open final dispatch");
  await see("End of the practice run");
  await snap("33-ending");
  await see("Open final dispatch", s);
  await snap("77-end", s);
  const end = await state();
  expect(end.trip.success).toBe(true);
  expect(end.trip.fragments.length).toBe(6);
  expect(end.route).toEqual([1, 2, 3, 5]);
  expect(end.trip.fulfilled).toBe(true);
  expect(errors).toEqual([]);
  await click("Prepare", s);
  await click("Reset practice game", s);
  await stage("welcome", s);
  await click("Live", s);
  await s.getByText("Emergency controls").click();
  await snap("78-emergency", s);
  await click("Pause play", s);
  await see("Resume play", s);
  await snap("79-pause", s);
  await click("Resume play", s);
  await see("Start clock", s);
  const admin = async (type: string, i: number, value = "") => {
    const r = await s.request.post("/api/game", {
      headers: { origin: baseURL!, "x-game": "1" },
      data: {
        id: crypto.randomUUID(),
        epoch: (await state(s)).epoch,
        type,
        i,
        value,
      },
    });
    expect(r.ok()).toBeTruthy();
  };
  await admin("skip", 0);
  await admin("backup", 0);
  await admin("redirect", 0);
  await p.reload();
  await see("Accept compensation");
  await click("Accept compensation");
  await see("Backup active");
  await snap("34-backup");
  await admin("skip", 1);
  await p.reload();
  await click("WATERFRONT");
  await click(/Explore WATERFRONT/);
  await see("Write each price");
  await snap("35-market");
  await click("Show Sara my evidence");
  await stage("review");
  await admin("capture", 0);
  await p.reload();
  await click("Gear");
  await click("Research");
  await click("Expansion");
  await click(/Cross district borders/);
  await see("Research unlocked");
  await click("Mission");
  await click("MARINA");
  await click(/Explore MARINA/);
  await see("Frame a boat");
  await snap("36-marina");
  await admin("adjust", 0, "Use a safe seated pose");
  await see("seated pose");
  await snap("37-substitution");
  await admin("finale", 0);
  await see("Open final dispatch");
  expect((await state()).trip.fragments.length).toBeLessThan(6);
  expect(errors).toEqual([]);
});
