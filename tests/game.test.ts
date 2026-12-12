import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, seed, view, answers } from "../lib/engine";
import { expected } from "../lib/field";
import { rank } from "../lib/catalog";
function fixture() {
  const g = seed();
  function run(
    type: string,
    i = 0,
    value = "",
    sponsor = false,
    id = crypto.randomUUID(),
  ) {
    apply(g, { type, i, value, id, epoch: g.epoch }, sponsor);
  }
  return { g, run };
}
test("authorization and redaction", () => {
  const { g, run } = fixture();
  g.letter = "secret";
  for (const t of [
    "edit",
    "override",
    "approve",
    "skip",
    "finale",
    "award",
    "reverse",
    "trigger",
    "clock",
    "reset",
  ])
    assert.throws(() => run(t));
  const p = view(g, false);
  assert.equal(
    p.letter + p.missions[5].title + p.missions[0].answer + p.symbol,
    "",
  );
  run("finale", 0, "", true);
  assert.equal(view(g, false).letter, "secret");
});
test("six missions, field verification, retry and ranks", () => {
  const { g, run } = fixture();
  answers.forEach((answer, i) => {
    run("start", i);
    if (i === 3) run("lunch", 3, "2");
    if (i === 2) {
      assert.throws(() => run("submit", i, answer));
      run("visit", 0);
    }
    run("submit", i, "wrong");
    assert.equal(g.missions[i].status, "active");
    run("submit", i, i === 5 || i === 3 ? expected(g, i) : answer);
    if (i === 2) {
      assert.equal(g.missions[i].status, "submitted");
      assert.throws(() => run("approve", i));
      run("approve", i, "", true);
    }
    assert.equal(g.missions[i].status, "completed");
    assert.throws(() => run("submit", i, answer));
    assert.throws(() => run("approve", i, "", true));
    assert.throws(() => run("collect", i));
  });
  assert.equal(g.xp, 1270);
  for (const i of [1, 3, 5]) run("visit", i);
  assert.equal(rank(g.xp), "Legendary Agent");
  assert.deepEqual([499, 500, 850, 1100, 1400].map(rank), [
    "Rookie",
    "Field Operative",
    "Elite Explorer",
    "Master Strategist",
    "Legendary Agent",
  ]);
});
test("ledger, idempotency and interrupted route", () => {
  const { g, run } = fixture(),
    id = crypto.randomUUID();
  for (let i = 0; i < 2; i++) run("expense", 2, "1999", false, id);
  assert.equal(g.expenses.length, 1);
  assert.equal(g.expenses[0].cents, 1999);
  run("reverse", 0, "", true);
  assert.ok(g.expenses[0].void);
  run("skip", 0, "", true);
  run("reveal", 0, "", true);
  run("pause", 0, "", true);
  run("reveal", 0, "", true);
  run("visit", 2);
  assert.throws(() => run("visit", 5));
  run("visit", 3);
  run("visit", 4);
  assert.throws(() => run("research", 1));
  run("research", 0);
  run("research", 1);
  run("buy", 4);
  run("start");
  run("use", 0, "4");
  assert.ok(g.missions[0].hinted);
  run("trigger", 0, "", true);
  run("use", 0, "1");
  assert.equal(g.event, -1);
});
test("prediction is sealed, one-time and optional", () => {
  const { g, run } = fixture();
  run("skip", 0, "", true);
  run("start", 1);
  assert.equal(view(g, false).breakfast, "");
  run("predict", 1, "savory");
  assert.equal(g.coins, 120);
  assert.throws(() => run("predict", 1, "savory"));
  run("submit", 1, "poppy");
  assert.equal(g.coins, 145);
});
test("older approved games and edited answers remain playable", () => {
  const { g, run } = fixture();
  g.missions[0].status = "approved";
  run("collect");
  assert.equal(g.xp, 100);
  g.missions[1].prompt = "Custom";
  g.missions[1].answer = "example";
  run("start", 1);
  run("submit", 1, "Example");
  assert.equal(g.xp, 250);
});
test("final dial changes with actual strategy", () => {
  const { g, run } = fixture();
  assert.equal(expected(g, 5), "west");
  run("visit", 1);
  assert.equal(expected(g, 5), "north");
  run("research", 0);
  assert.equal(expected(g, 5), "east");
  g.missions[3].note = "2";
  assert.equal(expected(g, 5), "west");
});
test("contract budgets have unique optimal pairs and bind the server answer", async () => {
  const { limits, menu } = await import("../lib/field");
  for (const [n, limit] of limits.entries()) {
    const { g, run } = fixture();
    run("reveal", 3, "", true);
    run("start", 3);
    run("lunch", 3, String(n));
    const pairs = menu
      .flatMap(([id, , cost, power], i) =>
        menu
          .slice(i + 1)
          .filter((d) => cost + d[2] <= limit)
          .map(([key, , , p]) => ({
            value: (id + key).toLowerCase(),
            score: power + p,
          })),
      )
      .sort((a, b) => b.score - a.score);
    assert.ok(pairs[0].score > pairs[1].score);
    run("submit", 3, pairs[0].value);
    assert.equal(g.missions[3].status, "completed");
  }
});
test("each initial lead pays its unique perk once", () => {
  for (const i of [0, 1, 2]) {
    const { g, run } = fixture();
    run("reveal", 2, "", true);
    run("start", 2);
    run("visit", i);
    assert.equal(g.missions[2].hinted, i === 0);
    assert.equal(g.coins, 110 + 2 * i + (i === 1 ? 20 : 0));
    assert.equal(g.xp, i === 2 ? 70 : 30);
    assert.throws(() => run("visit", i));
  }
});
