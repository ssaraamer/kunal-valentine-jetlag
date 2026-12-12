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
} from "../lib/catalog";
import {
  PlayerHome,
  Live,
  choices,
  minutes,
  places,
  stopReward,
} from "./Guided";
import PrintKit from "./PrintKit";
type State = Game & { links: string[]; demo: boolean; sponsor: boolean };
const money = (n: number) =>
  (n / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const api = "/api/game";
const labels: Record<string, string> = {
  Route: "Map",
  More: "Help",
  Technology: "Tech tree",
  Locker: "Photos",
  Print: "Print kit",
  Control: "Twists & bonuses",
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
    [tab, T] = useState("Home"),
    [now, N] = useState(0),
    [pending, P] = useState(0),
    [offline, O] = useState(false),
    [sel, S] = useState(0),
    [sound, B] = useState(false),
    [step, F] = useState(0);
  const busy = useRef(false);
  const stage = g?.missions.map((m) => m.status).join("/");
  useEffect(() => {
    if (tab === "Home" && stage) window.scrollTo(0, 0);
  }, [stage, tab]);
  useEffect(() => {
    if (!stage || offline || pending || !msg) return;
    const timer = setTimeout(() => M(""), 4500);
    return () => clearTimeout(timer);
  }, [msg, offline, pending, stage]);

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
      !confirm(
        type === "use"
          ? "Use " + items[Number(value)] + " now?"
          : "Confirm " + (actions[type] || type) + "?",
      )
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
        const session = await send();
        const data = await session.json();
        if (!session.ok) {
          M(data.error || "Please try signing in again");
          return;
        }
        set(data);
        go("Home");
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
          {!demo && (
            <>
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
            </>
          )}
          <p role="status">{msg}</p>
          {demo && (
            <div className="demo">
              <small>DEMO • PRACTICE ONLY</small>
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

  const priority =
    ["submitted", "approved", "active", "available", "paused"]
      .map((status) => missions.findIndex((m) => m.status === status))
      .find((i) => i >= 0) ?? -1;
  const selectable = missions.flatMap((m, n) =>
    ["active", "available", "submitted", "approved", "paused"].includes(
      m.status,
    )
      ? [n]
      : [],
  );
  const next = !sponsor && selectable.includes(sel) ? sel : priority;
  const tabs = sponsor
    ? ["Home", "Prepare", "Edit", "Wallet", "More"]
    : ["Home", "Route", "Wallet", "Shop", "More"];
  const active =
    missions[next]?.status === "active"
      ? next
      : missions.findIndex((m) => m.status === "active");
  const openStops = choices(g);
  const price = (i: number) => prices[i] - (g.research.includes(3) ? 5 : 0);
  const guided = { game: g, index: next, act, go, pending };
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
          {g.demo ? "DEMO • " : ""}
          {sponsor ? "SARA" : "KUNAL / " + rank(xp)} • {clock}{" "}
          {g.started ? "left" : "paused"}
        </small>
        <div className="resources" key={xp + "-" + coins}>
          <div>
            <b>{xp} XP</b>Score
          </div>
          <div>
            <b>{coins}</b>Coins
          </div>
          <div>
            <b>{completed}/6</b>Solved
          </div>
          <div>
            <b>{money(20000 - spent())}</b>Budget left
          </div>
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
      {tab !== "Home" &&
        ((sponsor && missions.some((m) => m.status === "submitted")) ||
          (!sponsor && missions[next]?.status === "approved")) && (
          <button className="primary" onClick={() => go("Home")}>
            {sponsor ? "Review needed" : "Collect your reward"} →
          </button>
        )}
      {g.final && (
        <button onClick={() => go("Finale")}>♥ Open performance review</button>
      )}
      {tab !== "Home" && (
        <button className="back" onClick={() => go("Home")}>
          ← {sponsor ? "Live game" : "Home"}
        </button>
      )}
      {tab === "Home" && !sponsor && selectable.length > 1 && (
        <label>
          Open mission
          <select value={next} onChange={(e) => S(Number(e.target.value))}>
            {selectable.map((n) => (
              <option key={n} value={n}>
                {n + 1}. {missions[n].title} • {statusNames[missions[n].status]}
              </option>
            ))}
          </select>
        </label>
      )}
      {tab === "Home" &&
        (sponsor ? <Live {...guided} /> : <PlayerHome {...guided} />)}
      {g.event >= 0 && ["Home", "Control"].includes(tab) && (
        <article id="twist">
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
      {tab === "Home" && sponsor && (
        <details>
          <summary>Manage all six missions</summary>
          {missions.map((m, i) => (
            <article key={i}>
              <b>
                {i + 1}. {m.title} • {statusNames[m.status]}
              </b>
              <p>{m.prompt}</p>
              {(["skipped", "locked", "paused"].includes(m.status)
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
            </article>
          ))}
        </details>
      )}
      {tab === "Prepare" && sponsor && (
        <>
          <article className="guide">
            <small>BEFORE FEBRUARY 13</small>
            <h2>Prepare the trip</h2>
            <p>
              <b>1. Personalize the game.</b> Replace the practice puzzles and
              fill in your private ending. Check the stops, weather, parking and
              return time.
            </p>
            <button onClick={() => go("Edit")}>Edit game content</button>
            <p>
              <b>2. Send the invitation.</b> Copy it from the print kit a few
              days before. Keep the rest secret.
            </p>
            <p>
              <b>3. Print seven sheets.</b> Pack six sealed envelopes, a welcome
              letter, pens and charged phones.
            </p>
            <button className="primary" onClick={() => go("Print")}>
              Print kit
            </button>
            <p>
              <b>4. On the day</b> tap Live to start the clock, see which
              envelope to give Kunal and approve his work.
            </p>
          </article>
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
          <h2>Choose your next stop</h2>
          <p>
            {route.length
              ? "Your path • " + route.map((n) => zones[n]).join(" → ")
              : "Start at the Waterfront, Chinatown or Downtown."}{" "}
            Visit one of the available places, then finish its task to earn the
            reward. Times are estimates.
          </p>
          <p className="note">
            {openStops.length
              ? "Available now • " + openStops.map((n) => zones[n]).join(", ")
              : "No adjacent stops left. Check your bonuses or use a Territory Scanner."}
          </p>
          <details>
            <summary>How routes work</summary>
            <p>
              Lines connect neighboring districts. After each stop you can visit
              any unclaimed neighbor. A Territory Scanner opens all districts.
              Third stop earns an extra 50 XP. In poor weather, research the
              same subject from shelter.
            </p>
            <svg
              viewBox="0 0 340 236"
              aria-label="Connected San Francisco districts"
            >
              {edges.map((links, i) =>
                links.map((j) => (
                  <line
                    key={i + "-" + j}
                    x1={[270, 170, 260, 85, 70, 205][i]}
                    y1={[38, 100, 176, 164, 46, 220][i]}
                    x2={[270, 170, 260, 85, 70, 205][j]}
                    y2={[38, 100, 176, 164, 46, 220][j]}
                    stroke="#2864c7"
                    strokeWidth="3"
                  />
                )),
              )}
              {zones.map((name, i) => (
                <g
                  key={name}
                  transform={
                    "translate(" +
                    [270, 170, 260, 85, 70, 205][i] +
                    "," +
                    [38, 100, 176, 164, 46, 220][i] +
                    ")"
                  }
                >
                  <rect
                    x="-57"
                    y="-15"
                    width="114"
                    height="30"
                    rx="8"
                    fill={openStops.includes(i) ? "#2864c7" : "#102c54"}
                  />
                  <text textAnchor="middle" fill="white" y="5" fontSize="15">
                    {name}
                  </text>
                </g>
              ))}
            </svg>
          </details>
          {[
            ...openStops,
            ...zones.map((_, i) => i).filter((i) => !openStops.includes(i)),
          ].map((i) => (
            <article key={i}>
              <small>
                {route.includes(i)
                  ? "✓ VISITED"
                  : openStops.includes(i)
                    ? "AVAILABLE • allow " + minutes[i] + " min"
                    : "CONNECT VIA " +
                      edges[i].map((n) => zones[n]).join(" or ")}
              </small>
              <h2>{zones[i]}</h2>
              <b>{places[i]}</b>
              <p>{tasks[i]}</p>
              {!route.includes(i) && <p>{stopReward(g, i)}</p>}
              {openStops.includes(i) && (
                <button onClick={() => act("visit", i)}>
                  I did this task • Claim reward
                </button>
              )}
              <p>Connects to {edges[i].map((n) => zones[n]).join(", ")}</p>
              <details>
                <summary>Bonus task • 45 XP</summary>
                <p>
                  {g.hidden[i] ||
                    "Visit this stop or unlock route intelligence to reveal the task."}
                </p>
                {g.bonus.includes(i) ? (
                  "✓ Verified"
                ) : sponsor && route.includes(i) ? (
                  <button onClick={() => act("bonus", i)}>Verify</button>
                ) : (
                  "Sara verifies this bonus."
                )}
              </details>
            </article>
          ))}
        </>
      )}
      {["Shop", "Inventory", "Technology"].includes(tab) && (
        <div className="strategy">
          {["Shop", "Inventory", "Technology"].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
              {labels[t] || t}
            </button>
          ))}
        </div>
      )}
      {tab === "Shop" && (
        <>
          <h2>Shop • {coins} coins</h2>
          <p>
            Spend game coins here. Purchases go to Inventory. You choose when to
            use them.
          </p>
          {items.map((name, i) => (
            <article key={name}>
              <small>{g.bag[i]} OWNED</small>
              <h2>{name}</h2>
              <p>{uses[i]}</p>
              <button disabled={coins < price(i)} onClick={() => act("buy", i)}>
                Buy • {price(i)} coins
              </button>
            </article>
          ))}
        </>
      )}
      {tab === "Inventory" && (
        <>
          <h2>Inventory</h2>
          <p>
            {active < 0
              ? "Start a mission on Home to use mission items."
              : "Mission items target " + missions[active].title + "."}
          </p>
          {g.double && <b>Double XP is armed for your next answer.</b>}
          {!g.bag.some(Boolean) &&
            !g.research.includes(6) &&
            !g.research.includes(11) && (
              <p>Your bag is empty. Visit Shop to buy items.</p>
            )}
          {items.map((name, i) => {
            const free =
              (i === 4 && g.research.includes(6)) ||
              (i === 6 && g.research.includes(11));
            if (!g.bag[i] && !free) return null;
            const blocked = [
              g.leak,
              g.event < 0 || g.event > 3,
              g.double,
              g.scan,
              active < 0 || missions[active].hinted,
              false,
              active < 0,
            ][i];
            return (
              <article key={name}>
                <h2>
                  {name} × {g.bag[i]}
                </h2>
                <p>{uses[i]}</p>
                {blocked ? (
                  <p>
                    {i === 1
                      ? "Available when a curse is active."
                      : active < 0 && (i === 4 || i === 6)
                        ? "Requires an active mission."
                        : "Already active."}
                  </p>
                ) : (
                  <button
                    onClick={() => act("use", Math.max(0, active), String(i))}
                  >
                    Use {free ? "for free" : "one"}
                  </button>
                )}
              </article>
            );
          })}
        </>
      )}
      {tab === "Technology" && (
        <>
          <h2>Technology tree</h2>
          <p>
            Spend coins to keep an advantage for the rest of the trip. Follow
            each branch from top to bottom or invest in a different branch.
          </p>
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
                {i % 3 !== 0 && !g.research.includes(i - 1) && (
                  <p>Requires {tech[i - 1]}</p>
                )}
                <button
                  disabled={
                    coins < 30 + (i % 3) * 15 ||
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
            <select
              name="mission"
              defaultValue={next >= 0 ? next : sel}
              aria-label="Mission"
            >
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
            <h2>Bonuses & evidence</h2>
            <button onClick={() => act("award")}>Award 25 XP + 10 coins</button>
            <button onClick={() => go("Locker")}>Inspect evidence</button>
            <button onClick={() => go("Route")}>Verify map bonuses</button>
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
        </>
      )}
      {tab === "Edit" && sponsor && (
        <>
          <article>
            <h2>Mission editor</h2>
            <p>Edit the puzzle and its answer together before printing.</p>
            {missions.map(({ title, venue, prompt, hint, answer, xp }, i) => (
              <details key={i}>
                <summary>
                  {i + 1}. {title}
                </summary>
                {editor({ title, venue, prompt, hint, answer, xp }, i)}
              </details>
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
          <button onClick={() => go("Route")}>Route map</button>
          <button onClick={() => go("Inventory")}>Inventory</button>
          <button onClick={() => go("Technology")}>Technology tree</button>
          <button onClick={() => go("Locker")}>Evidence locker</button>
          <button onClick={() => B(!sound)}>
            Sound {sound ? "on" : "off"}
          </button>
          <button onClick={() => act("logout")}>Sign out</button>
          <article>
            <h2>Where do I go?</h2>
            <p>
              {sponsor
                ? "Live • Review answers and hand out envelopes. Prepare • Get the print kit. Edit • Change puzzles and personal content."
                : "Home • Play the current mission and check Sara’s approval."}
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
          <button
            key={t}
            aria-pressed={
              tab === t ||
              (t === "Shop" && ["Technology", "Inventory"].includes(tab))
            }
            onClick={() => go(t)}
          >
            {t === "Home" && sponsor ? "Live" : labels[t] || t}
          </button>
        ))}
      </nav>
    </main>
  );
}
