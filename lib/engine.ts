import { fresh, play, redact } from "./hybrid";
import type { Trip } from "./trip";
import { prices, edges, rank, costs, items, tech } from "./catalog";
import { field, expected, compass } from "./field";
export const answers = [
  "c",
  "poppy",
  "pier",
  "ac/bc/cd",
  "bay express",
  "west",
];
export function seed(demo = true) {
  return {
    trip: undefined as Trip | undefined,
    epoch: crypto.randomUUID(),
    invitation:
      "Kunal, reserve February 13. Bring layers, an appetite and a suspicious attitude toward paperwork. Report at 8:45 AM.",
    letter: "",
    timeline: "",
    joke: "",
    breakfast: demo ? "savory" : "",
    prediction: "",
    symbol: demo ? "sun" : "",
    events: [
      "Forbidden Vocabulary • avoid yes/no/okay for one exchange",
      "Unpaid Influencer • 20-second tourism ad",
      "Sponsor Takeover • Sara picks an optional snack",
      "Documentary Mode • narrate a view",
      "Receipt audit • reconcile a purchase",
      "Stake 10 coins • fair flip returns 25 or zero",
      "Guess Sara’s symbol • sun or moon",
      "Orange and blue photo",
      "Recreate a memory photo",
    ],
    missions: field.map(({ title, venue, prompt, hint }, i) => ({
      title,
      venue,
      prompt,
      hint,
      answer: demo ? answers[i] : "",
      xp: [100, 150, 200, 150, 200, 300][i],
      status: i ? "locked" : "available",
      hinted: false,
      boost: false,
      note: "",
    })),
    xp: 0,
    coins: 100,
    bag: [0, 1, 0, 0, 0, 0, 0],
    research: [] as number[],
    route: [] as number[],
    hidden: [
      "Find a clock",
      "Spot gold lettering",
      "Find public art",
      "Find a sailboat",
      "Spot a trail marker",
      "Spot a bird",
    ],
    bonus: [] as number[],
    scan: false,
    leak: false,
    double: false,
    final: false,
    event: -1,
    until: 0,
    started: 0,
    elapsed: 0,
    expenses: [] as {
      id: string;
      category: number;
      cents: number;
      time: number;
      void: boolean;
      photo: string;
    }[],
    photos: [] as { id: string; mission: number; caption: string }[],
    log: [] as {
      id: string;
      time: number;
      role: string;
      text: string;
      xp: number;
      coins: number;
    }[],
  };
}
export type Game = ReturnType<typeof seed>;
export type Action = {
  id: string;
  epoch: string;
  type: string;
  i: number;
  value?: string;
  photo?: string;
};
export class RuleError extends Error {}
export function check(ok: unknown, msg = "Unavailable decision"): asserts ok {
  if (!ok) throw new RuleError(msg);
}
export function elapsed(g: Game) {
  return g.elapsed + (g.started ? Date.now() - g.started : 0);
}
export function apply(g: Game, a: Action, sponsor: boolean) {
  const { id, type, i, value = "", photo = "" } = a;
  check(
    a.epoch === g.epoch &&
      typeof id === "string" &&
      id.length === 36 &&
      Number.isInteger(i) &&
      i >= 0 &&
      typeof value === "string" &&
      value.length <= 8000,
  );
  if (g.log.some((l) => l.id === id)) return;
  const now = Date.now(),
    m = g.missions[i],
    has = (n: number) => g.research.includes(n);
  let text = type + " " + (i + 1);
  function spend(n: number) {
    check(g.coins >= n, "Insufficient coins");
    g.coins -= n;
  }
  function unlock() {
    const next = g.missions.find((x) => x.status === "locked");
    if (next) next.status = "available";
  }
  function finish() {
    check(m && !["completed", "skipped"].includes(m.status));
    m.status = "completed";
    g.xp += m.xp * (m.boost ? 2 : 1) + (has(8) ? 80 : 0);
    g.coins += 25 + (has(10) ? 15 : 0);
    if (i === 1 || i === 3) g.coins += has(4) ? 20 : 0;
    if (i === 3) {
      const n = Number(m.note || "1");
      g.coins += [45, 20, 0][n];
      g.xp += [0, 30, 65][n];
    }
    if (g.missions.filter((x) => x.status === "completed").length === 3)
      g.xp += 75;
    unlock();
  }
  if (g.trip && !["expense", "reverse", "clock", "reset"].includes(type)) {
    play(g, a, sponsor);
  } else
    switch (type) {
      case "predict":
        check(
          i === 1 &&
            m.status === "active" &&
            !g.prediction &&
            ["sweet", "savory", "pass"].includes(value),
        );
        g.prediction = value;
        if (value !== "pass" && g.breakfast === value) {
          g.coins += 20;
          text = "Prediction matched • +20 coins";
        } else text = "Prediction recorded";
        break;
      case "expense":
        check(
          costs[i] &&
            /^[1-9]\d{0,6}$/.test(value) &&
            (!photo ||
              (photo === "preorder" && sponsor && i === 0 && !!g.trip) ||
              g.photos.some((p) => p.id === photo && p.mission !== 6)),
        );
        if (g.trip && photo === "preorder") {
          check(sponsor && !g.trip.preorder);
          g.trip.preorder = id;
        }
        g.expenses.push({
          id,
          category: i,
          cents: +value,
          time: now,
          void: false,
          photo,
        });
        text += " • " + value + "¢";
        break;
      case "start":
        check(m.status === "available");
        m.status = "active";
        break;
      case "submit":
        check(
          m.status === "active" && m.answer.trim(),
          "Check mission or ask Sara to configure key",
        );
        if (i === 2 && m.prompt === field[i].prompt)
          check(g.route.length, "Explore a district first");
        if (i === 3) check(m.note, "Select lunch");
        check(expected(g, i).trim(), "Ask Sara to set the key");
        if (
          value.trim().toLowerCase() !== expected(g, i).trim().toLowerCase()
        ) {
          g.double = false;
          text = "Incorrect • retry";
          break;
        }
        m.boost = g.double;
        g.double = false;
        if (i === 2) m.status = "submitted";
        else finish();
        break;
      case "lunch":
        check(i === 3 && m.status === "active" && /^[012]$/.test(value));
        m.note = value;
        break;
      case "collect":
        check(m.status === "approved");
        finish();
        break;
      case "research":
        check(tech[i] && !has(i) && (i % 3 === 0 || has(i - 1)));
        spend(30 + 15 * (i % 3));
        g.research.push(i);
        break;
      case "visit": {
        const prev = g.route.at(-1) ?? 0;
        check(
          edges[i] &&
            !g.route.includes(i) &&
            (g.scan || edges[prev].includes(i) || (!g.route.length && i === 0)),
        );
        if (!g.route.length && g.missions[2].status === "active") {
          if (i === 0) g.missions[2].hinted = true;
          if (i === 1) g.coins += 20;
          if (i === 2) g.xp += 40;
        }
        g.route.push(i);
        g.coins += 10 + i * 2 + (has(0) ? 10 : 0);
        g.xp +=
          30 +
          (has(2) ? 60 : 0) +
          (has(7) ? 25 : 0) +
          (g.route.length === 3 ? 50 : 0);
        break;
      }
      case "buy":
        check(items[i]);
        spend(prices[i] - (has(3) ? 5 : 0));
        g.bag[i]++;
        if (has(5)) g.xp += 50;
        break;
      case "use": {
        const n = Number(value);
        check(items[n] && Number.isInteger(n));
        if (!((n === 4 && has(6)) || (n === 6 && has(11)))) {
          check(g.bag[n] > 0);
          g.bag[n]--;
        }
        if (n === 0) {
          check(!g.leak);
          g.leak = true;
        }
        if (n === 1) {
          check(g.event >= 0 && g.event < 4);
          g.event = -1;
        }
        if (n === 2) {
          check(!g.double);
          g.double = true;
        }
        if (n === 3) {
          check(!g.scan);
          g.scan = true;
        }
        if (n === 4) {
          check(m.status === "active" && !m.hinted);
          m.hinted = true;
        }
        if (n === 5) g.coins += Math.random() < 0.5 ? 20 : 90;
        if (n === 6) {
          check(m.status === "active");
          finish();
        }
        break;
      }
      case "decline":
        g.event = -1;
        break;
      case "play":
        check(elapsed(g) < g.until);
        if (g.event === 5) {
          spend(10);
          if (Math.random() < 0.5) g.coins += 25;
        } else {
          check(g.event === 6 && g.symbol && ["sun", "moon"].includes(value));
          if (value === g.symbol) g.coins += 30;
        }
        g.event = -1;
        break;
      default:
        check(sponsor, "Sponsor only");
        switch (type) {
          case "bonus":
            check(g.route.includes(i) && !g.bonus.includes(i));
            g.bonus.push(i);
            g.xp += 45;
            break;
          case "reverse":
            check(g.expenses[i] && !g.expenses[i].void);
            if (g.trip?.preorder === g.expenses[i].id && g.trip)
              g.trip.preorder = "";
            g.expenses[i].void = true;
            break;
          case "approve":
            check(m.status === "submitted");
            finish();
            break;
          case "reject":
            check(m.status === "submitted");
            m.status = "active";
            m.boost = false;
            break;
          case "override":
            finish();
            break;
          case "skip":
            check(!["completed", "skipped"].includes(m.status));
            m.status = "skipped";
            unlock();
            break;
          case "reveal":
            check(["locked", "skipped", "paused"].includes(m.status));
            m.status = "available";
            break;
          case "pause":
            check(["available", "active"].includes(m.status));
            m.status = "paused";
            break;
          case "hint":
            m.hinted = true;
            break;
          case "award":
            g.xp += 25;
            g.coins += 10;
            break;
          case "trigger":
            check(g.events[i] && g.event === -1);
            g.event = i < 4 && has(9) ? -1 : i;
            g.until = elapsed(g) + 1800000;
            break;
          case "verify":
            check(
              g.event >= 0 && ![5, 6].includes(g.event) && elapsed(g) < g.until,
            );
            g.xp += 35;
            g.event = -1;
            break;
          case "clock":
            check(!g.trip?.paused && !g.final);
            g.elapsed = elapsed(g);
            g.started = g.started ? 0 : now;
            break;
          case "finale":
            g.final = true;
            break;
          case "edit": {
            const d = JSON.parse(value);
            for (const k of [
              "letter",
              "timeline",
              "joke",
              "invitation",
              "symbol",
              "breakfast",
            ] as const)
              if (typeof d[k] === "string") g[k] = d[k];
            if (d.breakfast !== undefined)
              check(
                ["", "sweet", "savory"].includes(d.breakfast),
                "Choose sweet or savory",
              );
            if (d.events) {
              check(
                Array.isArray(d.events) &&
                  d.events.length === 9 &&
                  d.events.every((x: unknown) => typeof x === "string"),
              );
              g.events = d.events;
            }
            if (d.title !== undefined) {
              for (const k of [
                "title",
                "venue",
                "answer",
                "prompt",
                "hint",
              ] as const) {
                check(typeof d[k] === "string");
                m[k] = d[k];
              }
              check(Number.isInteger(d.xp) && d.xp >= 0 && d.xp <= 5000);
              if (i === 3 && m.prompt === field[i].prompt && m.answer)
                check(
                  /^([abcd]{2}\/){2}[abcd]{2}$/i.test(m.answer),
                  "Set three pairs in order, separated by /",
                );
              if (i === 5 && m.prompt === field[5].prompt && m.answer)
                check(
                  compass.includes(m.answer.trim().toLowerCase()),
                  "Enter a compass direction or change the puzzle",
                );
              m.xp = d.xp;
            }
            break;
          }
          case "reset":
            check(value === "RESET DEMO" && process.env.DEMO === "true");
            Object.assign(g, fresh());
            break;
          default:
            throw Error("Invalid action");
        }
    }
  g.log.push({
    id,
    time: now,
    role: sponsor ? "Sara" : "Kunal",
    text,
    xp: g.xp,
    coins: g.coins,
  });
}
export function view(state: Game, sponsor: boolean) {
  const g = structuredClone(state);
  if (!sponsor) {
    g.symbol = "";
    g.breakfast = "";
    if (!g.final) g.photos = g.photos.filter((p) => p.mission !== 6);
    if (!g.final) g.letter = g.joke = g.timeline = "";
    g.missions.forEach((m) => {
      m.answer = "";
      if (!m.hinted) m.hint = "";
      if (["locked", "skipped"].includes(m.status))
        m.title = m.prompt = m.venue = m.hint = "";
    });
    if (!g.leak && !g.research.includes(1))
      g.hidden = g.hidden.map((x, i) => (g.route.includes(i) ? x : ""));
    g.events = g.events.map((x, i) => (i === g.event ? x : ""));
  }
  if (g.trip && g.trip.stage === "rank" && g.trip.guess)
    g.trip.guess = "Locked";
  return { ...g, rank: g.trip ? redact(g, sponsor) : rank(g.xp) };
}
