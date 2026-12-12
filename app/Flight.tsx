/* eslint-disable @next/next/no-img-element */
import { Dish } from "./Illustrations";
import { useState, type ReactNode } from "react";
import {
  Plane,
  ArrowRight,
  MapPin,
  Coins,
  Wallet,
  Timer,
  Menu,
  Radio,
  Ticket,
  Camera,
  ShoppingBag,
  Backpack,
  Network,
  Map as MapIcon,
  Lightbulb,
  Compass,
  Heart,
  Star,
  TrainFront,
  Utensils,
  Coffee,
  Car,
  Footprints,
  Check,
  Mail,
  BookOpen,
  ChevronRight,
  Shuffle,
  LockKeyhole,
} from "lucide-react";
import {
  field,
  limits,
  perks,
  roads,
  menu,
  services,
  witnesses,
  compass,
  turns,
  handoff,
} from "../lib/field";
import { zones, tasks, lunches, edges, rank } from "../lib/catalog";
import { choices, minutes, places, stopReward, type Props } from "./Guided";

const marks = [Car, Coffee, Footprints, Utensils, TrainFront, Compass];
const verbs = [
  "Compare routes",
  "Make a prediction",
  "Choose a district",
  "Choose a contract",
  "Plan your move",
  "Set the compass",
];
export function Brand() {
  return (
    <div className="brand">
      <Plane fill="currentColor" size={24} />
      JET <i>LAG</i>
    </div>
  );
}
export function Action({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button disabled={disabled} className="launch" onClick={onClick}>
      {children}
      <ArrowRight size={24} strokeWidth={3} />
    </button>
  );
}
export function Entry({
  demo,
  msg,
  login,
}: {
  demo: boolean;
  msg: string;
  login: (code: string) => void;
}) {
  return (
    <main className="entry">
      <div className="entryHead">
        <Brand />
        <small>CLASSIFIED　 /　 0214</small>
      </div>
      <div className="intro">
        <small>13 FEB 2027　 •　 BAY AREA</small>
        <h1>
          THE KUNAL
          <br />
          <i>EDITION</i>
        </h1>
        <div className="airline">
          <span>SJC</span>
          <Plane size={18} />
          <span>SFO</span>
        </div>
      </div>
      <section className="mail">
        <div className="fold" />
        <small>
          <LockKeyhole size={14} />{" "}
          {demo ? "DEMO • PRACTICE ONLY" : "FOR YOUR EYES ONLY"}
        </small>
        <h2>Ready for departure?</h2>
        {demo ? (
          <>
            <Action onClick={() => login("demo-player")}>Play as Kunal</Action>
            <button className="link" onClick={() => login("demo-sponsor")}>
              Sara’s control room <ChevronRight size={16} />
            </button>
            <div className="micro">Shared demo • Use sample data only</div>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              login(String(new FormData(e.currentTarget).get("code")));
            }}
          >
            <input
              required
              name="code"
              aria-label="Access code"
              placeholder="Your access code"
              type="password"
            />
            <Action>Open dispatch</Action>
          </form>
        )}
        <div role="status">{msg}</div>
      </section>
    </main>
  );
}
export function Strip({
  money,
  clock,
  coins,
  go,
  paused,
  sponsor,
}: {
  money: string;
  clock: string;
  coins: number;
  go: Props["go"];
  paused: boolean;
  sponsor: boolean;
}) {
  return (
    <div className="meter">
      <button onClick={() => go("Wallet")} aria-label={"Budget " + money}>
        <Wallet />
        {money}
      </button>
      <span aria-label={coins + " coins"}>
        <Coins />
        {coins}
      </span>
      <span aria-label={"Time left " + clock}>
        <Timer />
        {clock}
        {paused ? " PAUSED" : ""}
      </span>
      <button
        aria-label={sponsor ? "Live game" : "Open travel kit"}
        onClick={() => go(sponsor ? "Home" : "Kit")}
      >
        {sponsor ? <Radio /> : <Menu />}
      </button>
    </div>
  );
}
export function Kit({ game: g, go, index }: Props) {
  const stage = Math.max(
    index,
    ...g.missions.map((m, i) => (m.status === "completed" ? i : -1)),
  );
  const links = [
    ["Wallet", "Wallet", Wallet],
    ["Locker", "Photo album", Camera],
    ...(stage >= 2 ? [["Route", "Territory map", MapIcon]] : []),
    ...(stage >= 4
      ? [
          ["Shop", "Shop", ShoppingBag],
          ["Inventory", "Inventory", Backpack],
          ["Technology", "Technology tree", Network],
        ]
      : []),
    ["More", "Rules, recap & sign out", BookOpen],
  ] as [string, string, typeof Wallet][];
  return (
    <section className="tools">
      <small>PROJECT 0214 / KUNAL</small>
      <h2>Travel kit</h2>
      <p>
        {rank(g.xp)} · {g.xp} XP ·{" "}
        {g.missions.filter((m) => m.status === "completed").length}/6 stamps
      </p>
      {links.map(([view, name, Icon]) => (
        <button key={view} onClick={() => go(view)}>
          <Icon />
          {name}
          <ChevronRight />
        </button>
      ))}
      <details>
        <summary>My invitation</summary>
        <p>{g.invitation}</p>
      </details>
    </section>
  );
}
export function MapBoard({
  game: g,
  act,
  mission = false,
}: Props & { mission?: boolean }) {
  const open = choices(g);
  const [focus, pick] = useState(open[0] ?? 0);
  const points = [
    [79, 59],
    [61, 31],
    [46, 72],
    [34, 14],
    [14, 55],
    [10, 13],
  ];
  return (
    <>
      <div className="bay">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-label="District links"
        >
          <path
            fill="#f7f2df"
            d="M0 11L26 6 34 11 46 7 62 12 73 32 87 54 91 81 100 87V100H0Z"
          />
          <path fill="#aed6a5" d="M0 10L25 8 20 44 0 53Z" />
          {edges.map((e, i) =>
            e
              .filter((n) => n > i)
              .map((n) => (
                <line
                  key={i + "-" + n}
                  x1={points[i][0]}
                  y1={points[i][1]}
                  x2={points[n][0]}
                  y2={points[n][1]}
                  stroke={focus === i || focus === n ? "#f47a21" : "#83a0c4"}
                  strokeWidth="1.3"
                  strokeDasharray="2 1"
                />
              )),
          )}
        </svg>
        {zones.map((z, n) => (
          <button
            key={z}
            style={{ left: points[n][0] + "%", top: points[n][1] + "%" }}
            aria-label={z}
            aria-pressed={focus === n}
            onClick={() => pick(n)}
            className={open.includes(n) ? "" : "muted"}
          >
            <b>{g.route.includes(n) ? "✓" : n + 1}</b>
            {z}
          </button>
        ))}
      </div>
      <section className="mapResult">
        <small>
          {open.includes(focus)
            ? "~" + minutes[focus] + " MIN • " + stopReward(g, focus)
            : g.route.includes(focus)
              ? "VISITED"
              : "CONNECT VIA " + edges[focus].map((n) => zones[n]).join(" / ")}
        </small>
        <h2>
          {zones[focus]} · {places[focus]}
        </h2>
        <p>
          {mission && !g.route.length && perks[focus] && (
            <b>{perks[focus]} · </b>
          )}
          {tasks[focus]}.{" "}
          {mission
            ? "Show Sara what you found. Indoor observations count."
            : ""}
        </p>
        {open.includes(focus) && (
          <Action onClick={() => act("visit", focus)}>I found it</Action>
        )}
      </section>
    </>
  );
}
function Strategy({ game: g, act, go, index: i }: Props) {
  const [ready, proceed] = useState(false);
  if (ready) return <Puzzle game={g} act={act} go={go} index={i} pending={0} />;
  const cost = g.research.includes(3) ? 30 : 35;
  return (
    <>
      <small>CHOOSE YOUR EDGE</small>
      <h2>Risk or research?</h2>
      <p>
        Spot two types of transit. Then choose an advantage for the timetable
        puzzle.
      </p>
      <button
        className="deal"
        disabled={g.double || (!g.bag[2] && g.coins < cost)}
        onClick={() => (g.bag[2] ? act("use", i, "2") : act("buy", 2))}
      >
        <Shuffle />
        <span>
          {g.double
            ? "Double XP armed"
            : g.bag[2]
              ? "Arm double XP"
              : "Buy double XP · " + cost + " coins"}
          <small>First guess doubles base XP. Miss and lose the boost.</small>
        </span>
      </button>
      <button
        className="deal"
        disabled={g.research.includes(6) || g.coins < 30}
        onClick={() => act("research", 6)}
      >
        <Lightbulb />
        <span>
          {g.research.includes(6)
            ? "Codebreaking active"
            : "Codebreaking · 30 coins"}
          <small>
            Free hints for the rest of the trip. Adds a turn to your compass.
          </small>
        </span>
      </button>
      <details>
        <summary>More powers & curses</summary>
        <p>
          Use your shield to cancel a silly rule from Sara or play along for 35
          XP.
        </p>
        {["Technology", "Shop", "Inventory"].map((t) => (
          <button key={t} onClick={() => go(t)}>
            {t}
          </button>
        ))}
      </details>
      <Action onClick={() => proceed(true)}>Read the timetable</Action>
    </>
  );
}
function Puzzle({ game: g, index: i, act }: Props) {
  const m = g.missions[i],
    standard = m.prompt === field[i].prompt;
  const [value, choose] = useState(""),
    [shift, rotate] = useState(0);
  const selected = menu.filter((x) => value.includes(x[0]));
  const enough = standard && i === 3 ? value.length === 2 : !!value.trim();
  const free = g.research.includes(6),
    hasHint = free || g.bag[4] > 0;
  return (
    <>
      <h2>
        {standard
          ? [
              "Beat the delay",
              "Crack the cipher",
              "Trust one witness",
              "Build your order",
              "Catch the ferry",
              "Where do you land?",
            ][i]
          : "Your challenge"}
      </h2>
      <p className="question">
        {m.prompt}{" "}
        {standard && i === 3 && <b>Limit • {limits[Number(m.note)]} credits</b>}
      </p>
      {!standard ? (
        <input
          value={value}
          aria-label="Puzzle answer"
          onChange={(e) => choose(e.target.value)}
          placeholder="Your answer"
        />
      ) : i === 0 ? (
        <div className="departures">
          {roads.map(([id, name, drive, park, price]) => (
            <button
              key={id}
              aria-pressed={value === id}
              onClick={() => choose(id)}
            >
              <b>{id}</b>
              <span>
                {name}
                <small>
                  {drive} min drive + {park} min parking
                </small>
              </span>
              <strong>${price}</strong>
            </button>
          ))}
        </div>
      ) : i === 1 ? (
        <div className="decoder">
          <small>ROTATE THE ALPHABET</small>
          <div className="letters">
            {[..."SRSSB"].map((letter, n) => (
              <b key={n}>
                {String.fromCharCode(
                  65 + ((letter.charCodeAt(0) - 65 + shift + 26) % 26),
                )}
              </b>
            ))}
          </div>
          <div className="wheel">
            {[-1, 1].map((d) => (
              <button
                key={d}
                onClick={() => {
                  const s = (shift + d + 26) % 26;
                  rotate(s);
                  choose(
                    [..."SRSSB"]
                      .map((l) =>
                        String.fromCharCode(
                          65 + ((l.charCodeAt(0) - 65 + s + 26) % 26),
                        ),
                      )
                      .join(""),
                  );
                }}
              >
                {d === 1 ? "Forward +1" : "Back −1"}
              </button>
            ))}
          </div>
        </div>
      ) : i === 2 ? (
        <div className="reports">
          {witnesses.map(([id, line], n) => (
            <button
              key={id}
              aria-pressed={value === id}
              onClick={() => choose(id)}
            >
              <small>
                FILE 0{n + 1} / {id}
              </small>
              “{line}”
            </button>
          ))}
          <p className="micro">
            Select the location where the dispatch is hidden.
          </p>
        </div>
      ) : i === 3 ? (
        <>
          <div className="menuGrid">
            {menu.map(([id, name, cost, power]) => (
              <button
                key={id}
                aria-pressed={value.includes(id)}
                onClick={() =>
                  choose(
                    value.includes(id)
                      ? value.replace(id, "")
                      : [...(value.slice(-1) + id)].sort().join(""),
                  )
                }
              >
                <Dish id={id.charCodeAt(0) - 63} />
                {name}
                <small>
                  {cost} credits / {power} energy
                </small>
              </button>
            ))}
          </div>
          <p className="total">
            {selected.reduce((s, d) => s + d[2], 0)} / {limits[Number(m.note)]}{" "}
            credits · {selected.reduce((s, d) => s + d[3], 0)} energy
          </p>
        </>
      ) : i === 4 ? (
        <div className="departures">
          {services.map(([name, t, r, w]) => (
            <button
              key={name}
              aria-pressed={value === name}
              onClick={() => choose(name)}
            >
              <TrainFront />
              <span>
                {name}
                <small>
                  {r} min ride + {w} min walk
                </small>
              </span>
              <strong>12:{t}</strong>
            </button>
          ))}
          <p className="micro">
            Game times only. Never rush a real connection.
          </p>
        </div>
      ) : (
        <>
          <div className="bearings">
            {turns(g).map((turn, n) => (
              <span key={n}>
                {["District", "Contract", "Research"][n]}{" "}
                <b>
                  {turn < 0 ? "↶" : "↷"} {Math.abs(turn)}
                </b>
              </span>
            ))}
          </div>
          <div className="dial">
            <Compass
              size={94}
              style={{
                transform:
                  "rotate(" +
                  (value ? compass.indexOf(value) * 90 - 45 : -45) +
                  "deg)",
              }}
            />
            {compass.map((c) => (
              <button
                key={c}
                aria-pressed={value === c}
                aria-label={c}
                onClick={() => choose(c)}
              >
                {c[0]}
              </button>
            ))}
          </div>
          <div className="micro">↷ right · ↶ left · one turn = 90°</div>
        </>
      )}
      <Action disabled={!enough} onClick={() => act("submit", i, value)}>
        {
          [
            "Lock in route",
            "Check topping",
            "Check hiding place",
            "Serve this pair",
            "Choose line",
            "Seal bearing",
          ][i]
        }
      </Action>
      {m.hint ? (
        <p className="clue">{m.hint}</p>
      ) : (
        <details className="clue">
          <summary>
            <Lightbulb size={16} /> Need a clue?
          </summary>
          {i < 1 ? (
            <p>Sara can send a free clue from Live.</p>
          ) : (
            <button
              onClick={() => (hasHint ? act("use", i, "4") : act("buy", 4))}
            >
              {hasHint
                ? free
                  ? "Reveal free hint"
                  : "Use hint"
                : "Buy hint • " + (g.research.includes(3) ? 10 : 15) + " coins"}
            </button>
          )}
        </details>
      )}
    </>
  );
}
function FieldTask(props: Props) {
  const { game: g, index: i, act } = props,
    m = g.missions[i];
  const [begin, set] = useState(false);
  if (i === 1 && !g.prediction)
    return (
      <>
        <small>UNDERCOVER • +20 COINS</small>
        <h2>Read Sara’s mind</h2>
        <p>
          Before Sara orders, guess her secret pick. A match earns game coins. A
          miss costs nothing.
        </p>
        <div className="menuGrid guesses">
          {["Sweet", "Savory"].map((n) => (
            <button key={n} onClick={() => act("predict", i, n.toLowerCase())}>
              <Dish id={n === "Sweet" ? 0 : 1} />
              {n}
            </button>
          ))}
        </div>
        <p className="micro">
          $30 breakfast target • Sara pays. Log it later in Wallet.
        </p>
      </>
    );
  if (i === 2 && !g.route.length)
    return (
      <>
        <h2>Pick a lead</h2>
        <p>Tap a district. Go there and find its clue.</p>
        <MapBoard {...props} mission />
      </>
    );
  if (i === 3 && !m.note)
    return (
      <>
        <h2>Pick a lunch deal</h2>
        <p>
          Choose a flexible target for two. Earn the bonus by solving the menu
          puzzle. Never skip a meal.
        </p>
        {lunches.map((l, n) => (
          <button
            className="deal"
            key={l}
            onClick={() => act("lunch", 3, String(n))}
          >
            <Ticket />
            <span>
              {["The investor", "The diplomat", "The explorer"][n]}
              <small>
                {l} · {limits[n]} puzzle credits
              </small>
            </span>
            <ChevronRight />
          </button>
        ))}
      </>
    );
  if (i === 4) return <Strategy {...props} />;
  if (!begin && i !== 0)
    return (
      <>
        <small>FIELD ORDER 0{i + 1}</small>
        <h2>
          {
            [
              "",
              "Breakfast break",
              "Your field report",
              "Lunch is on Sara",
              "Transfer",
              "One last photo",
            ][i]
          }
        </h2>
        <p>
          {i === 2
            ? zones[g.route[0]] +
              " • " +
              tasks[g.route[0]] +
              ". Show Sara your discovery."
            : i === 3
              ? lunches[Number(m.note)] +
                " • Choose a no-pork lunch. The next menu is fictional."
              : field[i].task}
        </p>
        <Action onClick={() => set(true)}>
          {
            [
              "",
              "Decode the topping",
              "Read the reports",
              "See the menu",
              "",
              "Open the compass",
            ][i]
          }
        </Action>
      </>
    );
  return <Puzzle {...props} />;
}
export function Mission(props: Props) {
  const { game: g, index: i, act, go } = props,
    m = g.missions[i];
  if (!m)
    return (
      <div className="wait">
        <Mail size={55} />
        <h2>Over to Sara</h2>
        <p>The final dispatch is in her hands. Enjoy the view together.</p>
        <button className="link" onClick={() => go("More")}>
          View trip record
        </button>
      </div>
    );
  const Icon = marks[i];
  const cover = m.status === "available";
  return (
    <div className={"episode " + (cover ? "cover" : "inside")}>
      <div
        className="scene"
        style={{ backgroundImage: "url(/trip/" + (i + 1) + ".jpg)" }}
      >
        <div className="sceneHead">
          <Brand />
          <small>KUNAL / 0{i + 1} OF 06</small>
        </div>
        <div className="sceneText">
          <div className="ribbon">
            <MapPin size={15} />
            {m.venue}
          </div>
          <h1>{m.title}</h1>
        </div>
      </div>
      <section className="pass">
        {cover ? (
          <>
            <div className="stub">
              <small>
                <Icon size={18} /> MISSION 0{i + 1}
              </small>
              <strong>
                +{m.xp} XP · +25 <Coins size={16} />
              </strong>
            </div>
            <p className="objective">
              {m.prompt === field[i].prompt ? field[i].goal : m.prompt}
            </p>
            <Action onClick={() => act("start", i)}>
              {m.prompt === field[i].prompt ? verbs[i] : "Start challenge"}
            </Action>
            <div className="serial">
              <span>JL 0214　•　KUNAL</span>
              <span className="bars" />
            </div>
          </>
        ) : m.status === "active" ? (
          <FieldTask {...props} />
        ) : m.status === "approved" ? (
          <Action onClick={() => act("collect", i)}>
            Finish saved mission
          </Action>
        ) : (
          <>
            <h2>
              {m.status === "paused" ? "Mission paused" : "Show Sara your find"}
            </h2>
            <p>
              {m.status === "paused"
                ? "Wait here until Sara resumes the mission."
                : "Puzzle solved. Sara checks the field task in person. Your reward lands here automatically."}
            </p>
            {m.status === "submitted" && (
              <button className="link" onClick={() => go("Locker")}>
                <Camera /> Add optional proof
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
}
export function Celebration({
  i,
  xp,
  coins,
  done,
}: {
  i: number;
  xp: number;
  coins: number;
  done: () => void;
}) {
  const Mark = marks[i];
  return (
    <div className="celebrate">
      <div className="burst" />
      <small>JL 0214 • KUNAL</small>
      <div className="seal">
        <Mark size={60} />
        <b>STAMP 0{i + 1}</b>
        <Check />
      </div>
      <h1>Mission clear</h1>
      <div className="haul">
        <span>
          <Star /> +{xp} XP
        </span>
        <span>
          <Coins /> +{coins}
        </span>
      </div>
      <p>{handoff[i]}</p>
      <Action onClick={done}>
        {i === 5 ? "Finish the route" : "Next dispatch"}
      </Action>
    </div>
  );
}
export function Ending({
  game: g,
  step,
  advance,
  spent,
}: {
  game: Props["game"];
  step: number;
  advance: () => void;
  spent: string;
}) {
  const souvenir = g.photos.filter(
    (p) => !g.expenses.some((e) => e.photo === p.id),
  );
  const pages = [
    {
      title: "Field review",
      text:
        g.xp +
        " XP · " +
        g.coins +
        " coins · " +
        spent +
        " spent\n" +
        (g.route.length === 1 ? zones[g.route[0]] : g.route.length + " stops") +
        " · " +
        g.photos.length +
        (g.photos.length === 1 ? " photo · " : " photos · ") +
        g.missions.filter((m) => m.status === "completed").length +
        " stamps\n\nThe Foundation has decided to renew your travel privileges indefinitely.",
      button: "Open Sara’s envelope",
    },
    {
      title: "Kunal, it was you.",
      text: "I could have picked any route through San Francisco. I only wanted one person beside me.",
      button: "Look back together",
    },
    {
      title: "Our miles",
      text:
        g.timeline ||
        [
          "Santa Clara",
          ...g.route.map((n) => zones[n]),
          "The edge of the bay",
        ].join(" → "),
      button: "One last thing",
    },
    {
      title: "My favorite travel partner",
      text: [g.joke, g.letter || "Happy Valentine’s Day, Kunal."]
        .filter(Boolean)
        .join("\n\n"),
    },
  ];
  const page = pages[step];
  return (
    <section key={step} className={"ending page" + step}>
      <small>
        {step === 0 ? "PROJECT 0214 / DEBRIEF" : "FROM SARA • FOR KUNAL"}
      </small>
      {step === 0 ? (
        <div className="envelope">
          <Mail />
          <b>0214</b>
        </div>
      ) : (
        <Heart className="heart" size={50} fill="currentColor" />
      )}
      <h1>{page.title}</h1>
      {step === 2 && (
        <div className="memories">
          {g.photos.map(
            (p, i) =>
              souvenir.includes(p) && (
                <figure key={p.id}>
                  <img src={g.links[i]} alt={p.caption || "Trip memory"} />
                  <figcaption>{p.caption}</figcaption>
                </figure>
              ),
          )}
        </div>
      )}
      <p>{page.text}</p>
      {page.button ? (
        <Action onClick={advance}>{page.button}</Action>
      ) : (
        <div className="signature">With love, Sara</div>
      )}
    </section>
  );
}
