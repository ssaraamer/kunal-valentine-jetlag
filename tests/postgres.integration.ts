// Run only against a new disposable local database. No hosted credentials needed.
import postgres from "postgres";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
async function testDatabase() {
  const url = process.env.DATABASE_URL!;
  assert.equal(new URL(url).hostname, "127.0.0.1");
  assert.equal(process.env.DEMO, "false");
  const sql = postgres(url, { ssl: "verify-full" });
  try {
    await sql.file("migrations/001.sql");
    process.env.SESSION_SECRET = crypto.randomUUID();
    process.env.PLAYER_CODE = crypto.randomUUID();
    process.env.SPONSOR_CODE = crypto.randomUUID();
    const { POST, GET } = await import("../app/api/game/route");
    let cookie = "";
    async function request(data?: object) {
      const req = new NextRequest("https://localhost/api/game", {
        method: data ? "POST" : "GET",
        headers: {
          cookie,
          host: "localhost",
          origin: "https://localhost",
          "x-game": "1",
        },
        body: JSON.stringify(data),
      });
      return data ? POST(req) : GET(req);
    }
    const auth = await request({
      type: "login",
      code: process.env.PLAYER_CODE,
    });
    assert.equal(auth.status, 200);
    cookie = auth.headers.get("set-cookie")!.split(";")[0];
    const state = await (await request()).json();
    assert.equal(state.sponsor, false);
    assert.equal(state.coins, 100);
    const a = {
      type: "expense",
      i: 0,
      id: crypto.randomUUID(),
      value: "199",
      epoch: state.epoch,
    };
    const results = await Promise.all([
      request(a),
      request(a),
      request({ ...a, id: crypto.randomUUID() }),
    ]);
    results.forEach((r) => assert.equal(r.status, 200));
    const updated = await (await request()).json();
    assert.equal(updated.expenses.length, 2);
    const upload = await POST(
      new NextRequest("https://localhost/api/game?mission=0", {
        method: "POST",
        headers: {
          cookie,
          host: "localhost",
          origin: "https://localhost",
          "x-game": "1",
          "content-type": "image/png",
        },
        body: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          "base64",
        ),
      }),
    );
    assert.equal(upload.status, 200);
    const path = (await upload.json()).links[0];
    const image = await GET(
      new NextRequest("https://localhost" + path, { headers: { cookie } }),
    );
    assert.equal(image.headers.get("content-type"), "image/png");
    assert.equal((await image.arrayBuffer()).byteLength, 68);
    const playerCookie = cookie;
    const kit = (post = false) =>
      POST(
        new NextRequest("https://localhost/api/game?kit=sponsor", {
          method: post ? "POST" : "GET",
          headers: {
            cookie,
            host: "localhost",
            origin: "https://localhost",
            "x-game": "1",
            "content-type": "application/pdf",
          },
          body: post ? Buffer.from("%PDF-1.4 test fixture") : undefined,
        }),
      );
    assert.equal((await kit(true)).status, 400);
    const sponsor = await request({
      type: "login",
      code: process.env.SPONSOR_CODE,
    });
    cookie = sponsor.headers.get("set-cookie")!.split(";")[0];
    assert.equal((await kit(true)).status, 200);
    assert.equal(await (await kit()).text(), "%PDF-1.4 test fixture");
    const privateAction = {
      ...a,
      type: "private",
      id: crypto.randomUUID(),
      value: JSON.stringify({
        key: "key-fixture",
        code: "TEST00",
        heading: "title-fixture",
        letter: "letter-fixture",
        timeline: "story-fixture",
      }),
    };
    assert.equal((await request(privateAction)).status, 200);
    const adminCookie = cookie;
    cookie = playerCookie;
    assert.equal((await kit()).status, 400);
    const before = await (await request()).text();
    assert.ok(!before.includes("fixture") && !before.includes("TEST00"));
    cookie = adminCookie;
    assert.equal(
      (await request({ ...a, type: "finale", id: crypto.randomUUID() })).status,
      200,
    );
    cookie = playerCookie;
    const after = await (await request()).json();
    assert.equal(after.letter, "letter-fixture");
    assert.equal(after.trip.private.code, "");
    assert.equal(after.expenses.length, 2);
    console.log(
      "Postgres migration, TLS, login, concurrent ledger and retry passed",
    );
  } finally {
    await sql.end();
  }
}
testDatabase()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
