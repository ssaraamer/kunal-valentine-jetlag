import { useState } from "react";
import {
  Binoculars,
  Shield,
  Shuffle,
  ScanLine,
  Lightbulb,
  Dices,
  KeyRound,
  Map,
  Store,
  Radio,
  Handshake,
  ChevronRight,
  Check,
  Lock,
} from "lucide-react";
import { items, prices, uses, tech, effects } from "../lib/catalog";
import type { Props } from "./Guided";

const badges = [
  Binoculars,
  Shield,
  Shuffle,
  ScanLine,
  Lightbulb,
  Dices,
  KeyRound,
];
const branches = [Map, Store, Radio, Handshake];
const groups = ["Logistics", "Commerce", "Intelligence", "Diplomacy"];
export function Equipment({
  game: g,
  index: active,
  act,
  go,
  tab,
}: Props & { tab: string }) {
  const [path, setPath] = useState(0);
  const [selection, select] = useState(-1);
  const bag = tab === "Inventory",
    tree = tab === "Technology";
  const has = (n: number) => g.research.includes(n);
  const free = (i: number) => (i === 4 && has(6)) || (i === 6 && has(11));
  const choices = items
    .map((_, i) => i)
    .filter((i) => !bag || g.bag[i] || free(i));
  const current = choices.includes(selection) ? selection : choices[0];
  const price = prices[current] - (has(3) ? 5 : 0);
  const blocked = [
    g.leak,
    g.event < 0 || g.event > 3,
    g.double,
    g.scan,
    active < 0 || g.missions[active].hinted,
    false,
    active < 0,
  ][current];
  const Icon = badges[current];
  return (
    <section className="equipment">
      <div className="strategy">
        {["Shop", "Inventory", "Technology"].map((t) => (
          <button
            key={t}
            aria-pressed={t === tab}
            onClick={() => {
              select(-1);
              go(t);
            }}
          >
            {t === "Technology" ? "Tech tree" : t}
          </button>
        ))}
      </div>
      {tree ? (
        <>
          <h2>Technology tree</h2>
          <p>Choose a branch. Each upgrade lasts all day.</p>
          <div className="branch">
            {branches.map((Mark, i) => (
              <button
                key={i}
                onClick={() => setPath(i)}
                aria-pressed={path === i}
              >
                <Mark />
                {groups[i]}
              </button>
            ))}
          </div>
          <div className="nodes">
            {[path * 3, path * 3 + 1, path * 3 + 2].map((n, j) => {
              const locked = j > 0 && !has(n - 1);
              const cost = 30 + 15 * j;
              return (
                <div key={n}>
                  <span>
                    {has(n) ? <Check /> : locked ? <Lock size={16} /> : j + 1}
                  </span>
                  <section>
                    <h3>{tech[n]}</h3>
                    <p>{effects[n]}</p>
                    {has(n) ? (
                      <small>Active</small>
                    ) : locked ? (
                      <small>Unlock {tech[n - 1]} first</small>
                    ) : (
                      <button
                        className="primary"
                        disabled={g.coins < cost}
                        onClick={() => act("research", n)}
                      >
                        Research · {cost} coins
                      </button>
                    )}
                  </section>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <h2>{bag ? "Your inventory" : "Field shop"}</h2>
          {Icon ? (
            <>
              <div className="power">
                <div className="art">
                  <Icon size={76} strokeWidth={1.6} />
                </div>
                <small>
                  {bag && free(current)
                    ? "Unlimited"
                    : g.bag[current] + " owned"}
                </small>
                <h2>{items[current]}</h2>
                <p>{uses[current]}</p>
                {bag ? (
                  blocked ? (
                    <small>
                      {current === 1
                        ? "Requires an active curse"
                        : active < 0 && (current === 4 || current === 6)
                          ? "Requires an active mission"
                          : "Already active"}
                    </small>
                  ) : (
                    <button
                      className="primary"
                      onClick={() =>
                        act("use", Math.max(0, active), String(current))
                      }
                    >
                      Use {free(current) ? "for free" : "one"}
                    </button>
                  )
                ) : (
                  <button
                    className="primary"
                    disabled={g.coins < price}
                    onClick={() => act("buy", current)}
                  >
                    Buy · {price} coins
                  </button>
                )}
              </div>
              <div className="shelf">
                {choices.map((n) => {
                  const Mark = badges[n];
                  return (
                    <button
                      key={n}
                      aria-pressed={current === n}
                      onClick={() => select(n)}
                    >
                      <Mark size={21} />
                      {items[n]}
                      <ChevronRight size={17} />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p>No items left. Tap Shop to restock.</p>
          )}
        </>
      )}
    </section>
  );
}
