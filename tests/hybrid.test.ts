import test from "node:test";
import assert from "node:assert/strict";
import { apply, view } from "../lib/engine";
import { fresh } from "../lib/hybrid";
import { eligible, price, lines } from "../lib/trip";
function setup() {
  const g = fresh(),
    h = g.trip!;
  function act(
    type: string,
    i = 0,
    value = "",
    s = false,
    id = crypto.randomUUID(),
    photo = "",
  ) {
    apply(g, { type, i, value, epoch: g.epoch, id, photo }, s);
  }
  const sara = (type: string, i = 0, v = "") => act(type, i, v, true);
  function start(i = 0) {
    act("begin");
    act("draft", i);
  }
  function visit(n: number) {
    act("choose", n);
    if (n === 3) act("distance", 0, "12");
    act("report", n, "0,4,8");
    sara("capture", n, n === 3 ? "10" : "");
  }
  function skip(n: number) {
    while (h.stop < n) sara("skip", h.stop);
  }
  return { g, h, act, sara, start, visit, skip };
}
test("all strategies and all three pastry contracts • sealed, partial and once", () => {
  for (let i = 0; i < 3; i++) {
    const { g, h, start, act, sara } = setup();
    start(i);
    assert.equal(g.coins, i ? 100 : 140);
    assert.equal(h.intel, i === 2 ? 3 : 0);
    assert.throws(() => act("redirect"));
    const id = crypto.randomUUID();
    act("redirect", 0, "", true, id);
    act("redirect", 0, "", true, id);
    assert.throws(() => sara("redirect"));
    act("accept");
    act("arrive");
    act("contract", i);
    sara("seal", 0, ["A|B", "A|B|C", "Tart"][i]);
    assert.equal(view(g, false).trip!.private.ranking, "");
    assert.throws(() => act("seal", 0, "a|A|b"));
    act("seal", 0, ["A|C", "A|C|B", "pear|nut|egg"][i]);
    sara("score", 1);
    assert.equal(g.xp, [310, 250, 280][i]);
    assert.equal(g.coins, [170, 150, 130][i]);
    assert.throws(() => sara("score", 1));
  }
});
test("backup, safe substitution, allergies and preorder counted once", () => {
  const { g, h, sara, act, start } = setup();
  sara("config", 0, JSON.stringify({ count: 1, backup: "Backup" }));
  start();
  sara("redirect");
  sara("backup");
  assert.equal(h.destination, "Backup");
  sara("adjust", 0, "No pork • confirm a safe substitute");
  assert.match(view(g, false).trip!.adjustment, /No pork/);
  act("accept");
  act("arrive");
  assert.throws(() => act("contract", 1));
  act("contract", 2);
  act("expense", 0, "1200", true, crypto.randomUUID(), "preorder");
  assert.throws(() =>
    act("expense", 0, "1200", true, crypto.randomUUID(), "preorder"),
  );
  assert.equal(g.expenses.length, 1);
  sara("reverse");
  assert.equal(h.preorder, "");
});
test("all connected pairs, all alliances, nonstacking and duplicate captures", () => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const { g, h, start, skip, act, visit, sara } = setup();
      start(1);
      skip(2);
      act("buy", 3);
      visit(i);
      assert.throws(() => sara("capture", i));
      if (!eligible(h, g.route, j)) {
        assert.throws(() => act("choose", j));
        continue;
      }
      visit(j);
      const pair = [i, j].sort().join("");
      assert.equal(
        g.xp,
        300 +
          [i, j].reduce((x, n) => x + [200, 200, 300, 225, 250][n], 0) +
          (pair === "12" ? 150 : 0),
      );
      assert.equal(
        g.coins,
        65 +
          [i, j].reduce((x, n) => x + [40, 0, 0, 30, 25][n], 0) +
          (pair === "03" ? 60 : 0),
      );
      assert.ok(h.fragments.includes(2));
      if (j === 4) {
        skip(5);
        act("assemble");
        const before = g.xp;
        act("transmit", 0, "DEMO00");
        assert.equal(g.xp - before, 600);
      }
    }
  assert.ok(lines([2, 4, 6]));
  assert.ok(!lines([0, 1, 3]));
});
test("six treaty outcomes • first fulfillment only, stake success/failure and safe exit", () => {
  for (const match of [false, true])
    for (const t of [0, 1, 2]) {
      const { g, h, skip, sara, act, visit } = setup();
      skip(3);
      sara("priority");
      h.private.priority = match ? t : (t + 1) % 3;
      for (let n = 0; n < 3; n++) {
        act("ask", 0, "Question");
        sara("answer", 0, "Yes");
      }
      assert.throws(() => act("ask", 0, "Fourth"));
      act("negotiate");
      act("lock", t);
      act("lunched");
      act("draw");
      act("resolve", 0, "immunity");
      assert.throws(() => act("route", 2));
      sara("safe", 0, "yes");
      act("route", 2);
      assert.equal(g.coins, 60);
      if (t === 2) {
        sara("culture");
        assert.throws(() => sara("culture"));
        assert.equal(h.shield, match ? 2 : 1);
      }
      visit(1);
      sara("arrival");
      assert.equal(h.success, true);
      assert.equal(g.coins, 100 + (t === 0 ? (match ? 120 : 60) : 0));
      assert.equal(g.xp, 700 + (t === 1 ? (match ? 300 : 150) : 0));
      act("assemble");
      act("transmit", 0, "DEMO00");
      assert.equal(g.xp, 1200 + (t === 1 ? (match ? 300 : 150) : 0));
    }
  const { g, h, skip, sara, act } = setup();
  skip(3);
  sara("priority");
  act("negotiate");
  act("lock", 0);
  act("lunched");
  act("draw");
  act("resolve", 0, "coins");
  sara("safe", 0, "yes");
  act("expense", 0, "18000");
  act("route", 2);
  sara("direct");
  sara("arrival");
  assert.equal(g.coins, 35);
  assert.ok(!h.fulfilled && !h.success);
});
test("research, first clue, inflation, immunity and both ordinary route options", () => {
  for (const path of [0, 1]) {
    const { g, h, skip, sara, act, visit } = setup();
    skip(2);
    g.coins = 2000;
    h.private.clues[4] = "Demo clue";
    for (let b = 0; b < 3; b++)
      for (let level = 0; level < 3; level++) act("research", b, String(level));
    act("choose", 4);
    const before = g.coins;
    act("buy", 0);
    assert.equal(g.coins, before);
    act("report", 4);
    sara("capture", 4);
    assert.equal(g.xp, 175);
    visit(0);
    assert.equal(price(h, g.route, 0), 5);
    skip(4);
    h.private.curse = 3;
    act("draw");
    act("resolve", 0, "accept");
    assert.equal(price(h, g.route, 0), 15);
    act("route", path);
    if (path) visit(2);
    const xp = g.xp;
    sara("arrival");
    assert.equal(g.xp - xp, path ? 200 : 300);
  }
});
test("security, insufficient funds, paused play, override, missing pieces and manual release", () => {
  const { g, h, act, sara, skip } = setup();
  g.letter = "fixture";
  g.timeline = "fixture";
  h.private.key = "fixture";
  h.private.files = { player: "hidden" };
  g.photos.push({ id: "hidden", mission: 6, caption: "fixture" });
  assert.ok(!JSON.stringify(view(g, false)).includes("fixture"));
  assert.equal(view(g, false).photos.length, 0);
  assert.throws(() => act("finale"));
  assert.throws(() => act("config", 0, "{}"));
  sara("pauseTrip");
  assert.throws(() => act("begin"));
  sara("pauseTrip");
  sara("override");
  skip(2);
  g.coins = 0;
  assert.throws(() => act("buy", 1));
  sara("override", 2);
  skip(5);
  h.fragments = [];
  act("assemble");
  assert.throws(() => act("transmit", 0, "DEMO00"));
  sara("fragment", 0);
  sara("finale");
  assert.equal(view(g, false).letter, "fixture");
  assert.equal(view(g, false).photos.length, 1);
});
test("clock recovery, purchase retries, chosen intelligence and transmission limit", () => {
  const { act, g, h, start, sara, skip } = setup();
  sara("clock");
  sara("pauseTrip");
  assert.equal(g.started, 0);
  sara("pauseTrip");
  assert.ok(g.started);
  start(2);
  skip(2);
  const id = crypto.randomUUID();
  act("buy", 1, "", false, id);
  act("buy", 1, "", false, id);
  assert.equal(g.coins, 75);
  assert.equal(h.intel, 4);
  act("intel", 0, "1");
  assert.match(h.reveals[0], /Espionage/);
  assert.throws(() => act("intel", 0, "1"));
  act("intel", 2);
  assert.equal(h.intel, 2);
  assert.equal(view(g, false).trip!.private.curse, -1);
  skip(5);
  act("assemble");
  for (let i = 0; i < 6; i++) act("transmit", 0, "Wrong");
  assert.throws(() => act("transmit", 0, "DEMO00"));
  assert.equal(g.final, false);
  sara("finale");
  assert.equal(g.final, true);
});
test("stake blocked when coins are insufficient and no multiplier stacking", () => {
  const { act, g, h, skip, sara } = setup();
  skip(3);
  sara("priority");
  act("negotiate");
  act("lock", 1);
  act("lunched");
  act("draw");
  act("resolve", 0, "immunity");
  sara("safe", 0, "yes");
  g.coins = 39;
  assert.throws(() => act("route", 2));
  assert.equal(g.coins, 39);
  act("route", 0);
  sara("arrival");
  act("assemble");
  g.double = true;
  g.route.push(4);
  h.strategy = 1;
  const before = g.xp;
  act("transmit", 0, "DEMO00");
  assert.equal(g.xp - before, 600);
});
