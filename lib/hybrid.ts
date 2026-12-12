import { check, seed, type Game, type Action } from "./engine";
import {
  briefs,
  config,
  initial,
  eligible,
  price,
  lines,
  combos,
  alliances,
  curses,
  rewards,
  edges,
  type Trip,
} from "./trip";
import { ranks } from "./catalog";
export function fresh(demo = true): Game {
  const g: Game = seed(false),
    h = initial(demo);
  g.trip = h;
  g.events = [];
  g.hidden = [];
  g.missions = briefs.map(([title, venue, prompt], i) => ({
    ...g.missions[i],
    title,
    venue,
    prompt,
    status: i ? "locked" : "active",
  }));
  return g;
}
export function redact(g: Game, sponsor: boolean) {
  const h = g.trip!;
  if (!sponsor) {
    if (!g.final) h.heading = "";
    if (h.stop < 3 || (!h.matched && h.treaty < 0 && h.branch[1] < 2))
      h.private.priority = -1;
    if (h.branch[1] < 3) h.private.curse = -1;
    h.private.code = h.private.key = h.private.ranking = "";
    h.private.clues = [];
    h.private.files = {};

    if (!h.destination) {
      h.config.schedule = "";
      h.config.bakery =
        h.config.backup =
        h.config.pickup =
        h.config.cutoff =
          "";
    }
    if (h.stop < 4) h.config.viewpoint = "";
  }
  return ranks[h.config.ranks.filter((x) => x <= g.xp).length - 1];
}
export function remaining(g: Game) {
  return (
    g.trip!.config.startFund * 100 -
    g.expenses.reduce((n, e) => n + (e.void ? 0 : e.cents), 0)
  );
}
function configure(h: Trip, g: Game, value: string) {
  const patch = JSON.parse(value);
  for (const [k, v] of Object.entries(patch)) {
    check(Object.hasOwn(config, k));
    const old = config[k as keyof typeof config];
    const valid = (x: unknown) =>
      typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 10000;
    if (Array.isArray(old))
      check(
        Array.isArray(v) && v.length === old.length && v.every(valid),
        "Enter all amounts as whole numbers",
      );
    else if (typeof old === "number") check(valid(v));
    else check(typeof v === "string" && v.length < 1000);
    if (
      k === "startFund" ||
      k === "startCoins" ||
      k === "shields" ||
      k === "missionXP" ||
      k === "stake" ||
      k === "gambitXP"
    )
      check(h.stage === "welcome", "Set starting rules before departure");
    Object.assign(h.config, { [k]: v });
  }
  const c = h.config;
  check(
    c.ranks[0] === 0 &&
      c.ranks.every((x, i) => !i || x > c.ranks[i - 1]) &&
      c.count >= 1 &&
      c.count <= 30 &&
      c.stake > 0 &&
      c.bakery.trim(),
    "Check ranks, pastry count, stake and bakery",
  );
  if (h.stage === "welcome") {
    g.coins = c.startCoins;
    h.shield = c.shields;
    g.missions.forEach((m, i) => (m.xp = c.missionXP[i]));
  }
}
export function play(g: Game, a: Action, s: boolean) {
  const h = g.trip!,
    c = h.config,
    p = h.private,
    { i, type: t, value: v = "" } = a;
  const beforeXP = g.xp,
    beforeCoins = g.coins,
    previous = h.stop;
  function at(stage: string, role = false) {
    check(
      h.stage === stage && s === role && !h.paused && !g.final,
      "Check current stage and role",
    );
  }
  function spend(n: number) {
    check(g.coins >= n, "Insufficient coins");
    g.coins -= n;
  }
  function fragment(n: number) {
    if (!h.fragments.includes(n)) h.fragments.push(n);
  }
  function finish(skip = false) {
    const n = h.stop,
      m = g.missions[n];
    check(m.status === "active");
    m.status = skip ? "skipped" : "completed";
    if (!skip) g.xp += m.xp;
    fragment(n);
    h.area = -1;
    h.report = h.adjustment = "";
    h.estimate = 0;
    if (n === 5) {
      h.stage = "recap";
      g.final = true;
      return;
    }
    h.stop++;
    g.missions[n + 1].status = "active";
    h.stage = ["park", "map", "priority", "draw", "assemble"][n];
    if (n === 3) h.atLunch = g.route.length;
  }
  function fulfill() {
    check(!h.fulfilled && h.treaty >= 0);
    h.fulfilled = true;
    const mult = h.matched ? 2 : 1;
    if (h.treaty === 0) g.coins += 60 * mult;
    if (h.treaty === 1) g.xp += 150 * mult;
    if (h.treaty === 2) h.shield += mult;
    if (h.branch[0] === 3) g.coins += 25;
  }
  function reveal(text: string) {
    check(!h.reveals.includes(text), "Already revealed");
    h.reveals.push(text);
  }
  function capture(n: number) {
    check(n >= 0 && n <= 5 && !g.route.includes(n));
    const mult =
      g.double ||
      (h.strategy === 1 && g.route.length < 2) ||
      (n === 5 && g.route.includes(4))
        ? 2
        : 1;
    g.double = false;
    g.xp +=
      [100, 100, 150, 100, 125, 150][n] * mult + [0, 0, 25, 50][h.branch[2]];
    g.coins +=
      [40, 0, 0, 30, 25, 0][n] +
      (h.strategy === 0 ? 10 : 0) +
      (h.branch[0] >= 2 ? 10 : 0);
    g.route.push(n);
    if (n === 1) {
      h.intel++;
      const neighbor = edges[1].find((x) => !g.route.includes(x)) ?? 2;
      h.reveals.push(
        "Neighbor • " +
          rewards[neighbor] +
          " at " +
          ["Waterfront", "", "North Beach", "Downtown"][neighbor],
      );
    }
    if (n === 2 || n === 4) h.shield++;
    if (n === 2) h.free++;
    if (n === 3) h.preview = true;
    combos.forEach((pair, j) => {
      if (pair.includes(n) && pair.every((x) => g.route.includes(x))) {
        if (!j) g.coins += 60;
        if (j === 1) g.xp += 150;
        h.reveals.push(alliances[j]);
      }
    });
    if (n !== 5 && h.stop === 4 && h.treaty === 1 && !h.fulfilled) fulfill();
  }
  function settle() {
    if (h.treaty === 0 && !h.fulfilled && remaining(g) >= 2500) fulfill();
    if (h.stake && h.fulfilled && g.route.length > h.atLunch) {
      g.coins += h.stake;
      g.xp += c.gambitXP;
      h.success = true;
    }
    h.stake = 0;
    if (h.path === 0) g.xp += c.secureXP;
    finish();
  }
  function gear() {
    check(!s && !h.paused && !g.final && h.stop >= 2 && h.stop < 5);
  }
  function clue() {
    check(h.area >= 0 && p.clues[h.area], "Ask Sara to set the clue first");
    reveal(p.clues[h.area]);
  }
  function list(size: number) {
    const entries = v.split("|").map((x) => x.trim().toLowerCase());
    check(
      entries.length === size &&
        entries.every(Boolean) &&
        new Set(entries).size === size,
      "Use distinct entries",
    );
    return entries;
  }
  check(!h.paused || s, "Paused by Sara");
  switch (t) {
    case "begin":
      at("welcome");
      h.stage = "draft";
      break;
    case "draft":
      at("draft");
      check(i < 3);
      h.strategy = i;
      if (!i) g.coins += 40;
      if (i === 2) h.intel += 3;
      finish();
      break;
    case "redirect":
      at("park", true);
      h.destination = h.backup ? c.backup : c.bakery;
      check(h.destination.trim());
      g.coins += c.overrideCoins;
      h.stage = "news";
      break;
    case "backup":
      check(
        s && h.stop <= 1 && h.contract < 0 && c.backup.trim(),
        "Set a backup first",
      );
      h.backup = true;
      if (h.destination) h.destination = c.backup;
      break;
    case "accept":
      at("news");
      h.stage = "destination";
      break;
    case "arrive":
      at("destination");
      h.stage = "contracts";
      break;
    case "contract":
      at("contracts");
      check(i < 3 && c.count >= [2, 3, 1][i]);
      h.contract = i;
      h.stage = "rank";
      break;
    case "seal": {
      at("rank", s);
      if (s) {
        check(!p.ranking);
        if (h.contract === 2) check(v.trim());
        else list(h.contract === 0 ? 2 : 3);
        p.ranking = v;
        h.sealed = true;
        if (h.contract === 2) h.selected = v;
      } else {
        check(!h.guess && (h.contract !== 2 || p.ranking));
        list(h.contract === 0 ? 2 : 3);
        h.guess = v;
      }
      if (h.guess && p.ranking) h.stage = "taste";
      break;
    }
    case "score":
      at("taste", true);
      check(i <= (h.contract === 0 ? 2 : 3));
      h.result =
        i +
        " correct · +" +
        (h.contract === 1
          ? i * 20 + " coins"
          : i * (h.contract === 2 ? 30 : 60) + " XP");
      if (h.contract === 1) g.coins += i * 20;
      else g.xp += i * (h.contract === 0 ? 60 : 30);
      finish();
      break;
    case "choose":
      at("map");
      check(eligible(h, g.route, i));
      h.area = i;
      h.stage = i === 3 ? "predict" : "field";
      break;
    case "distance":
      at("predict");
      check(+v > 0 && +v < 1000);
      h.estimate = +v;
      h.stage = "field";
      break;
    case "switch":
      check(!s && ["predict", "field"].includes(h.stage) && !h.estimate);
      h.area = -1;
      h.stage = "map";
      h.adjustment = "";
      break;
    case "report":
      at("field");
      check(i === h.area);
      if (i === 1 && !h.adjustment)
        check(
          lines(v.split(",").filter(Boolean).map(Number)),
          "Complete a straight line",
        );
      h.report = v;
      h.stage = "review";
      break;
    case "again":
      at("review", true);
      h.stage = "field";
      break;
    case "capture":
      at("review", true);
      check(i === h.area);
      if (i === 3 && v) {
        check(+v > 0 && +v < 1000);
        if (Math.abs(+v - h.estimate) <= +v * 0.2 + 1e-8) g.xp += 25;
      }
      capture(i);
      h.area = -1;
      h.report = h.adjustment = "";
      h.estimate = 0;
      if (h.stop === 4) h.stage = "capital";
      else if (g.route.length >= 2) finish();
      else h.stage = "map";
      break;
    case "priority":
      at("priority", true);
      p.priority = crypto.getRandomValues(new Uint32Array(1))[0] % 3;
      h.stage = "questions";
      break;
    case "ask":
      at("questions");
      check(
        h.questions.length < 3 &&
          h.answers.length === h.questions.length &&
          v.trim(),
      );
      h.questions.push(v);
      break;
    case "answer":
      at("questions", true);
      check(h.answers.length < h.questions.length && ["Yes", "No"].includes(v));
      h.answers.push(v);
      break;
    case "negotiate":
      at("questions");
      check(h.answers.length === h.questions.length);
      h.stage = "treaties";
      break;
    case "lock":
      at("treaties");
      check(i < 3);
      h.treaty = i;
      h.matched = i === p.priority;
      h.stage = "lunch";
      break;
    case "lunched":
      at("lunch");
      finish();
      break;
    case "culture":
      check(s && h.treaty === 2 && !h.fulfilled && h.stop <= 4);
      fulfill();
      break;
    case "draw":
      at("draw");
      h.curse = p.curse;
      h.stage = "curse";
      break;
    case "resolve":
      at("curse");
      check(["accept", "immunity", "coins"].includes(v));
      if (v === "immunity") {
        check(h.shield);
        h.shield--;
      }
      if (v === "coins") spend(c.cancel);
      h.decision = v;
      h.stage = "routes";
      break;
    case "safe":
      check(s && h.stop === 4 && h.path < 0);
      h.safe = v === "yes";
      break;
    case "route":
      at("routes");
      check(i <= 2);
      if (i === 2) {
        check(h.safe && h.treaty >= 0 && !h.fulfilled);
        spend(c.stake);
        h.stake = c.stake;
      }
      h.path = i;
      h.stage = i ? "map" : "capital";
      break;
    case "direct":
      check(s && h.stop === 4 && h.path > 0);
      h.area = -1;
      h.stage = "capital";
      break;
    case "arrival":
      at("capital", true);
      settle();
      break;
    case "assemble":
      at("assemble");
      fragment(5);
      h.stage = "code";
      break;
    case "transmit":
      at("code");
      check(
        p.code && h.fragments.length === 6,
        "Ask Sara for the missing piece or a manual release",
      );
      h.attempts = h.attempts.filter((time) => Date.now() - time < 60000);
      check(h.attempts.length < 6, "Wait a minute or ask Sara");
      if (v.trim().toUpperCase() !== p.code) {
        h.attempts.push(Date.now());
        break;
      }
      capture(5);
      if (h.fulfilled) g.xp += c.capitalBonus;
      finish();
      break;
    case "research":
      gear();
      check(i < 3 && h.branch[i] < 3 && +v === h.branch[i]);
      spend(c.tiers[h.branch[i]]);
      h.branch[i]++;
      break;
    case "intel":
      gear();
      check(h.intel && i <= 2);
      if (!i) {
        const k = Number(v);
        check(
          /^[012]$/.test(v) &&
            !h.reveals.some((r) => r.startsWith(alliances[k])),
        );
        reveal(
          alliances[k] +
            " · " +
            [
              "Waterfront + Downtown • 60 coins",
              "Chinatown + North Beach • 150 XP",
              "Marina + Presidio • double Capital",
            ][k],
        );
      }
      if (i === 1) clue();
      if (i === 2) {
        check(h.curse < 0);
        reveal("Next curse • " + curses[p.curse][0]);
      }
      h.intel--;
      break;
    case "buy":
      gear();
      check(i < 5);
      if (!i) {
        clue();
        if (h.branch[1] && !h.used.includes(h.area)) {
          h.used.push(h.area);
          break;
        }
        if (h.free) {
          h.free--;
          break;
        }
      }
      if (i === 3) check(!g.double);
      if (i === 4) check(!h.preview);
      spend(price(h, g.route, i));
      if (i === 1) h.intel++;
      if (i === 2) h.shield++;
      if (i === 3) g.double = true;
      if (i === 4) h.preview = true;
      break;
    case "config":
      check(s);
      configure(h, g, v);
      if (h.destination && h.stop === 1 && h.contract < 0) {
        h.destination = h.backup ? c.backup : c.bakery;
        check(h.destination.trim(), "Choose a valid destination");
      }
      break;
    case "private": {
      check(s && process.env.DEMO !== "true");
      const d = JSON.parse(v);
      check(
        typeof d.code === "string" &&
          /^[a-z0-9]{6}$/i.test(d.code) &&
          typeof d.key === "string" &&
          typeof d.letter === "string" &&
          typeof d.timeline === "string",
      );
      check(typeof d.heading === "string");
      h.heading = d.heading;
      p.key = d.key;
      p.code = d.code.toUpperCase();
      g.letter = d.letter;
      g.timeline = d.timeline;
      break;
    }
    case "clues":
      check(s && i < 6);
      p.clues[i] = v;
      break;
    case "adjust":
      check(s && !g.final);
      h.adjustment = v;
      break;
    case "pauseTrip":
      check(s && !g.final);
      h.paused = !h.paused;
      if (h.paused) h.resumeClock = !!g.started;
      else if (h.resumeClock) g.started = Date.now();
      if (h.paused && g.started) {
        g.elapsed += Date.now() - g.started;
        g.started = 0;
      }
      break;
    case "fragment":
      check(s && i <= h.stop);
      fragment(i);
      break;
    case "skip":
    case "override":
      check(s && !g.final && i === h.stop);
      if (h.stop === 4 && t === "skip") h.stake = 0;
      if (h.stop === 4 && t === "override") settle();
      else finish(t === "skip");
      break;
    case "finale":
      check(s && !g.final);
      h.stage = "recap";
      h.stop = 5;
      h.stake = 0;
      h.paused = false;
      g.final = true;
      break;
    default:
      check(false);
  }
  if (h.stop !== previous || t === "capture" || (t === "transmit" && g.final)) {
    const coins = g.coins - beforeCoins;
    h.stamp =
      (t === "skip"
        ? "Time override"
        : t === "capture"
          ? ["Waterfront", "Chinatown", "North Beach", "Downtown", "Marina"][
              i
            ] + " captured"
          : t === "score"
            ? h.result.split(" · ")[0]
            : t === "finale"
              ? "Manual release"
              : "Checkpoint 0" + (previous + 1)) +
      " · +" +
      (g.xp - beforeXP) +
      " XP" +
      (coins ? " · +" + coins + " coins" : "");
  }
  if (g.final) {
    h.paused = false;
    h.area = -1;
    h.adjustment = "";
    if (g.started) {
      g.elapsed += Date.now() - g.started;
      g.started = 0;
    }
  }
}
