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
import QR from "qrcode";
type State = Game & { links: string[]; demo: boolean; sponsor: boolean };
const money = (n: number) =>
  (n / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const api = "/api/game";
const tabs = ["Missions", "Route", "Wallet", "Gear", "More"];
function Ticket({ i }: { i: number }) {
  const [src, set] = useState("");
  useEffect(() => {
    QR.toDataURL(location.origin + "/?mission=" + i).then(set);
  }, [i]);
  return src ? <img width="150" alt={"Mission " + (i + 1)} src={src} /> : null;
}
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
      M(s.log.at(-1)?.text || "Synced");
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
          <h2>Boarding clearance</h2>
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
          {demo && <b>DEMO • demo-player / demo-sponsor</b>}
        </article>
        <footer>The Sara Foundation for Questionable Adventures</footer>
      </main>
    );
  const { sponsor, missions, coins, xp, route } = g;
  const completed = missions.filter((m) => m.status === "completed").length;
  const active = missions.findIndex((m) => m.status === "active");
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
      {sponsor && (
        <button onClick={() => go("Control")}>Sponsor controls</button>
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
          <p>{g.invitation}</p>
          {missions.map((m, i) => (
            <article key={i} className={m.status === "locked" ? "locked" : ""}>
              <button className="row" onClick={() => S(i)}>
                0{i + 1} / {m.status} <span>+{m.xp} XP</span>
              </button>
              <h2>{m.title || "Classified"}</h2>
              {(sel === i || m.status === "active") && m.title && (
                <>
                  <b>{m.venue}</b>
                  <p>{m.prompt}</p>
                  {m.hint && <p>Clue • {m.hint}</p>}
                  {m.status === "available" && (
                    <button
                      onClick={() => {
                        S(i);
                        act("start", i);
                      }}
                    >
                      Start mission
                    </button>
                  )}
                  {m.status === "active" && (
                    <>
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
                        Add evidence
                      </button>
                    </>
                  )}
                  {m.status === "approved" && (
                    <button onClick={() => act("collect", i)}>
                      Collect reward
                    </button>
                  )}
                </>
              )}
              {sponsor && (
                <details open={m.status === "submitted"}>
                  <summary>
                    Envelope {i + 1} •{" "}
                    {m.status === "available" ? "hand over now" : "manage"}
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
                        {t}
                      </button>
                    ))}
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
              <select aria-label="Category" name="category">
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
          <h2>San Francisco • contracts</h2>
          <p>
            Start at Waterfront or its neighbors. Complete the field task before
            claiming. Indoor alternative • research the same subject from
            shelter. Times tentative.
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
            <h2>Live operations</h2>
            <button onClick={() => act("clock")}>
              {g.started ? "Pause" : "Start"} clock
            </button>
            <button onClick={() => act("award")}>Award 25 XP + 10 coins</button>
            <button onClick={() => act("finale")}>Unlock finale</button>
            <button onClick={() => go("Print")}>Print kit</button>
            <button onClick={() => go("Locker")}>Inspect evidence</button>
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
      {tab === "Print" && sponsor && (
        <div className="kit">
          <button onClick={() => print()}>Print / PDF</button>
          <article>
            <h2>Invitation • Project 0214</h2>
            {g.invitation}
          </article>
          <article>
            <h2>Welcome, Agent Kunal</h2>Our foundation has reviewed your
            qualifications. You alone have the appetite for this assignment.
            Take six envelopes, one neutral sponsor and a $200 budget. Return
            safely with a story. — The Sara Foundation for Questionable
            Adventures
          </article>
          {missions.map((m, i) => (
            <article key={i}>
              <h2>Envelope 0{i + 1} • Classified</h2>
              <Ticket i={i} />
              <hr />
              <h2>{m.title}</h2>
              {m.venue}
              <p>{m.prompt}</p>
              <p>
                Working sheet　 A B C D E F G H I J K L M N O P Q R S T U V W X
                Y Z
              </p>
              <p>Clues __________________________</p>
              <p>Eliminate ______________________</p>
              <p>Answer ________________________</p>
            </article>
          ))}
          <article>
            {g.events.map((v) => (
              <p key={v}>{v}</p>
            ))}
          </article>
          <article>
            <h2>Sara only • private key</h2>
            {missions.map((m, i) => (
              <p key={i}>
                {i + 1}. {m.answer} • {m.hint}
              </p>
            ))}
            □ Cut QR labels and twists □ Seal numbered sheets □ Carry all cards
            □ Reveal when available □ Keep key private
          </article>
        </div>
      )}
      <nav>
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
            {t}
          </button>
        ))}
      </nav>
    </main>
  );
}
