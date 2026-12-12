/* eslint-disable @next/next/no-img-element */
import { expected, field } from "../lib/field";
import type { Game } from "../lib/engine";
import { edges, tasks, zones } from "../lib/catalog";
export type Props = {
  game: Game & { links: string[] };
  index: number;
  go: (view: string) => void;
  act: (
    type: string,
    i: number,
    value?: string,
    photo?: string,
    file?: File,
  ) => Promise<void>;
  pending: number;
};
export const places = [
  "Ferry Building",
  "North Beach",
  "Union Square",
  "Fort Mason",
  "Tunnel Tops",
  "Golden Gate views",
];
export const minutes = [20, 20, 15, 35, 30, 25];
export function choices(g: Game) {
  return zones
    .map((_, i) => i)
    .filter(
      (i) =>
        !g.route.includes(i) &&
        (g.scan ||
          edges[g.route.at(-1) ?? 0].includes(i) ||
          (!g.route.length && i === 0)),
    );
}
export function stopReward(g: Game, i: number) {
  return (
    "+" +
    (30 +
      (g.research.includes(2) ? 60 : 0) +
      (g.research.includes(7) ? 25 : 0) +
      (g.route.length === 2 ? 50 : 0)) +
    " XP • +" +
    (10 + 2 * i + (g.research.includes(0) ? 10 : 0)) +
    " coins"
  );
}
export function Live({ game: g, index: i, act, go }: Props) {
  const m = g.missions[i];
  const ready = g.missions.findIndex((m) => m.status === "available");
  const next =
    ready >= 0 ? ready : g.missions.findIndex((m) => m.status === "locked");
  const pending = g.missions.flatMap((m, n) =>
    m.status === "submitted" ? [n] : [],
  );
  return (
    <>
      {pending.map((n) => (
        <article className="boarding" key={n}>
          <div className="strip">REVIEW NEEDED • {pending.length} pending</div>
          <h2>{g.missions[n].title}</h2>
          <p>
            {n === 2 && g.route.length
              ? zones[g.route[0]] +
                " • " +
                tasks[g.route[0]] +
                ". Verify in person or from the photo."
              : "Check Kunal’s field task."}
          </p>
          <b>Matched • {expected(g, n)}</b>
          {g.photos.map(
            (p, k) =>
              p.mission === n && (
                <img
                  key={p.id}
                  src={g.links[k]}
                  alt={p.caption || "Photo for review"}
                />
              ),
          )}
          <button className="primary" onClick={() => act("approve", n)}>
            Approve
          </button>
          <button onClick={() => act("reject", n)}>Ask for a retry</button>
        </article>
      ))}
      <article className="guide">
        <small>
          {pending.length ? "LIVE GAME" : "LIVE • NO REVIEWS WAITING"}
        </small>
        <h2>{m ? i + 1 + ". " + m.title : "Missions finished"}</h2>
        {m && (
          <p>
            {
              (
                {
                  active:
                    i === 1 && !g.prediction
                      ? "Kunal is guessing your order. Keep it secret."
                      : i === 2 && !g.route.length
                        ? "Kunal is picking a district."
                        : i === 3 && !m.note
                          ? "Kunal is choosing a lunch contract."
                          : i === 2
                            ? "Check his discovery in " +
                              zones[g.route[0]] +
                              "."
                            : "Kunal is solving the puzzle. The game checks his answer.",
                  available: "Kunal is reading the mission brief.",
                  paused: "Paused. Resume below when ready.",
                  submitted: "Check the submission above.",
                  approved: "Waiting for Kunal to collect his reward.",
                } as Record<string, string>
              )[m.status]
            }
          </p>
        )}
        <p className="note">
          <b>{next < 0 ? "No more envelopes" : "Envelope 0" + (next + 1)}</b>
          {next >= 0 &&
            (ready >= 0
              ? " • Hand over at " + g.missions[next].venue
              : " • Keep sealed until it’s ready.")}
        </p>
        {m && (
          <div className="keyline">
            <small>FOR SARA ONLY</small>
            <h3>Answer · {expected(g, i) || "Set in Edit"}</h3>
            {i === 1 && <p>Secret order · {g.breakfast || "Set in Edit"}</p>}
            <p>{m.prompt === field[i].prompt ? field[i].task : m.prompt}</p>
          </div>
        )}
        {!m && !g.final && (
          <button className="primary" onClick={() => act("finale", 0)}>
            Send final dispatch
          </button>
        )}
        {m?.status === "active" && (
          <button disabled={m.hinted} onClick={() => act("hint", i)}>
            {m.hinted ? "Clue sent" : "Send a free clue"}
          </button>
        )}
        {i === 4 && g.event < 0 && (
          <button onClick={() => act("trigger", 3)}>
            Offer documentary curse
          </button>
        )}
        <button onClick={() => act("clock", 0)}>
          {g.started
            ? "Pause clock"
            : g.elapsed
              ? "Resume clock"
              : "Start clock"}
        </button>
        {m?.status === "paused" && (
          <button onClick={() => act("reveal", i)}>Resume mission</button>
        )}
        <details>
          <summary>Emergency controls</summary>
          <p>
            The clock only affects optional challenges. You can open the finale
            at any score.
          </p>
          {m && (
            <>
              {["available", "active"].includes(m.status) && (
                <button onClick={() => act("pause", i)}>Pause mission</button>
              )}
              <button onClick={() => act("override", i)}>
                Complete with reward
              </button>
              <button onClick={() => act("skip", i)}>
                Skip without reward
              </button>
            </>
          )}
          <button disabled={g.final} onClick={() => act("finale", 0)}>
            Unlock finale
          </button>
        </details>
      </article>
      <div className="quick">
        <button onClick={() => go("Print")}>What to print</button>
        <button onClick={() => go("Control")}>Twists & bonuses</button>
      </div>
    </>
  );
}
