/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import type { Game } from "../lib/engine";
import { edges, items, lunches, prices, zones } from "../lib/catalog";
type Props = {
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
function Evidence({
  game,
  index,
  act,
  required = false,
}: Pick<Props, "game" | "index" | "act"> & { required?: boolean }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const file = new FormData(e.currentTarget).get("photo") as File;
        act("upload", index, "Mission " + (index + 1), "", file);
      }}
    >
      <label>
        Choose a photo • JPEG, PNG or WebP up to 3.5 MB
        <input
          name="photo"
          required
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <button className={required ? "primary" : ""}>Upload photo</button>
      <p>
        Saved photos for this mission •{" "}
        {game.photos.filter((p) => p.mission === index).length}
      </p>
    </form>
  );
}
function ActiveMission(props: Props) {
  const { game: g, index: i, act, pending } = props;
  const m = g.missions[i],
    category = i === 1 ? 0 : i === 3 ? 1 : -1;
  const needMeal =
    category >= 0 &&
    !g.expenses.some((e) => !e.void && e.category === category);
  const needPhoto =
    (i === 1 || i === 5) && !g.photos.some((p) => p.mission === i);
  const hintPrice = prices[4] - (g.research.includes(3) ? 5 : 0);
  const free = g.research.includes(6);
  const lunch = i === 3 && !m.note;
  const [answer, write] = useState("");
  return (
    <>
      {g.log
        .findLast(
          (l) =>
            l.text === "reject " + (i + 1) || l.text === "submit " + (i + 1),
        )
        ?.text.startsWith("reject") && (
        <p className="note">
          Sara asked for another try. Review the task, add a photo if needed,
          then submit again.
        </p>
      )}
      <p className="prompt">{m.prompt}</p>
      {lunch ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act(
              "lunch",
              i,
              String(new FormData(e.currentTarget).get("target")),
            );
          }}
        >
          <label>
            Choose a lunch target
            <select name="target">
              {lunches.map((l, n) => (
                <option key={l} value={n}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <button className="primary">Choose target</button>
        </form>
      ) : needPhoto ? (
        <>
          <b>Next • Add the required photo</b>
          <Evidence {...props} required />
        </>
      ) : needMeal ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act(
              "expense",
              category,
              String(
                Math.round(
                  Number(new FormData(e.currentTarget).get("amount")) * 100,
                ),
              ),
            );
          }}
        >
          <label>
            How much did Sara pay for {i === 1 ? "breakfast" : "lunch"}?
            <input
              aria-label="Meal cost"
              type="number"
              inputMode="decimal"
              name="amount"
              min=".01"
              step=".01"
              required
              placeholder="$0.00"
            />
          </label>
          <button disabled={pending > 0} className="primary">
            {pending ? "Waiting for Wallet to sync" : "Save to Wallet"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act("submit", i, answer);
          }}
        >
          {i === 0 && m.prompt.includes("10-minute buffer") && (
            <p className="note">
              Add 10 minutes to each trip. Cross out routes over the time limit,
              then compare prices. Type the winning letter below.
            </p>
          )}
          {i === 3 && <p>Lunch • {lunches[Number(m.note)]} ✓</p>}
          {(i === 1 || i === 5) && <p>Photo saved ✓</p>}
          {category >= 0 && <p>Meal logged ✓</p>}
          <label>
            Your answer
            <input
              aria-label="Puzzle answer"
              autoComplete="off"
              required
              value={answer}
              onChange={(e) => write(e.target.value)}
              placeholder={
                i === 0 && m.prompt.includes("Enter letter")
                  ? "A, B or C"
                  : "Enter answer"
              }
            />
          </label>
          <button className="primary" disabled={!answer.trim()}>
            Submit for review
          </button>
          <p className="fine">
            The game checks your answer. You can retry. Sara reviews the task on
            her phone before you collect your reward.
          </p>
        </form>
      )}
      {m.hint ? (
        <p className="note">
          <b>Clue</b> • {m.hint}
        </p>
      ) : (
        <details>
          <summary>Need a hint?</summary>
          {free || g.bag[4] > 0 ? (
            <button onClick={() => act("use", i, "4")}>
              {free ? "Reveal free hint" : "Use one saved hint"}
            </button>
          ) : (
            <>
              <p>
                Buy a hint with game coins, then reveal it here. Sara can also
                send you a clue for free.
              </p>
              <button
                disabled={g.coins < hintPrice}
                onClick={() => act("buy", 4)}
              >
                Buy hint • {hintPrice} coins
              </button>
            </>
          )}
        </details>
      )}
      {!needPhoto && (
        <details>
          <summary>Add another photo or proof</summary>
          <Evidence {...props} />
        </details>
      )}
      {i === 3 && m.note && (
        <details>
          <summary>Change lunch target</summary>
          {lunches.map((l, n) => (
            <button key={l} onClick={() => act("lunch", i, String(n))}>
              {l}
            </button>
          ))}
        </details>
      )}
    </>
  );
}
export function PlayerHome(props: Props) {
  const { game: g, index: i, act, go } = props,
    m = g.missions[i];
  const stops = choices(g);
  const inventory = items.flatMap((name, n) =>
    g.bag[n] ? [name + " × " + g.bag[n]] : [],
  );
  return (
    <>
      {m ? (
        <article className="boarding" key={i}>
          <div className="strip">
            MISSION 0{i + 1} / 06 <span>+{m.xp} base XP</span>
          </div>
          <h1>{m.title}</h1>
          <b className="venue">{m.venue}</b>
          {m.status === "available" && (
            <>
              <p>
                {i === 0
                  ? "You’re the trip planner. Solve a route puzzle here before leaving home. You only need your phone."
                  : "Open envelope " +
                    (i + 1) +
                    " at this stop. Start here to see the full challenge."}
              </p>
              <button className="primary" onClick={() => act("start", i)}>
                Start mission
              </button>
            </>
          )}
          {m.status === "active" && <ActiveMission {...props} />}
          {m.status === "submitted" && (
            <div aria-live="polite">
              <h2>Waiting for Sara</h2>
              <p>
                Your answer was correct. Sara checks your work on her phone.
                This card updates automatically.
              </p>
              <button className="primary" onClick={() => go("Route")}>
                Plan a stop while you wait
              </button>
            </div>
          )}
          {m.status === "approved" && (
            <>
              <h2>Sara approved it!</h2>
              <p>
                Collect your points, coins and one mission fragment to move on.
              </p>
              <button className="primary" onClick={() => act("collect", i)}>
                Collect reward
              </button>
            </>
          )}
          {m.status === "paused" && (
            <>
              <p>
                Sara paused this mission. It will reopen here when she resumes
                it.
              </p>
              <button className="primary" onClick={() => go("Route")}>
                Explore optional stops
              </button>
            </>
          )}
        </article>
      ) : (
        <article className="boarding">
          <h2>All envelopes accounted for</h2>
          <p>
            {g.final
              ? "Your performance review is ready."
              : "Sara can open the ending at any time."}
          </p>
          <button
            className="primary"
            onClick={() => go(g.final ? "Finale" : "More")}
          >
            {g.final ? "Open your finale" : "Read your recap"}
          </button>
        </article>
      )}
      {g.event >= 0 && (
        <button
          onClick={() => document.querySelector("#twist")?.scrollIntoView()}
        >
          Optional challenge waiting ↓
        </button>
      )}
      <section className="decisions">
        <small>STRATEGY • OPTIONAL</small>
        <h2>Choose your next move</h2>
        <button onClick={() => go("Route")}>
          <b>Plan your route →</b>
          <span>
            {stops.length
              ? stops.map((n) => zones[n]).join(" · ")
              : "Review your stops and bonuses"}
          </span>
        </button>
        <button onClick={() => go("Inventory")}>
          <b>Inventory →</b>
          <span>
            {inventory.join(", ") || "Your bag is empty"}
            {g.double ? " • Double XP armed" : ""}
          </span>
        </button>
        <button onClick={() => go("Shop")}>
          <b>Shop →</b>
          <span>{g.coins} coins • Buy a hint or a one-time advantage</span>
        </button>
        <button onClick={() => go("Technology")}>
          <b>Technology tree →</b>
          <span>
            {g.research.length} upgrades • Spend coins on lasting powers
          </span>
        </button>
      </section>
      <details>
        <summary>Mission history & invitation</summary>
        <p>{g.invitation}</p>
        {g.missions.map((mission, n) => (
          <p key={n}>
            {n + 1}. {mission.title || "Sealed"} • {mission.status}
          </p>
        ))}
      </details>
    </>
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
          <p>Answer matched. Check the task and any photos before approving.</p>
          <p>{g.missions[n].prompt}</p>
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
                  active: "Kunal is solving this now.",
                  available: "Kunal can start on Home.",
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
        {m?.status === "active" && (
          <button disabled={m.hinted} onClick={() => act("hint", i)}>
            {m.hinted ? "Clue sent" : "Send a free clue"}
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
