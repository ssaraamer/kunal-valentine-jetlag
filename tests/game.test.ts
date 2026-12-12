import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, seed, view, answers } from "../lib/engine";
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
test("six missions, evidence gates, retry and ranks", () => {
  const { g, run } = fixture();
  answers.forEach((answer, i) => {
    run("start", i);
    if (i === 3) run("lunch", 3, "2");
    if ([1, 3, 5].includes(i)) assert.throws(() => run("submit", i, answer));
    g.photos.push({ id: "fixture", mission: i, caption: "" });
    if (i === 1 || i === 3) run("expense", i === 1 ? 0 : 1, "2321");
    run("submit", i, "wrong");
    assert.equal(g.missions[i].status, "active");
    run("submit", i, answer);
    run("approve", i, "", true);
    run("collect", i);
    assert.throws(() => run("collect", i));
  });
  assert.equal(g.xp, 1240);
  for (const i of [0, 1, 3, 5]) run("visit", i);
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
