"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useEffect, useRef } from "react";
import type { Game, Action } from "../lib/engine";
import {
  costs,
  targets,
  zones,
  edges,
  tasks,
  tech,
  effects,
  items,
  uses,
  prices,
  rank,
  lunches,
} from "../lib/catalog";
import PrintKit from "./PrintKit";
type State = Game & { links: string[]; demo: boolean; sponsor: boolean };
const money = (n: number) =>
  (n / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const api = "/api/game";
const tabs = ["Missions", "Route", "Wallet", "Gear", "More"];
const labels: Record<string, string> = {
  Route: "Map",
  Gear: "Shop",
  More: "Help",
  Locker: "Photos",
  Print: "Print kit",
  Control: "Sponsor controls",
};
const statusNames: Record<string, string> = {
  available: "Ready to start",
  active: "In progress",
  locked: "Opens later",
  paused: "On hold",
  submitted: "Waiting for Sara",
  approved: "Reward ready",
  completed: "Complete",
  skipped: "Skipped",
};
const actions: Record<string, string> = {
  approve: "Approve",
  reject: "Ask for a retry",
  hint: "Show Kunal a clue",
  override: "Complete and give reward",
  skip: "Skip without reward",
  pause: "Pause mission",
  reveal: "Make available",
};
async function send(a?: object, url = api) {
  return fetch(
    url,
    a
      ? {
          method: "POST",
          headers: {
            "X-Game": "1",
            "Content-Type": a instanceof File ? a.type : "application/json",
          },
          body: a instanceof File ? a : JSON.stringify(a),
        }
      : { cache: "no-store" },
  );
}
export default function Home() {
  const [g, set] = useState<State>(),
    [demo, D] = useState(false),
    [msg, M] = useState("Connecting…"),
    [tab, T] = useState("Missions"),
    [now, N] = useState(0),
    [pending, P] = useState(0),
    [offline, O] = useState(false),
    [sel, S] = useState(0),
    [sound, B] = useState(false),
    [step, F] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    queueMicrotask(() =>
      S(Number(new URLSearchParams(location.search).get("mission")) || 0),
    );
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker
        .register("/offline.js")
        .catch(() => M("Offline shell unavailable"));
    async function poll() {
      if (busy.current) return;
      busy.current = true;
      try {
        const r = await send(),
          s = await r.json();
        if (r.status === 401) {
          D(s.demo);
          set(undefined);
          M((old) => (old === "Connecting…" ? "" : old));
          return;
        }
        if (!r.ok) {
          M(s.error);
          return;
        }
        O(false);
        set(s);
        M((old) =>
          old === "Connecting…" || old.startsWith("Offline") ? "" : old,
        );
        const q = JSON.parse(localStorage.getItem("queue") || "[]") as Action[];
        P(q.length);
        if (q.length && q[0].epoch === s.epoch) {
          const retry = await send(q[0]);
          if (retry.ok) {
            set(await retry.json());
            q.shift();
            localStorage.setItem("queue", JSON.stringify(q));
            P(q.length);
            M("Expense synchronized");
          } else M("Pending expense needs review");
        }
      } catch {
        O(true);
        M(localStorage.getItem("brief") || "Offline • reconnect to sign in");
      } finally {
        busy.current = false;
      }
    }
    poll();
    const p = setInterval(poll, 3000),
      t = setInterval(() => N(Date.now()), 1000);
    return () => {
      clearInterval(p);
      clearInterval(t);
    };
  }, []);
  useEffect(() => {
    if (!g) return;
    const n = g.missions.findIndex((m) => m.status === "active");
    if (n < 0) localStorage.removeItem("brief");
    else
      localStorage.setItem(
        "brief",
        "Offline • Mission " +
          (n + 1) +
          " • " +
          g.missions[n].xp +
          " XP. " +
          [
            "Compare routes with a safety buffer.",
            "Photograph breakfast and record its cost.",
            "Record market observations.",
            "Eat lunch and keep the receipt.",
            "Plan a safe connection.",
            "Capture the view.",
          ][n] +
          " Use the printed sheet. Save evidence locally until online.",
      );
  }, [g]);
  async function act(
    type: string,
    i = sel,
    value = "",
    photo = "",
    file?: File,
  ) {
    if (
      [
        "skip",
        "reverse",
        "finale",
        "override",
        "reset",
        "edit",
        "use",
        "trigger",
        "award",
      ].includes(type) &&
      !confirm("Confirm " + type + "?")
    )
      return;
    while (busy.current) await new Promise((r) => setTimeout(r, 50));
    busy.current = true;
    const a = {
      id: crypto.randomUUID(),
      type,
      i,
      value,
      photo,
      epoch: g?.epoch || "",
      code: type === "login" ? value : undefined,
    };
    try {
      const r = await send(
          file || a,
          file
            ? api + "?mission=" + i + "&caption=" + encodeURIComponent(value)
            : api,
        ),
        s = await r.json();
      if (!r.ok) {
        M(s.error || "Rejected");
        return;
      }
      if (type === "logout") {
        localStorage.removeItem("brief");
        location.reload();
        return;
      }
      if (type === "login") {
        set(await (await send()).json());
        M("");
        return;
      }
      set(s);
      O(false);
      const feedback: Record<string, string> = {
        start: "Mission started",
        upload: "Photo saved",
        expense: "Expense logged",
        submit: "Sent to Sara for review",
        collect: "Reward collected",
        approve: "Approved • Kunal can collect his reward",
        reject: "Sent back for another try",
        edit: "Changes saved",
        use: "Item used",
        buy: "Added to your bag",
        hint: "Clue revealed",
        clock: s.started ? "Clock running" : "Clock paused",
        lunch: "Lunch target selected",
      };
      M(
        s.log.at(-1)?.text === "Incorrect • retry"
          ? "Try another answer"
          : feedback[type] || "Game updated",
      );
      if (sound)
        try {
          const c = new AudioContext(),
            o = c.createOscillator();
          o.connect(c.destination);
          o.start();
          o.stop(c.currentTime + 0.08);
          o.onended = () => c.close();
        } catch {
          B(false);
        }
    } catch {
      O(true);
      if (type === "expense") {
        const q = JSON.parse(localStorage.getItem("queue") || "[]");
        q.push(a);
        localStorage.setItem("queue", JSON.stringify(q));
        P(q.length);
        M("Pending • check before re-entering");
      } else M("Connection lost • check history before retrying");
    } finally {
      busy.current = false;
    }
  }
  const banner = (
    <header>
      <strong>✈ JET LAG</strong>
      <span>PROJECT 0214</span>
    </header>
  );
  if (!g)
    return (
      <main>
        {banner}
        <section className="hero">
          <small>CLASSIFIED MAIL　 /　 13 FEB 2027</small>
          <h1>
            JET <em>LAG</em>
          </h1>
          <h2>The Kunal Edition</h2>
          <p>Valentine’s Day Special</p>
        </section>
        <article>
          <h2>Enter your access code</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act(
                "login",
                0,
                String(new FormData(e.currentTarget).get("code")),
              );
            }}
          >
            <input
              name="code"
              aria-label="Access code"
              type="password"
              required
              placeholder="Access code"
            />
            <button>Enter game →</button>
          </form>
          <p role="status">{msg}</p>
          {demo && (
            <div className="demo">
              <small>DEMO • demo-player / demo-sponsor</small>
              <h2>Choose a role to try</h2>
              <button
                className="primary"
                onClick={() => act("login", 0, "demo-sponsor")}
              >
                Sara · Set up & print
              </button>
              <button onClick={() => act("login", 0, "demo-player")}>
                Kunal · Play the missions
              </button>
              <p>
                Shared practice game. Use sample photos and text only. To switch
                roles, tap Help → Sign out.
              </p>
            </div>
          )}
        </article>
        <footer>The Sara Foundation for Questionable Adventures</footer>
      </main>
    );
  const { sponsor, missions, coins, xp, route } = g;
  const completed = missions.filter((m) => m.status === "completed").length;
  const active = missions.findIndex((m) => m.status === "active");
  const next =
    ["submitted", "approved", "active", "available", "paused"]
      .map((status) => missions.findIndex((m) => m.status === status))
      .find((i) => i >= 0) ?? -1;
  const current = missions[next];
  const instructions: Record<string, string> = sponsor
    ? {
        available:
          "Give Kunal this envelope when you reach the stop. He taps Start mission on his phone.",
        active:
          "Kunal is solving this one. Check his photos or send a clue if he asks.",
        submitted:
          "The answer matched. Check the task and any photos, then approve or ask Kunal to try again.",
        approved:
          "Kunal can now collect his reward on his phone. That opens the next envelope.",
        paused: "Tap Make available on this envelope to let Kunal start again.",
      }
    : {
        available:
          "Get this envelope from Sara. Read the challenge and tap Start mission.",
        active:
          "Follow the instructions, enter your puzzle answer and submit it to Sara.",
        submitted:
          "Your answer matched. Sara will check the task. Your reward appears here once she approves.",
        approved:
          "Sara approved your mission. Collect your points and coins to move on.",
        paused: "Sara has paused this mission. Ask her when to continue.",
      };
  function showMission(i: number) {
    S(i);
    const card = document.getElementById("mission-" + i);
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "start" });
  }
  const spent = (i?: number) =>
    g.expenses.reduce(
      (n, e) =>
        n + (e.void || (i !== undefined && i !== e.category) ? 0 : e.cents),
      0,
    );
  const elapsed = g.elapsed + (g.started && now ? now - g.started : 0);
  const clock = new Date(Math.max(0, 32400000 - elapsed))
    .toISOString()
    .slice(11, 19);
  const achievements = [
    completed >= 3 ? "Triple agent" : null,
    route.length >= 3 ? "Trailblazer" : null,
    g.final ? "My Favorite Travel Partner" : null,
  ]
    .filter(Boolean)
    .join(" • ");
  const recap =
    "Field review • " +
    rank(xp) +
    " / " +
    xp +
    " XP. " +
    completed +
    " fragments, " +
    route.length +
    " territories, " +
    coins +
    " fictional coins, " +
    money(spent()) +
    " spent, " +
    g.photos.length +
    " photos. Accounting has reluctantly approved the vibes. " +
    achievements;
  function go(t: string) {
    T(t);
    window.scrollTo(0, 0);
  }
  const photos = (
    <div className="grid grid-cols-2 gap-3">
      {g.photos.map((p, i) => (
        <figure key={p.id}>
          <img src={g.links[i]} alt={p.caption || "Mission evidence"} />
          <figcaption>
            #{i + 1} • M{p.mission + 1} {p.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
  function editor(data: object, i: number) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.currentTarget));
          act(
            "edit",
            i,
            JSON.stringify({
              ...d,
              ...("xp" in d ? { xp: Number(d.xp) } : {}),
              ...("events" in d
                ? { events: String(d.events).split("\n") }
                : {}),
            }),
          );
        }}
      >
        {Object.entries(data).map(([k, v]) => (
          <label key={k}>
            {k}
            <textarea
              name={k}
              defaultValue={Array.isArray(v) ? v.join("\n") : v}
            />
          </label>
        ))}
        <button>Save changes</button>
      </form>
    );
  }
  return (
    <main>
      {banner}
      <section className="hero compact">
        <small>
          {g.demo ? "DEMO / " : ""}
          {sponsor ? "SARA • MISSION CONTROL" : "KUNAL • " + rank(xp)}　 {clock}{" "}
          {g.started ? "" : "Ⅱ"}
        </small>
        <h2>{sponsor ? "Sponsor desk" : "The Kunal Edition"}</h2>
        <div className="flex justify-between" key={xp + "-" + coins}>
          <b>{xp} XP</b>
          <b>◉ {coins}</b>
          <b>◆ {completed}/6</b>
          <b>{money(20000 - spent())}</b>
        </div>
        <div className="flex justify-between scorelabels">
          <span>Score</span>
          <span>Coins</span>
          <span>Solved</span>
          <span>Budget left</span>
        </div>
      </section>
      <div role="status" className="status">
        {offline ? "OFFLINE • " : ""}
        {pending > 0 && pending + " pending • "}
        {msg}
        {pending > 0 && (
          <button
            onClick={() => {
              if (confirm("Discard pending expenses after reconciling?")) {
                localStorage.removeItem("queue");
                P(0);
              }
            }}
          >
            Discard
          </button>
        )}
      </div>
      {g.final && (
        <button onClick={() => go("Finale")}>♥ Open performance review</button>
      )}
      {tab !== "Missions" && (
        <button className="back" onClick={() => go("Missions")}>
          ← Back to missions
        </button>
      )}
      {sponsor && tab === "Missions" && (
        <div className="quick">
          <button className="primary" onClick={() => go("Print")}>
            What to print
          </button>
          <button onClick={() => go("Control")}>Sponsor controls</button>
        </div>
      )}
      {g.event >= 0 && (
        <article>
          <small>
            TWIST • {Math.max(0, Math.ceil((g.until - elapsed) / 60000))} min
            left
          </small>
          <h2>{g.events[g.event]}</h2>
          {g.event === 5 ? (
            <button onClick={() => act("play")}>Stake 10</button>
          ) : g.event === 6 ? (
            <>
              <button onClick={() => act("play", 0, "sun")}>
                sun +30 if right
              </button>
              <button onClick={() => act("play", 0, "moon")}>
                moon +30 if right
              </button>
            </>
          ) : (
            sponsor && (
              <button onClick={() => act("verify")}>Verify +35 XP</button>
            )
          )}
          <button onClick={() => act("decline")}>Dismiss</button>
        </article>
      )}
      {tab === "Missions" && (
        <>
          <article className="guide">
            <small>
              {sponsor ? "SARA • YOU RUN THE GAME" : "KUNAL • YOUR NEXT MOVE"}
            </small>
            {current ? (
              <>
                <h2>
                  0{next + 1} / {current.title}
                </h2>
                {sponsor && !g.started && !g.elapsed && (
                  <p>
                    Before leaving, pack the envelopes. Start the clock in
                    Sponsor controls when you’re ready to play.
                  </p>
                )}
                <p>{instructions[current.status]}</p>
                <button className="primary" onClick={() => showMission(next)}>
                  {sponsor && current.status === "submitted"
                    ? "Review submission"
                    : sponsor
                      ? "View envelope "
                      : "Go to mission "}
                  {sponsor && current.status === "submitted" ? "" : next + 1} →
                </button>
              </>
            ) : (
              <>
                <h2>That’s the last envelope!</h2>
                <p>
                  {sponsor
                    ? "Open Sponsor controls to unlock the finale whenever you’re ready."
                    : "Ask Sara for your performance review."}
                </p>
              </>
            )}
            <details>
              <summary>How do I play?</summary>
              <p>
                Follow the six missions in order. Sara hands over an envelope,
                Kunal solves the puzzle and Sara checks the result. Each
                completed mission earns one fragment. You can still reach the
                ending if you skip one.
              </p>
              <p>
                XP measures your score. Coins buy clues and other advantages in
                Shop. The $200 in Wallet is real spending money. Map has
                optional side challenges. Tap Help for photos, rules and your
                history.
              </p>
              <p>{g.invitation}</p>
            </details>
          </article>
          {missions.map((m, i) => (
            <article
              id={"mission-" + i}
              tabIndex={-1}
              key={i}
              className={m.status === "locked" ? "locked" : ""}
            >
              <button className="row" disabled={!m.title} onClick={() => S(i)}>
                0{i + 1} / {statusNames[m.status]} <span>+{m.xp} XP</span>
              </button>
              <h2>{m.title || "Classified"}</h2>
              {(sel === i || m.status === "active") && m.title && (
                <>
                  <b>{m.venue}</b>
                  <p>{m.prompt}</p>
                  {m.hint && <p>Clue • {m.hint}</p>}
                  {!sponsor && m.status === "available" && (
                    <button
                      onClick={() => {
                        S(i);
                        act("start", i);
                      }}
                    >
                      Start mission
                    </button>
                  )}
                  {!sponsor && m.status === "active" && (
                    <>
                      {(i === 1 || i === 5) &&
                        (g.photos.some((p) => p.mission === i) ? (
                          <p>✓ Photo saved</p>
                        ) : (
                          <button
                            onClick={() => {
                              S(i);
                              go("Locker");
                            }}
                          >
                            Upload required photo
                          </button>
                        ))}
                      {(i === 1 || i === 3) &&
                        (spent(i === 1 ? 0 : 1) > 0 ? (
                          <p>✓ Meal logged</p>
                        ) : (
                          <button onClick={() => go("Wallet")}>
                            Log {i === 1 ? "breakfast" : "lunch"} in Wallet
                          </button>
                        ))}
                      {i === 3 && (
                        <p>Choose a lunch target before submitting.</p>
                      )}
                      {i === 3 &&
                        lunches.map((l, n) => (
                          <button
                            key={l}
                            onClick={() => act("lunch", i, String(n))}
                          >
                            {m.note === String(n) ? "✓ " : ""}
                            {l}
                          </button>
                        ))}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          act(
                            "submit",
                            i,
                            String(new FormData(e.currentTarget).get("answer")),
                          );
                        }}
                      >
                        <input
                          required
                          name="answer"
                          placeholder="Puzzle answer"
                          aria-label="Puzzle answer"
                        />
                        <button>Submit for review</button>
                      </form>
                      <button
                        onClick={() => {
                          S(i);
                          go("Locker");
                        }}
                      >
                        Add a photo
                      </button>
                    </>
                  )}
                  {!sponsor && m.status === "approved" && (
                    <button onClick={() => act("collect", i)}>
                      Collect reward
                    </button>
                  )}
                </>
              )}
              {sponsor && (
                <details
                  open={
                    m.status === "submitted" ||
                    (sel === i && m.status === "paused")
                  }
                >
                  <summary>
                    Envelope {i + 1} •{" "}
                    {m.status === "submitted" ? "Review" : "Edit or manage"}
                  </summary>
                  {m.status === "submitted" && photos}
                  {(["submitted"].includes(m.status)
                    ? ["approve", "reject"]
                    : ["skipped", "locked", "paused"].includes(m.status)
                      ? ["reveal"]
                      : ["active", "available"].includes(m.status)
                        ? ["hint", "pause"]
                        : []
                  )
                    .concat(
                      !["completed", "skipped"].includes(m.status)
                        ? ["override", "skip"]
                        : [],
                    )
                    .map((t) => (
                      <button key={t} onClick={() => act(t, i)}>
                        {actions[t]}
                      </button>
                    ))}
                  <h2>Edit the printed puzzle</h2>
                  <p>
                    Changes appear on the next printout. Keep the answer
                    private.
                  </p>
                  {editor(
                    {
                      title: m.title,
                      venue: m.venue,
                      prompt: m.prompt,
                      hint: m.hint,
                      answer: m.answer,
                      xp: m.xp,
                    },
                    i,
                  )}
                </details>
              )}
            </article>
          ))}
        </>
      )}
      {tab === "Wallet" && (
        <>
          <h2>Shared budget • $200</h2>
          <p>
            Sara pays. Log each purchase once. Save the remainder for a final
            treat.
          </p>
          {spent() > 16500 && <b>Reserve in use • review spending</b>}
          <article>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                act(
                  "expense",
                  Number(d.get("category")),
                  String(Math.round(Number(d.get("amount")) * 100)),
                  String(d.get("receipt")),
                );
                e.currentTarget.reset();
              }}
            >
              <select
                defaultValue={active === 3 ? 1 : 0}
                aria-label="Category"
                name="category"
              >
                {costs.map((c, i) => (
                  <option key={c} value={i}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                name="amount"
                aria-label="Amount"
                required
                type="number"
                min=".01"
                step=".01"
                placeholder="$0.00"
              />
              <select name="receipt" aria-label="Receipt">
                <option value="">Optional receipt from locker</option>
                {g.photos.map((p, i) => (
                  <option key={p.id} value={p.id}>
                    #{i + 1} {p.caption}
                  </option>
                ))}
              </select>
              <button>Log expense</button>
            </form>
            {costs.map((c, i) => (
              <p key={c}>
                {c} • {money(spent(i))} / ${targets[i]}{" "}
                {spent(i) > targets[i] * 100 ? "▲" : ""}
              </p>
            ))}
          </article>
          {g.expenses.map((e, i) => (
            <article key={e.id}>
              {new Date(e.time).toLocaleString()} • {costs[e.category]}{" "}
              {money(e.cents)} {e.photo && "📎"}{" "}
              {e.void
                ? "Reversed"
                : sponsor && (
                    <button onClick={() => act("reverse", i)}>Reverse</button>
                  )}
            </article>
          ))}
        </>
      )}
      {tab === "Route" && (
        <>
          <h2>Map • Optional challenges</h2>
          <p>
            Pick a connected stop and do its task. Tap Claim contract to get
            bonus points and coins. Start at Waterfront, Chinatown or Downtown.
            Indoor alternative • research the same subject from shelter. Times
            tentative.
          </p>
          <svg
            viewBox="0 0 340 170"
            aria-label="Connections between six numbered districts"
          >
            {edges.map((es, i) =>
              es.map((j) => (
                <line
                  key={i + "-" + j}
                  x1={[300, 215, 235, 140, 42, 50][i]}
                  y1={[95, 40, 135, 90, 125, 36][i]}
                  x2={[300, 215, 235, 140, 42, 50][j]}
                  y2={[95, 40, 135, 90, 125, 36][j]}
                  stroke="#2864c7"
                  strokeWidth="4"
                />
              )),
            )}
            {zones.map((z, i) => (
              <g
                key={z}
                transform={
                  "translate(" +
                  [300, 215, 235, 140, 42, 50][i] +
                  "," +
                  [95, 40, 135, 90, 125, 36][i] +
                  ")"
                }
              >
                <circle
                  r="18"
                  fill={route.includes(i) ? "#f58220" : "#102c54"}
                />
                <text y="6" textAnchor="middle" fill="white">
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          {zones.map((z, i) => {
            const open =
              g.scan ||
              edges[route.at(-1) ?? 0].includes(i) ||
              (!route.length && !i);
            return (
              <article key={z}>
                <h2>
                  {i + 1}. {z}
                </h2>
                <p>
                  {tasks[i]} • +30 XP / +{10 + i * 2} coins
                </p>
                <p>
                  Links • {edges[i].map((j) => zones[j]).join(", ")}{" "}
                  {open && " • allow " + [20, 20, 15, 35, 30, 25][i] + " min"}
                </p>
                {route.includes(i) ? (
                  "✓ Claimed"
                ) : (
                  <button disabled={!open} onClick={() => act("visit", i)}>
                    Claim contract
                  </button>
                )}
                <p>
                  {g.hidden[i] || "Sealed objective"} • +45 XP{" "}
                  {g.bonus.includes(i)
                    ? "✓"
                    : sponsor &&
                      route.includes(i) && (
                        <button onClick={() => act("bonus", i)}>Verify</button>
                      )}
                </p>
              </article>
            );
          })}
        </>
      )}
      {tab === "Gear" && (
        <>
          <p>
            Spend fictional coins here. Buy adds one item to your bag. Use
            activates it. Scroll down for permanent upgrades called research.
          </p>
          <h2>Field shop {g.double && "• 2× armed"}</h2>
          {items.map((v, i) => (
            <article key={v}>
              <h2>
                {v} × {g.bag[i]}
              </h2>
              <p>{uses[i]}</p>
              <button onClick={() => act("buy", i)}>
                Buy ◉ {prices[i] - (g.research.includes(3) ? 5 : 0)}
              </button>
              <button
                onClick={() => act("use", active < 0 ? sel : active, String(i))}
              >
                Use
              </button>
            </article>
          ))}
          {tech.map((v, i) => (
            <div key={v}>
              {i % 3 === 0 && (
                <h2>
                  {
                    ["Logistics", "Commerce", "Intelligence", "Diplomacy"][
                      i / 3
                    ]
                  }
                </h2>
              )}
              <article>
                <b>{v}</b>
                <p>{effects[i]}</p>
                <button
                  disabled={
                    g.research.includes(i) ||
                    !!(i % 3 && !g.research.includes(i - 1))
                  }
                  onClick={() => act("research", i)}
                >
                  {g.research.includes(i)
                    ? "✓ Researched"
                    : "Research ◉ " + (30 + (i % 3) * 15)}
                </button>
              </article>
            </div>
          ))}
        </>
      )}
      {tab === "Locker" && (
        <article>
          <h2>Evidence locker</h2>
          <p>Under 3.5 MB • JPEG / PNG / WebP</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              act(
                "upload",
                Number(d.get("mission")),
                String(d.get("caption")),
                "",
                d.get("image") as File,
              );
            }}
          >
            <select name="mission" defaultValue={sel} aria-label="Mission">
              {sponsor && <option value={6}>Private finale photo</option>}
              {missions.map((m, i) => (
                <option key={i} value={i}>
                  Mission {i + 1}
                </option>
              ))}
            </select>
            <input name="caption" placeholder="Caption" aria-label="Caption" />
            <input
              name="image"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp"
            />
            <button>Upload</button>
          </form>
          {photos}
        </article>
      )}
      {tab === "Control" && sponsor && (
        <>
          <article>
            <h2>Run the game</h2>
            <p>
              Start the nine-hour clock at departure. Award gives Kunal a bonus.
              Unlock finale opens your private ending immediately, even with
              unfinished missions.
            </p>
            <button onClick={() => act("clock")}>
              {g.started ? "Pause" : "Start"} clock
            </button>
            <button onClick={() => act("award")}>Award 25 XP + 10 coins</button>
            <button onClick={() => act("finale")}>Unlock finale</button>
            <button onClick={() => go("Print")}>Print kit</button>
            <button onClick={() => go("Locker")}>Inspect evidence</button>
            <h2>Optional twists</h2>
            <p>
              Tap a challenge to show it on both phones for 30 minutes of game
              time. Either of you can dismiss it.
            </p>
            {g.events.map((v, i) => (
              <button key={i} onClick={() => act("trigger", i)}>
                {v}
              </button>
            ))}
          </article>
          <article>
            <h2>Private content</h2>
            {(!g.letter ||
              !g.timeline ||
              !g.joke ||
              !g.symbol ||
              missions.some((m) => !m.answer)) && (
              <b>Incomplete • supply answers, symbol and personal content</b>
            )}
            <p>Use sun or moon. Keep nine event lines in order.</p>
            {editor(
              {
                invitation: g.invitation,
                letter: g.letter,
                timeline: g.timeline,
                joke: g.joke,
                symbol: g.symbol,
                events: g.events,
              },
              0,
            )}
            {g.demo && (
              <button
                onClick={() => act("reset", 0, prompt("Type RESET DEMO") || "")}
              >
                Reset demo
              </button>
            )}
          </article>
        </>
      )}
      {tab === "More" && (
        <>
          <button onClick={() => go("Locker")}>Evidence locker</button>
          <button onClick={() => B(!sound)}>
            Sound {sound ? "on" : "off"}
          </button>
          <button onClick={() => act("logout")}>Sign out</button>
          <article>
            <h2>Where do I go?</h2>
            <p>
              <b>Missions</b> • Play the next puzzle or check its status.
            </p>
            <p>
              <b>Map</b> • Visit a district and claim a contract, an optional
              task with bonus points.
            </p>
            <p>
              <b>Wallet</b> • Record what Sara paid in dollars.
            </p>
            <p>
              <b>Shop</b> • Spend game coins on items or permanent upgrades. A
              curse is a silly temporary rule. Immunity clears it.
            </p>
            <p>
              <b>Evidence locker</b> • Upload and review photos for each
              mission.
            </p>
            <p>
              <b>Flight record</b> • Scroll down to see what happened and who
              did it.
            </p>
            {sponsor && (
              <button onClick={() => go("Print")}>What to print</button>
            )}
            <h2>Agent handbook</h2>
            <p>
              8:45–5:45 including the drive home. Never rush. Stop for breakfast
              and lunch, no pork. Use transit or walk in SF. Ask Sara for
              indoor, seated or paper alternatives. All twists optional, 30
              minutes on the game clock. No real bets. Missions stay open at
              zero. Sara can always unlock the ending.
            </p>
            <p>
              Each mission earns 25 coins. Third completion +75 XP, third
              district +50 XP. Research each branch in order. Gear targets the
              first active mission.
            </p>
            <p>
              {[0, 500, 850, 1100, 1400]
                .map((n) => rank(n) + " " + n)
                .join(" / ")}
            </p>
          </article>
          <article>
            {recap}
            <a
              download="recap.txt"
              href={
                "data:text/plain;charset=utf-8," + encodeURIComponent(recap)
              }
            >
              Export recap ↓
            </a>
          </article>
          <h2>Flight record</h2>
          {g.log
            .slice()
            .reverse()
            .map((l) => (
              <p key={l.id}>
                {new Date(l.time).toLocaleTimeString()} • {l.role} {l.text} •{" "}
                {l.xp} XP / {l.coins} ◉ • {rank(l.xp)}
              </p>
            ))}
        </>
      )}
      {tab === "Finale" && g.final && (
        <article className="reveal">
          <div aria-hidden="true" className="confetti">
            ✦ ◆ ● ✦ ◆ ● ✦ ◆ ● ✦ ◆ ● ✦
          </div>
          <h2>♥ My Favorite Travel Partner</h2>
          <p>{recap}</p>
          {step > 0 && <p>{g.timeline}</p>}
          {step > 1 && photos}
          {step > 2 && <p>{g.joke}</p>}
          {step > 3 ? (
            <p>{g.letter}</p>
          ) : (
            <button onClick={() => F(step + 1)}>Unseal next →</button>
          )}
        </article>
      )}
      {tab === "Print" && sponsor && <PrintKit game={g} />}
      <nav>
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
            {labels[t] || t}
          </button>
        ))}
      </nav>
    </main>
  );
}
