import { prices, edges, rank, costs, items, tech } from "./catalog";
export const answers = ["c", "seed", "blue", "b", "36", "west"];
const titles = [
  "Escape from Santa Clara",
  "Great Bagel Heist",
  "Waterfront Intelligence Operation",
  "Sponsor’s Dilemma",
  "Transportation Gamble",
  "Final Territory",
];
const prompts = [
  "Plan parking and a backup. Choose the cheapest route within 75 minutes including a 10-minute buffer. A 55 min $19, B 66 min $9, C 60 min $14. Enter letter.",
  "Predict Sara’s order before breakfast. Take a photo and log bagels ($30 target). Decode VHHG by shifting letters back three, wrapping at A.",
  "At the market or a nearby shop find two local products. Three stalls sell tea, fruit and bread once each. Red sells neither bread nor tea. Gold sells bread. Which color sells tea, Red, Gold or Blue?",
  "Choose a no-pork lunch contract and log lunch. Find the highest protein pair within $24. A wraps $14 19g + juice $9 1g, B beans $12 15g + eggs $11 14g, C tofu $15 24g + rice $10 7g. Enter letter.",
  "Pick a safe connection. Buses leave every 12 minutes starting minute 0. Arrive minute 13, ride 8 minutes, then wait for a shuttle leaving every 9 minutes starting at 0. Earliest shuttle minute?",
  "Take a scenic photo. Face north, turn right three times, then twice around completely. Which compass direction are you facing?",
];
export function seed(demo = true) {
  return {
    epoch: crypto.randomUUID(),
    invitation:
      "Kunal, reserve February 13. Bring layers, an appetite and a suspicious attitude toward paperwork. Report at 8:45 AM.",
    letter: "",
    timeline: "",
    joke: "",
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
    missions: titles.map((title, i) => ({
      title,
      prompt: prompts[i],
      venue: [
        "Santa Clara",
        "Bagel stop",
        "Ferry Building",
        "Lunch stop",
        "SF transit",
        "Tunnel Tops or Crissy Field",
      ][i],
      answer: demo ? answers[i] : "",
      hint: [
        "Add the buffer first",
        "V becomes S",
        "Eliminate red first",
        "Check C’s total cost",
        "Round up twice",
        "Ignore full rotations",
      ][i],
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
  switch (type) {
    case "expense":
      check(
        costs[i] &&
          /^[1-9]\d{0,6}$/.test(value) &&
          (!photo || g.photos.some((p) => p.id === photo && p.mission !== 6)),
      );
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
      if (i === 1 || i === 5)
        check(
          g.photos.some((p) => p.mission === i),
          "Add mission photo",
        );
      if (i === 1 || i === 3)
        check(
          g.expenses.some((e) => !e.void && e.category === (i === 1 ? 0 : 1)),
          "Log meal first",
        );
      if (i === 3) check(m.note, "Select lunch");
      if (value.trim().toLowerCase() !== m.answer.trim().toLowerCase()) {
        g.double = false;
        text = "Incorrect • retry";
        break;
      }
      m.boost = g.double;
      g.double = false;
      m.status = "submitted";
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
          g.expenses[i].void = true;
          break;
        case "approve":
          check(m.status === "submitted");
          m.status = "approved";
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
          ] as const)
            if (typeof d[k] === "string") g[k] = d[k];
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
            m.xp = d.xp;
          }
          break;
        }
        case "reset":
          check(value === "RESET DEMO" && process.env.DEMO === "true");
          Object.assign(g, seed());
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
  return { ...g, rank: rank(g.xp) };
}
