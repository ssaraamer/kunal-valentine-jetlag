/* eslint-disable @next/next/no-img-element */
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Ticket,
  Map as Atlas,
  Wallet,
  Backpack,
  Radio,
  NotebookPen,
  Settings,
  Stamp,
  Coins,
  Clock,
  MapPin,
  Plane,
  Lock,
  Check,
  ArrowRight,
  Compass,
  Shield,
  ScanEye,
  Landmark,
  Flag,
  Heart,
} from "lucide-react";
import {
  briefs,
  drafts,
  pastry,
  treaties,
  routes,
  priorities,
  curses,
  districts,
  pins,
  bingo,
  lines,
  edges,
  news,
  classes,
  eligible,
  goods,
  price,
  upgrades,
  branches,
  config,
  rewards,
  alliances,
  type Trip,
} from "../lib/trip";
import type { Game } from "../lib/engine";
import { Action } from "./Flight";
import { PrintDesk } from "./PrintDesk";
type State = Game & {
  sponsor: boolean;
  demo: boolean;
  links: string[];
  rank: string;
};
type Send = (
  type: string,
  i?: number,
  value?: string,
  photo?: string,
  file?: File,
) => Promise<void>;
const usd = (n: number) => "$" + (n / 100).toFixed(2);
const names = districts.map((x) => x[0].split(" /")[0]);
const tasks = [
  ["Fruit", "Bread", "Drink", "Cheaper alternative"],
  bingo,
  [
    "Find the green square named for the first US president.",
    "Find the twin-spired church facing that square.",
    "Find the public library named for this neighborhood.",
  ],
  [
    "Union Square",
    "Powell/Market cable car turnaround",
    "Flood Building exterior",
  ],
  [
    "Frame a boat or the bay with something orange.",
    "Take a forced-perspective photo with a distant landmark.",
    "Make a two-person travel poster pose.",
  ],
];
const steps: Record<string, string[]> = {
  welcome: ["Open Envelope 01", "Give the welcome pass & strategies"],
  draft: ["Lock one strategy", "Wait for Kunal’s choice"],
  park: [
    "Ask Sara for departure instructions",
    "Give fragment 01 • redirect once parked",
  ],
  news: ["Accept your compensation", "Hand over the override • 02"],
  destination: [
    "Go to the bakery with Sara",
    "Check pickup or choose a backup",
  ],
  contracts: ["Choose a pastry contract", "Give the pastry contracts"],
  rank: ["Lock your answer privately", "Seal your choice privately"],
  taste: ["Reveal together • Sara scores", "Check the match and score it"],
  map: ["Pick your next district", "Give piece 02 & the field kit"],
  predict: ["Predict the walk first", "Wait for the distance prediction"],
  field: ["Complete the card • show Sara", "Check the field card in person"],
  review: ["Show Sara your evidence", "Check evidence • stamp passport"],
  priority: ["Ask Sara to draw a priority", "Give piece 03 • draw a priority"],
  questions: ["Ask up to three questions", "Answer truthfully • yes or no"],
  treaties: ["Choose one treaty", "Keep your priority secret"],
  lunch: ["Enjoy lunch with Sara", "Verify any shared tradition"],
  draw: ["Draw one curse", "Give curse & route cards"],
  curse: [
    "Accept or cancel the curse",
    "Agree on a safe alternative if needed",
  ],
  routes: ["Pick a safe final route", "Check time • authorize the stake"],
  capital: ["Find the bridge with Sara", "Verify arrival and pending goals"],
  assemble: ["Get piece 06 • assemble the picture", "Give pieces 05 & 06"],
  code: ["Enter six characters", "Replace any missing pieces"],
  recap: ["Read your trip record", "Share the final transmission"],
};
function Count({ n }: { n: number }) {
  const prev = useRef(n),
    [value, V] = useState(n);
  useEffect(() => {
    const start = performance.now(),
      from = prev.current;
    prev.current = n;
    const id = setInterval(() => {
      const t = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : Math.min(1, (performance.now() - start) / 480);
      V(Math.round(from + t * (n - from)));
      if (t === 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [n]);
  return <>{value}</>;
}
function NavLink({ place }: { place: string }) {
  return place ? (
    <a
      target="_blank"
      rel="noreferrer"
      href={
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(place)
      }
    >
      <MapPin size={18} />
      Open map · {place}
    </a>
  ) : null;
}
function Fields({
  labels,
  submit,
  onSave,
  defaults = [],
  optional = false,
}: {
  labels: string[];
  submit: string;
  onSave: (values: string[]) => void;
  defaults?: string[];
  optional?: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        onSave(labels.map((_, i) => String(data.get("f" + i)).trim()));
      }}
    >
      {labels.map((label, i) => (
        <label key={label}>
          {label}
          <input
            name={"f" + i}
            required={!optional}
            defaultValue={defaults[i]}
            autoComplete="off"
            pattern="[^|]*"
          />
        </label>
      ))}
      <Action>{submit}</Action>
    </form>
  );
}
function Pick({
  cards,
  label,
  choose,
  blocked = () => "",
}: {
  cards: string[][];
  label: string;
  choose: (n: number) => void;
  blocked?: (n: number) => string;
}) {
  const [pick, P] = useState(-1);
  return (
    <>
      {cards.map(([title, copy], n) => {
        const Icon =
          cards === drafts
            ? [Landmark, Flag, ScanEye][n]
            : [Ticket, Compass, Shield][n];
        return (
          <button
            className="option"
            key={title}
            aria-pressed={n === pick}
            disabled={!!blocked(n)}
            onClick={() => P(n)}
          >
            <Icon />
            <span>
              <strong>{title}</strong>
              {blocked(n) || copy}
            </span>
            {pick === n && <Check />}
          </button>
        );
      })}
      <Action
        disabled={pick < 0 || !!blocked(pick)}
        onClick={() => choose(pick)}
      >
        {label}
      </Action>
    </>
  );
}
function Network({
  g,
  send,
  home,
}: {
  g: State;
  send: Send;
  home: () => void;
}) {
  const h = g.trip!,
    r = g.route;
  const coords = [
    [80, 51],
    [52, 50],
    [57, 19],
    [51, 83],
    [23, 40],
    [16, 79],
  ];
  const [n, N] = useState(
    h.area >= 0
      ? h.area
      : h.stage === "capital" || h.stop === 5
        ? 5
        : ([2, 1, 0, 3, 4].find((x) => eligible(h, r, x)) ?? 5),
  );
  if (h.stop < 2)
    return (
      <>
        <h2>Network sealed</h2>Finish breakfast to open the map.
      </>
    );
  const can = eligible(h, r, n),
    active = h.stage === "map";
  return (
    <>
      <div className="sf">
        <svg viewBox="0 0 320 218" preserveAspectRatio="none">
          {edges.flatMap((adj, j) =>
            adj
              .filter((x) => x > j)
              .map((x) => (
                <line
                  key={x + "-" + j}
                  x1={coords[j][0] + "%"}
                  y1={coords[j][1] + "%"}
                  x2={coords[x][0] + "%"}
                  y2={coords[x][1] + "%"}
                  stroke="#2864C7"
                  strokeWidth="3"
                  strokeDasharray="5 3"
                />
              )),
          )}
        </svg>
        {coords.map(([x, y], i) => (
          <button
            key={i}
            aria-label={names[i]}
            aria-pressed={i === n}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => N(i)}
          >
            {r.includes(i) ? (
              <Check />
            ) : i === 5 && h.stop < 4 ? (
              <Lock />
            ) : (
              i + 1
            )}
            <span>{names[i]}</span>
          </button>
        ))}
      </div>
      <small>Schematic • tap a pin to scout</small>
      <h2>{districts[n][0]}</h2>
      {n === 5 && h.stop < 4 ? (
        "Capital opens in Mission 05."
      ) : (
        <>
          <b className="bounty">{rewards[n]}</b>
          {r.includes(n) ? (
            <div className="inkstamp">Captured</div>
          ) : active && can ? (
            <Action
              onClick={() => {
                send("choose", n);
                home();
              }}
            >
              Explore {names[n]}
            </Action>
          ) : !can && n !== 5 ? (
            <p>
              Connect by way of{" "}
              {edges[n]
                .filter((i) => i !== 5)
                .map((i) => names[i])
                .join(" or ")}
              .
            </p>
          ) : null}
          <p>{districts[n][1].split("Reward:")[0]}</p>
          <NavLink
            place={
              (n === 5 && h.config.viewpoint) || pins[n] + ", San Francisco"
            }
          />
          {h.preview && (
            <details open>
              <summary>Routes from here</summary>
              {edges[n].map((x) => (
                <button key={x} onClick={() => N(x)}>
                  {names[x]} ·{" "}
                  {r.includes(x)
                    ? "Captured"
                    : x === 5 && h.stop < 4
                      ? "Locked"
                      : rewards[x]}
                </button>
              ))}
            </details>
          )}
        </>
      )}
      <details>
        <summary>Field orders & alliances</summary>
        <p>{briefs[2][2]}</p>Check the paper network on page 16 or spend intel
        in Gear.
        {h.reveals.map((x, i) => (
          <p key={i}>{x}</p>
        ))}
      </details>
    </>
  );
}
function Field({ g, send }: { g: State; send: Send }) {
  const h = g.trip!,
    n = h.area,
    [mark, M] = useState<number[]>([]);
  return (
    <>
      <h2>{districts[n][0]}</h2>
      <p>{districts[n][1].split("Reward:")[0]}</p>
      {h.stage === "predict" ? (
        <Fields
          labels={["Your prediction in miles"]}
          submit="Lock distance"
          onSave={(x) => send("distance", 0, x[0])}
        />
      ) : (
        <>
          {n === 1 ? (
            <div className="bingo">
              {bingo.map((x, i) => (
                <button
                  key={i}
                  aria-pressed={mark.includes(i)}
                  onClick={() =>
                    M(
                      mark.includes(i)
                        ? mark.filter((k) => k !== i)
                        : mark.concat(i),
                    )
                  }
                >
                  {x}
                </button>
              ))}
            </div>
          ) : (
            <ol>
              {tasks[n].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          )}
          {n === 0 && (
            <p>
              Write each price on paper. Show the basket and cheaper swap to
              Sara.
            </p>
          )}
          {h.estimate > 0 && <b>Locked • {h.estimate} miles</b>}

          <Action
            disabled={n === 1 && !lines(mark) && !h.adjustment}
            onClick={() => send("report", n, mark.join(","))}
          >
            Show Sara my evidence
          </Action>
          {h.reveals.length > 0 && (
            <details>
              <summary>Collected intelligence</summary>
              {h.reveals.map((x, i) => (
                <p key={i}>{x}</p>
              ))}
            </details>
          )}
          <NavLink place={pins[n] + ", San Francisco"} />
        </>
      )}
      {!h.estimate && (
        <button onClick={() => send("switch", 0)}>Change territory</button>
      )}
    </>
  );
}
function Gear({ g, send }: { g: State; send: Send }) {
  const h = g.trip!,
    [tab, T] = useState(0),
    [b, B] = useState(0);
  return (
    <>
      <h2>{g.rank}</h2>
      <p>
        {g.xp} XP · {h.intel} intel · {h.shield} immunity
      </p>
      {h.strategy >= 0 && <small>{drafts[h.strategy][0]}</small>}
      {h.stop < 2 ? (
        <p>Finish breakfast to open the shop and research.</p>
      ) : (
        <>
          <div className="segments">
            {["Shop", "Inventory", "Research"].map((x, i) => (
              <button key={x} aria-pressed={tab === i} onClick={() => T(i)}>
                {x}
              </button>
            ))}
          </div>
          {tab === 0 ? (
            goods.map((x, i) => (
              <button
                key={x}
                className="option"
                disabled={
                  h.stop >= 5 ||
                  (!i && h.area < 0) ||
                  (i === 3 && g.double) ||
                  (i === 4 && h.preview)
                }
                onClick={() => send("buy", i)}
              >
                <Ticket />
                {x}
                <b>
                  {!i && (h.free || (h.branch[1] && !h.used.includes(h.area)))
                    ? "Free"
                    : price(h, g.route, i) + " ◉"}
                </b>
              </button>
            ))
          ) : tab === 1 ? (
            <>
              <p>
                {h.free} free hints ·{" "}
                {g.double ? "Double XP armed" : "Standard XP"} ·{" "}
                {h.preview ? "Preview active" : "Preview locked"}
              </p>
              <small>Spend 1 intel</small>
              <details>
                <summary>Reveal an alliance bonus</summary>
                {alliances.map((x, i) => (
                  <button
                    key={x}
                    disabled={
                      !h.intel ||
                      h.stop >= 5 ||
                      h.reveals.some((r) => r.startsWith(x))
                    }
                    onClick={() => send("intel", 0, String(i))}
                  >
                    {x}
                  </button>
                ))}
              </details>
              {["Current field clue", "Future twist"].map((x, i) => (
                <button
                  key={x}
                  disabled={
                    !h.intel ||
                    h.stop >= 5 ||
                    (i === 0 && h.area < 0) ||
                    (i === 1 &&
                      (h.curse >= 0 ||
                        h.reveals.some((x) => x.startsWith("Next curse"))))
                  }
                  onClick={() => send("intel", i + 1)}
                >
                  {x}
                </button>
              ))}
            </>
          ) : (
            <>
              <div className="segments">
                {branches.map((x, i) => (
                  <button key={x} onClick={() => B(i)} aria-pressed={b === i}>
                    {x}
                  </button>
                ))}
              </div>
              {upgrades[b].map((x, i) => (
                <button
                  key={x}
                  className="option"
                  disabled={h.branch[b] !== i || h.stop >= 5}
                  onClick={() => send("research", b, String(i))}
                >
                  {h.branch[b] > i ? <Check /> : <Compass />}
                  {x}
                  <b>{h.config.tiers[i]} ◉</b>
                </button>
              ))}
            </>
          )}
          {h.reveals.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
          {h.branch[1] >= 3 && <p>Curse • {curses[h.private.curse][0]}</p>}
        </>
      )}
      {h.treaty >= 0 && (
        <p>
          {treaties[h.treaty][0]} · {h.fulfilled ? "Fulfilled" : "Pending"}
        </p>
      )}
    </>
  );
}
function Ledger({
  g,
  send,
  balance,
}: {
  g: State;
  send: Send;
  balance: number;
}) {
  const [i, I] = useState(0);
  return (
    <>
      <small>Sara pays • Kunal records</small>
      <h2>{usd(balance)} left</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            data = new FormData(form);
          send(
            "expense",
            i,
            String(Math.round(Number(data.get("amount")) * 100)),
            data.has("preorder") ? "preorder" : "",
          );
          form.reset();
          I(0);
        }}
      >
        {g.trip!.preorder && (
          <p>Preorder already included. Log only additional charges.</p>
        )}
        <label>
          Category
          <select value={i} onChange={(e) => I(+e.target.value)}>
            {classes.map((x, i) => (
              <option value={i} key={x}>
                {x} · target ${g.trip!.config.targets[i]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Amount in dollars
          <input
            required
            name="amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
          />
        </label>
        {g.sponsor && !i && !g.trip!.preorder && (
          <label>
            <input name="preorder" type="checkbox" /> Bakery preorder
          </label>
        )}
        <Action>Log expense</Action>
      </form>
      <p>
        Keep ${g.trip!.config.targets[5]} for emergencies. Treat optional. Coins
        have no cash value.
      </p>
      {g.expenses.map((x, i) => (
        <div key={x.id}>
          {classes[x.category]} {usd(x.cents)}{" "}
          {x.photo === "preorder" ? "preorder" : ""}{" "}
          {x.void
            ? "Reversed"
            : g.sponsor && (
                <button onClick={() => send("reverse", i)}>Reverse</button>
              )}
        </div>
      ))}
    </>
  );
}
function Pastries({ g, send }: { g: State; send: Send }) {
  const h = g.trip!,
    s = g.sponsor,
    k = h.contract,
    ingredient = k === 2;
  const size = k === 0 ? 2 : 3;
  return (
    <>
      <h2>{pastry[k][0]}</h2>
      {h.stage === "rank" ? (
        <>
          <p>
            {s
              ? ingredient
                ? "Choose a safe pastry together."
                : "Enter your order before the reveal."
              : pastry[k][1]}
          </p>
          {h.selected && <b>Safe pick · {h.selected}</b>}
          {(s ? h.sealed : h.guess) ? (
            <p>Sealed. Waiting for {s ? "Kunal" : "Sara"}.</p>
          ) : ingredient && !s && !h.sealed ? (
            <p>Sara is selecting a safe pastry. Keep the menu closed.</p>
          ) : (
            <Fields
              labels={
                ingredient && s
                  ? ["Safe pastry"]
                  : Array.from(
                      { length: size },
                      (_, i) =>
                        (ingredient ? "Ingredient " : "Place ") + (i + 1),
                    )
              }
              submit="Seal my answer"
              onSave={(x) => send("seal", 0, x.join("|"))}
            />
          )}
        </>
      ) : (
        <>
          <p>Kunal · {h.guess.replaceAll("|", " / ")}</p>
          {s ? (
            <>
              <p>Sara · {h.private.ranking.replaceAll("|", " / ")}</p>
              <b>
                {ingredient
                  ? "Count distinct ingredients on the actual menu"
                  : "Count exact positions only"}
              </b>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(
                    "score",
                    Number(new FormData(e.currentTarget).get("hits")),
                  );
                }}
              >
                <select
                  aria-label="Matches"
                  required
                  name="hits"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Choose matches
                  </option>
                  {Array.from({ length: size + 1 }, (_, i) => (
                    <option value={i} key={i}>
                      {i} correct
                    </option>
                  ))}
                </select>
                <Action>Verify breakfast</Action>
              </form>
            </>
          ) : (
            <p>
              Compare with Sara. Enjoy breakfast together while she checks the
              result.
            </p>
          )}
        </>
      )}
    </>
  );
}
function Questions({ g, send }: { g: State; send: Send }) {
  const h = g.trip!,
    s = g.sponsor,
    pending = h.answers.length < h.questions.length;
  return (
    <>
      <h2>
        {s
          ? "You’re the " + priorities[h.private.priority]
          : "Read Sara’s mind"}
      </h2>
      {s ? (
        <p>Match • {treaties[h.private.priority][0]}. Keep this private.</p>
      ) : (
        <p>
          Is her priority funds, territory or memories? A match doubles your
          treaty reward.
        </p>
      )}
      {h.questions.map((q, i) => (
        <p key={i}>
          {q} • <b>{h.answers[i] || "Waiting for Sara"}</b>
        </p>
      ))}
      {s ? (
        pending ? (
          <>
            <Action onClick={() => send("answer", 0, "Yes")}>Yes</Action>
            <button onClick={() => send("answer", 0, "No")}>No</button>
          </>
        ) : (
          <p>Wait for Kunal’s question or choice.</p>
        )
      ) : (
        !pending && (
          <>
            {h.questions.length < 3 && (
              <Fields
                key={h.questions.length}
                labels={["Yes or no • " + (h.questions.length + 1) + "/3"]}
                submit="Ask Sara"
                onSave={(x) => send("ask", 0, x[0])}
              />
            )}
            <button
              className={h.questions.length === 3 ? "launch" : ""}
              onClick={() => send("negotiate", 0)}
            >
              Choose a treaty
            </button>
          </>
        )
      )}
    </>
  );
}
function Player({ g, send, home }: { g: State; send: Send; home: () => void }) {
  const h = g.trip!,
    c = h.config;
  const run = (t: string) => (i: number) => send(t, i);
  const next = (t: string, label: string) => (
    <Action onClick={() => send(t, 0)}>{label}</Action>
  );
  switch (h.stage) {
    case "welcome":
      return (
        <>
          <p>{briefs[0][2]}</p>
          {next("begin", "See strategies")}
        </>
      );
    case "draft":
      return (
        <Pick cards={drafts} label="Lock strategy" choose={run("draft")} />
      );
    case "park":
      return (
        <>
          <div className="inkstamp">
            01 · {h.strategy < 0 ? "Departure" : drafts[h.strategy][0]}
          </div>
          <h2>Ask Sara for departure instructions</h2>
          <p>
            Take fragment 01. Put your phone away during the drive. Sara will
            send your next dispatch after parking.
          </p>
        </>
      );
    case "news":
      return (
        <>
          <div className="flash">Breaking news • +{c.overrideCoins} coins</div>
          <h2>Executive override</h2>
          <p>{news}</p>
          {next("accept", "Accept compensation")}
        </>
      );
    case "destination":
      return (
        <>
          <h2>{h.destination}</h2>
          <p>{briefs[1][2]}</p>
          <p>{h.backup ? "Backup active" : c.pickup}</p>
          <NavLink place={h.destination} />
          {next("arrive", "At the bakery • see contracts")}
        </>
      );
    case "contracts":
      return (
        <>
          <small>No pork • check allergies with Sara</small>
          <Pick
            cards={pastry}
            label="Choose contract"
            choose={run("contract")}
            blocked={(i) =>
              c.count < [2, 3, 1][i] ? "Needs more pastries" : ""
            }
          />
        </>
      );
    case "rank":
    case "taste":
      return <Pastries g={g} send={send} />;
    case "map":
      return (
        <>
          <b>
            {h.stop === 2
              ? g.route.length + " / 2 captured • choose your route"
              : "One more field challenge"}
          </b>
          <Network g={g} send={send} home={home} />
        </>
      );
    case "field":
    case "predict":
      return <Field g={g} send={send} />;
    case "review":
      return (
        <>
          <h2>{names[h.area]} • in review</h2>
          <p>
            Show Sara your evidence. She’ll initial the passport and verify the
            capture.
          </p>
        </>
      );
    case "priority":
      return (
        <>
          <h2>Ask Sara to draw a secret priority</h2>
          <p>{briefs[3][2]}</p>
        </>
      );
    case "questions":
      return <Questions g={g} send={send} />;
    case "treaties":
      return (
        <>
          {h.private.priority >= 0 && (
            <b>Intel • {priorities[h.private.priority]}</b>
          )}
          <Pick cards={treaties} label="Sign treaty" choose={run("lock")} />
        </>
      );
    case "lunch":
      return (
        <>
          <h2>{treaties[h.treaty][0]}</h2>
          <small>
            {h.matched ? "Matched • double reward" : "Standard reward"} ·{" "}
            {h.fulfilled ? "Fulfilled" : "Pending"}
          </small>
          <p>{treaties[h.treaty][1]}</p>
          <p>Enjoy a pork-free lunch. Record it in Wallet.</p>
          {next("lunched", "Finish lunch")}
        </>
      );
    case "draw":
      return (
        <>
          <h2>One twist left</h2>
          <p>{briefs[4][2]}</p>
          {h.branch[1] >= 3 && <b>Preview · {curses[h.private.curse][0]}</b>}
          {next("draw", "Draw curse")}
        </>
      );
    case "curse":
      return (
        <>
          <div className="flash">Curse • 05</div>
          <h2>{curses[h.curse][0]}</h2>
          <p>{curses[h.curse][1]}</p>
          <Action onClick={() => send("resolve", 0, "accept")}>
            Accept curse
          </Action>
          <button
            disabled={!h.shield}
            onClick={() => send("resolve", 0, "immunity")}
          >
            Use immunity ({h.shield})
          </button>
          <button
            disabled={g.coins < c.cancel}
            onClick={() => send("resolve", 0, "coins")}
          >
            Pay {c.cancel} coins
          </button>
        </>
      );
    case "routes":
      return (
        <Pick
          cards={routes.map(([x, y]) => [
            x,
            y
              .replace("40 game", c.stake + " game")
              .replace("250 XP", c.gambitXP + " XP")
              .replace("100 XP", c.secureXP + " XP"),
          ])}
          label="Set route"
          choose={run("route")}
          blocked={(i) =>
            i !== 2
              ? ""
              : h.fulfilled || h.treaty < 0
                ? "Needs an outstanding treaty"
                : !h.safe
                  ? "Sara must confirm safe timing"
                  : g.coins < c.stake
                    ? "Need " + c.stake + " coins"
                    : ""
          }
        />
      );
    case "capital":
      return (
        <>
          <h2>Secure the Capital</h2>
          <p>
            {districts[5][1].split("Complete")[0]} Tell Sara when you arrive.
          </p>
          <NavLink place={c.viewpoint} />
        </>
      );
    case "assemble":
      return (
        <>
          <h2>Six pieces • one picture</h2>
          <p>{briefs[5][2]}</p>
          <div className="bingo">
            {[1, 2, 3, 4, 5, 6].map((x) => (
              <b key={x}>{x}</b>
            ))}
          </div>
          {next("assemble", "I have the final piece")}
        </>
      );
    case "code":
      return (
        <>
          <h2>Read left to right</h2>
          <p>Top row first. Ask Sara to replace any missing piece.</p>
          {g.demo && <b>Practice code • DEMO00</b>}
          <Fields
            labels={["Transmission code"]}
            submit="Send transmission"
            onSave={(x) => send("transmit", 0, x[0])}
          />
        </>
      );
  }
}
function Album({
  g,
  send,
  privateOnly = false,
}: {
  g: State;
  send: Send;
  privateOnly?: boolean;
}) {
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          send(
            "upload",
            privateOnly ? 6 : g.trip!.stop,
            String(data.get("caption")),
            "",
            data.get("source") as File,
          );
          e.currentTarget.reset();
        }}
      >
        <label>
          {privateOnly ? "Private finale photo" : "Photo • public spaces only"}
          <input
            name="source"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
          />
        </label>
        <input aria-label="Caption" name="caption" placeholder="Caption" />
        <button>Save photo</button>
      </form>
      {g.photos.map((x, i) => (
        <figure key={x.id}>
          <img src={g.links[i]} alt={x.caption} />
          <figcaption>{x.caption}</figcaption>
        </figure>
      ))}
    </>
  );
}
function Edit({ g, send }: { g: State; send: Send }) {
  const h = g.trip!,
    c = h.config;
  const [imported, importNote] = useState("");
  const save = (data: object) => send("config", 0, JSON.stringify(data));
  return (
    <>
      <h2>Set the trip</h2>
      <details open>
        <summary>Bakery & route</summary>
        <Fields
          optional
          labels={[
            "Bakery and address",
            "Pickup details",
            "Backup and address",
            "Queue cutoff",
            "Available pastries",
            "Safe viewpoint",
            "Schedule",
          ]}
          defaults={[
            c.bakery,
            c.pickup,
            c.backup,
            c.cutoff,
            String(c.count),
            c.viewpoint,
            c.schedule,
          ]}
          onSave={([
            bakery,
            pickup,
            backup,
            cutoff,
            count,
            viewpoint,
            schedule,
          ]) =>
            save({
              bakery,
              pickup,
              backup,
              cutoff,
              count: Number(count),
              viewpoint,
              schedule,
            })
          }
          submit="Save route"
        />
      </details>
      <details>
        <summary>Private answers & ending</summary>
        {g.demo ? (
          "Use a private game to set answers, photos, memories and letter."
        ) : (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(
                  "private",
                  0,
                  JSON.stringify(
                    Object.fromEntries(new FormData(e.currentTarget)),
                  ),
                );
              }}
            >
              <label>
                Autofill from private handoff (.md)
                <input
                  type="file"
                  accept=".md,text/markdown"
                  onChange={async (e) => {
                    const form = e.currentTarget.form!,
                      file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    const key = text.match(
                      /Answers sponsor-only: ([^\n]+?)\. Marina:/,
                    )?.[1];
                    const heading = text.match(/then “([^”]+)” and Sara/)?.[1];
                    if (!key || !heading) {
                      importNote("Check the handoff file");
                      return;
                    }
                    (
                      form.elements.namedItem("key") as HTMLTextAreaElement
                    ).value = key;
                    (
                      form.elements.namedItem("heading") as HTMLInputElement
                    ).value = heading;
                    importNote(
                      "Key and heading ready. Enter the code from the private sheet and save.",
                    );
                  }}
                />
              </label>
              {imported}
              <label>
                Six-character code
                <input
                  required
                  pattern="[a-zA-Z0-9]{6}"
                  name="code"
                  defaultValue={h.private.code}
                />
              </label>
              <label>
                North Beach answer key
                <textarea name="key" defaultValue={h.private.key} />
              </label>
              <label>
                Final heading
                <input name="heading" defaultValue={h.heading} />
              </label>
              <label>
                Memories
                <textarea name="timeline" defaultValue={g.timeline} />
              </label>
              <label>
                Letter
                <textarea name="letter" defaultValue={g.letter} />
              </label>
              <button>Save privately</button>
            </form>
            <Album g={g} send={send} privateOnly />
          </>
        )}
      </details>
      <details>
        <summary>Field clues</summary>
        {names.map((x, i) => (
          <Fields
            key={x}
            labels={[x]}
            defaults={[h.private.clues[i]]}
            submit="Save clue"
            onSave={(v) => send("clues", i, v[0])}
          />
        ))}
      </details>
      <details>
        <summary>Balance & thresholds</summary>
        <p>Use commas for lists. Set starting values before departure.</p>
        {Object.entries(config).map(([k, v]) =>
          typeof v === "string" || k === "count" ? null : (
            <details key={k}>
              <summary>
                {k.replace(/[A-Z]/g, (x) => " " + x.toLowerCase())} ·{" "}
                {String(c[k as keyof typeof c])}
              </summary>
              <Fields
                labels={[k]}
                defaults={[String(c[k as keyof typeof c])]}
                submit="Apply"
                onSave={(x) =>
                  save({
                    [k]: Array.isArray(v)
                      ? x[0].split(",").map(Number)
                      : Number(x[0]),
                  })
                }
              />
            </details>
          ),
        )}
      </details>
    </>
  );
}
function Live({ g, send }: { g: State; send: Send }) {
  const h = g.trip!,
    a = h.area,
    c = h.config;
  const press = (t: string, label: string, i = 0, v = "") => (
    <Action onClick={() => send(t, i, v)}>{label}</Action>
  );
  const content = (): ReactNode => {
    switch (h.stage) {
      case "welcome":
      case "draft":
        return (
          <>
            <p>
              Hand over the welcome pass and strategy cards. Give piece 01 after
              Kunal locks his choice.
            </p>
            {!g.started && press("clock", "Start clock")}
          </>
        );
      case "park":
        return (
          <>
            <h2>Wait until parked</h2>
            <p>
              Give departure instructions. When safely parked, redirect to{" "}
              {h.backup ? c.backup : c.bakery}. {c.cutoff}
            </p>
            {press("redirect", "Hijack breakfast")}
          </>
        );
      case "news":
      case "destination":
      case "contracts":
        return (
          <p>
            Give the override and contract cards. Check pickup, no pork and
            allergies. Adjust available pastries in Edit. {c.cutoff}
          </p>
        );
      case "rank":
      case "taste":
        return <Pastries g={g} send={send} />;
      case "map":
        return (
          <p>
            {h.stop === 2
              ? "Verify two captures before lunch. Give piece 03 at lunch if time runs short."
              : "One remaining capture. Check the time before leaving."}{" "}
            {g.route.map((i) => names[i]).join(" • ")}
          </p>
        );
      case "predict":
      case "field":
      case "review":
        return (
          <>
            <h2>{names[a]}</h2>
            <p>{districts[a][1].split("Reward:")[0]}</p>
            {a === 2 && (
              <b>
                {h.private.key ||
                  "Use the private checklist on sponsor page 3."}
              </b>
            )}
            {a === 1 && h.report && (
              <p>
                Check distinct photos or observations •{" "}
                {h.report
                  .split(",")
                  .map((x) => bingo[+x])
                  .join(", ")}
              </p>
            )}
            {a === 3 && (
              <p>
                Prediction {h.estimate} miles. Use the same map route. Leave
                blank to waive bonus.
              </p>
            )}
            {h.stage === "review" && (
              <>
                {a === 3 ? (
                  <Fields
                    optional
                    labels={["Measured miles"]}
                    submit="Verify capture"
                    onSave={(x) => send("capture", a, x[0])}
                  />
                ) : (
                  press("capture", "Verify capture", a)
                )}
                <button onClick={() => send("again", 0)}>
                  Ask for another look
                </button>
              </>
            )}
          </>
        );
      case "priority":
        return press("priority", "Draw secret priority");
      case "questions":
        return <Questions g={g} send={send} />;
      case "treaties":
        return (
          <p>
            Your priority • {priorities[h.private.priority]}. Wait for Kunal to
            sign.
          </p>
        );
      case "lunch":
        return (
          <p>
            Give piece 04. Enjoy lunch together. The treaty pays on fulfillment.
          </p>
        );
      case "draw":
      case "curse":
      case "routes":
        return (
          <>
            <p>
              Check the route, daylight and return buffer.{" "}
              {h.curse >= 0 && curses[h.curse][1]}
            </p>
            {press(
              "safe",
              h.safe
                ? "Withdraw stake approval"
                : "Allow Gambit • time is safe",
              0,
              h.safe ? "no" : "yes",
            )}
          </>
        );
      case "capital":
        return (
          <>
            <p>
              Confirm the bridge and complete outstanding challenges. Check
              Wallet before arrival.
            </p>
            {press("arrival", "Confirm arrival")}
          </>
        );
      case "assemble":
      case "code":
        return (
          <>
            <p>
              Give the last piece. Two rows of three, left to right.{" "}
              {h.private.code || "Set the code in Edit."}
            </p>
            {press("finale", "Release without code")}
          </>
        );
    }
  };
  return (
    <>
      <small>
        Kunal •{" "}
        {h.stage === "rank" && h.guess
          ? "Answer locked"
          : h.stage === "questions" && h.answers.length < h.questions.length
            ? "Waiting for your answer"
            : steps[h.stage][0]}
      </small>
      {h.stage !== "review" && !h.paused && (
        <h2>
          {h.stage === "map" && h.stop === 4
            ? "Final detour"
            : h.stage === "map" && g.route.length
              ? "One capture left"
              : steps[h.stage][1]}
        </h2>
      )}
      {h.paused ? press("pauseTrip", "Resume play") : content()}
      {h.stop === 1 && !h.backup && h.contract < 0 && (
        <button disabled={!c.backup.trim()} onClick={() => send("backup", 0)}>
          {c.backup ? "Use backup bakery" : "Set backup in Edit"}
        </button>
      )}
      {h.treaty === 2 && !h.fulfilled && h.stop < 5 && (
        <button onClick={() => send("culture", 0)}>
          Verify memory or tradition
        </button>
      )}
      {h.stop === 4 && h.path > 0 && h.stage !== "capital" && (
        <button onClick={() => send("direct", 0)}>End detour safely</button>
      )}
      <details>
        <summary>Emergency controls</summary>
        {!h.paused && (
          <button onClick={() => send("pauseTrip", 0)}>Pause play</button>
        )}
        <button disabled={h.paused} onClick={() => send("clock", 0)}>
          {g.started ? "Pause clock" : "Restart clock"}
        </button>
        <button onClick={() => send("skip", h.stop)}>Skip mission</button>
        <button onClick={() => send("override", h.stop)}>
          Complete checkpoint
        </button>
        <button onClick={() => send("finale", 0)}>Release finale</button>
        <Fields
          labels={["Safe substitution"]}
          optional
          submit="Send change"
          onSave={(x) => send("adjust", 0, x[0])}
        />
        {briefs.slice(0, h.stop + 1).map((_, i) => (
          <button
            key={i}
            disabled={h.fragments.includes(i)}
            onClick={() => send("fragment", i)}
          >
            Issue piece 0{i + 1}
          </button>
        ))}
      </details>
    </>
  );
}
function Finale({
  g,
  balance,
  letter,
  open,
}: {
  g: State;
  balance: number;
  letter: boolean;
  open: () => void;
}) {
  const h = g.trip!;
  return letter ? (
    <div className="postcard">
      <Heart fill="#F58220" color="#F58220" />
      <small>For Kunal · from Sara</small>
      <h2>{h.heading || "Final dispatch"}</h2>
      {g.timeline && <p>{g.timeline}</p>}
      {g.photos.map((p, i) => (
        <figure key={p.id}>
          <img src={g.links[i]} alt={p.caption} />
          <figcaption>{p.caption}</figcaption>
        </figure>
      ))}
      <p>{g.letter}</p>
      <button onClick={open}>View scorecard</button>
    </div>
  ) : (
    <>
      <small>Final classification · 0214</small>
      <h2>{g.rank}</h2>
      <div className="bigscore">{g.xp} XP</div>
      <p>
        {usd(balance)} left · {g.photos.length}{" "}
        {g.photos.length === 1 ? "photo" : "photos"} · {h.fragments.length}/6
        pieces
      </p>
      {g.route.map((n) => (
        <span className="inkstamp" key={n}>
          {names[n]}
        </span>
      ))}
      <p>
        {[
          ...h.reveals.filter((x) => alliances.includes(x)),
          h.fulfilled && treaties[h.treaty][0],
          h.success && "Grand Gambit",
        ]
          .filter(Boolean)
          .join(" • ")}
      </p>
      <Action onClick={open}>Open final dispatch</Action>
    </>
  );
}
function instruction(g: State, letter: boolean) {
  const h = g.trip!,
    a = h.stage,
    s = g.sponsor;
  if (h.paused)
    return s ? "Paused • resume when safe" : "Paused • wait for Sara";
  if (a === "rank") {
    if (s ? h.sealed : h.guess)
      return "Sealed • wait for " + (s ? "Kunal" : "Sara");
    if (h.contract === 2 && !s && !h.sealed) return "Wait for Sara’s pastry";
  }
  if (a === "questions") {
    if (h.questions.length > h.answers.length)
      return s ? "Reply yes or no" : "Wait for Sara’s answer";
    if (h.questions.length === 3)
      return s ? "Wait for Kunal’s choice" : "Choose one treaty";
  }
  if (a === "recap" && letter) return "Read the final dispatch";
  if (a === "map" && s) {
    if (h.stop === 4) return "Verify the last detour";
    if (g.route.length) return "Wait for the next district";
  }
  if (a === "routes" && s && h.safe) return "Timing approved • wait for route";
  return steps[a][+s];
}
export function Hybrid({
  g,
  send,
  msg,
  clock,
}: {
  g: State;
  send: Send;
  msg: string;
  clock: string;
}) {
  const h = g.trip!,
    s = g.sponsor,
    n = h.stop,
    a = h.stage,
    c = h.config;
  const [tab, T] = useState(0),
    [letter, L] = useState(false);
  const tabs = s
    ? ["Live", "Prepare", "Edit", "Wallet"]
    : ["Mission", "Map", "Wallet", "Gear"];
  const icons = s
    ? [Radio, NotebookPen, Settings, Wallet]
    : [Ticket, Atlas, Wallet, Backpack];
  const balance =
    c.startFund * 100 -
    g.expenses.reduce((x, y) => x + (y.void ? 0 : y.cents), 0);
  const home = () => T(0);
  const goal = instruction(g, letter);
  const title =
    a === "park" && !s
      ? "Departure"
      : a === "recap"
        ? "Field report"
        : briefs[n][0];
  const area =
    h.area >= 0
      ? names[h.area]
      : a === "park" && !s
        ? "Santa Clara"
        : briefs[n][1];
  const big =
    !tab && !s && ["welcome", "park", "news", "priority", "draw"].includes(a);
  const screen = tab ? "tab-" + tab : a;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, letter]);
  const content = () => {
    if (tabs[tab] === "Wallet")
      return <Ledger g={g} send={send} balance={balance} />;
    if (tab === 1)
      return s ? (
        <PrintDesk g={g} reset={() => send("reset", 0, "RESET DEMO")} />
      ) : (
        <Network g={g} send={send} home={home} />
      );
    if (tab === 2) return <Edit g={g} send={send} />;
    if (tab === 3) return <Gear g={g} send={send} />;
    if (g.final)
      return (
        <Finale
          g={g}
          balance={balance}
          letter={letter}
          open={() => L(!letter)}
        />
      );
    if (s) return <Live g={g} send={send} />;
    if (h.paused) return <h2>Take a break. Sara will resume play.</h2>;
    return <Player g={g} send={send} home={home} />;
  };
  return (
    <main
      className={
        "hybrid " + (!big && !tab ? "compactTrip " : "") + "phase-" + a
      }
    >
      <div className="tower">
        <div className="totals">
          <b>
            <Plane size={17} /> {s ? "SARA" : "KUNAL"}
          </b>
          <span>{usd(balance)}</span>
          <span>
            <Coins />
            <Count n={g.coins} />
          </span>
          <span>
            <Clock />
            {clock.slice(0, 5)}
            {!g.started && <span aria-label="Paused">II</span>}
          </span>
        </div>
        <button className="directive" onClick={home}>
          <span>
            <small>
              {g.demo ? "DEMO • " : ""}
              {s ? "Envelope" : "Mission"} 0{a === "park" && !s ? 1 : n + 1} /{" "}
              {title}
            </small>
            <strong>{goal}</strong>
          </span>
          <ArrowRight />
        </button>
        {msg && <div role="status">{msg}</div>}
      </div>
      <section
        className={"panorama " + (big ? "wide" : "")}
        style={{
          backgroundImage:
            "linear-gradient(0deg,#081d3bf5,transparent),url(/trip/" +
            (a === "park" && !s ? 1 : [1, 2, 3, 4, 5, 6][n]) +
            ".jpg)",
        }}
      >
        <small>
          <MapPin size={15} />
          {tab ? (s ? "Mission Control" : "San Francisco") : area}
        </small>
        <h1>
          {tab ? tabs[tab] : s && !g.final ? "Live • 0" + (n + 1) : title}
        </h1>
      </section>
      <section
        className={"pass " + (!tab && letter && g.final ? "cream" : "")}
        key={tab ? tab : "mission-" + a}
      >
        {!tab && !g.final && (
          <div className="serial">
            <span>
              {a === "park" && !s
                ? "01 / 06 · COMPLETE"
                : "0" + (n + 1) + " / 06 · " + g.missions[n].xp + " XP"}
            </span>
            <span>
              <Stamp size={16} /> {h.fragments.length} / 6
            </span>
          </div>
        )}
        {!!h.adjustment && <p className="flash">Sara • {h.adjustment}</p>}
        {!tab &&
          h.stamp &&
          ["park", "map", "priority", "draw", "assemble", "recap"].includes(
            a,
          ) &&
          !letter && (
            <div className="earned" key={h.stamp}>
              <Stamp size={16} />
              {h.stamp}
            </div>
          )}
        {!tab && s && a !== "review" && h.stop === 4 && h.path >= 0 && (
          <small>Route · {routes[h.path][0]}</small>
        )}
        {!tab &&
          h.treaty >= 0 &&
          n >= 3 &&
          n <= 4 &&
          a !== "lunch" &&
          !["review", "predict", "field", "map"].includes(a) && (
            <details>
              <summary>
                {treaties[h.treaty][0]} · {h.fulfilled ? "met" : "pending"}
              </summary>
              {treaties[h.treaty][1]}
              {h.matched && " ×2"}
            </details>
          )}
        {!tab && h.decision === "accept" && n === 4 && a !== "review" && (
          <details>
            <summary>Active • {curses[h.curse][0]}</summary>
            {curses[h.curse][1]}
          </details>
        )}
        {content()}
      </section>
      <section className="airbase">
        {(!s || !tab) && !g.final && (
          <details>
            <summary>Photos & evidence</summary>
            <Album g={g} send={send} />
          </details>
        )}
        <details>
          <summary>
            Passport · {g.xp} XP · {g.rank}
          </summary>
          <p>
            {g.route.map((i) => names[i]).join(" • ")} · {h.fragments.length}{" "}
            pieces
          </p>
          {g.log
            .slice(-15)
            .reverse()
            .map((x) => (
              <div key={x.id}>
                {x.role} · {x.text} · {x.xp} XP
              </div>
            ))}
          <button onClick={() => send("logout", 0)}>Sign out</button>
        </details>
      </section>
      <nav>
        {tabs.map((t, i) => {
          const Icon = icons[i];
          return (
            <button
              key={t}
              aria-pressed={tab === i}
              onClick={() => {
                T(i);
                window.scrollTo(0, 0);
              }}
            >
              <Icon />
              {t}
            </button>
          );
        })}
      </nav>
    </main>
  );
}
