/* eslint-disable @next/next/no-img-element */
import { useState, useEffect } from "react";
import { field, paper, expected } from "../lib/field";
import QR from "qrcode";
import type { Game } from "../lib/engine";

const packets = [
  ["Game day", "7 sheets • Welcome letter and six mission sheets"],
  ["Invitation", "1 sheet • Optional if you text it"],
  ["Twist cards", "1 sheet • Nine optional challenges to cut apart"],
  ["Sara only", "Private answers and clues • Keep this page with you"],
];
export default function PrintKit({ game }: { game: Game & { demo: boolean } }) {
  const [packet, select] = useState(0);
  const [codes, setCodes] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [copy, setCopy] = useState("Copy invitation");
  useEffect(() => {
    Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        QR.toDataURL(location.origin + "/?mission=" + i, {
          width: 360,
          errorCorrectionLevel: "M",
        }),
      ),
    )
      .then(setCodes)
      .catch(() =>
        setNotice("QR codes could not load. Refresh before printing."),
      );
  }, []);
  const ready = packet !== 0 || codes.length === 6;
  return (
    <div className="kit">
      <section className="screen">
        <article className="guide">
          <small>SARA’S CHECKLIST • BEFORE THE TRIP</small>
          <h2>What do I print?</h2>
          {game.demo && (
            <p className="warning">
              Practice copy • These codes open the public demo. Print the final
              set from your private game after editing the puzzles.
            </p>
          )}
          <p>
            <b>1. A few days before</b>
            <br />
            Text Kunal just the invitation. Keep the route and all six missions
            a surprise.
          </p>
          <details>
            <summary>Read or copy the invitation</summary>
            <p>{game.invitation}</p>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(game.invitation);
                  setCopy("Copied ✓");
                } catch {
                  setCopy("Select the text above to copy it");
                }
              }}
            >
              {copy}
            </button>
          </details>
          <p>
            <b>2. Print “Game day” once</b>
            <br />
            Use single-sided paper. Keep the welcome letter loose. On each of
            the six remaining sheets, cut off the QR label along the dashed
            line. Tape it to a matching numbered envelope. Fold the puzzle
            inside and seal it.
          </p>
          <p>
            <b>3. Pack and play</b>
            <br />
            Bring the letter, six envelopes, pens and both phones. Give Kunal
            the letter before leaving home. Hand out one envelope whenever Live
            says it’s ready. Kunal scans the label or opens Home on his phone.
          </p>
          <p>
            Optional extras are separate. You can run every twist and check
            answers from your phone.
          </p>
        </article>
        <article>
          <h2>Choose one packet</h2>
          {packets.map(([label, desc], i) => (
            <button
              className="packet"
              key={label}
              aria-pressed={packet === i}
              onClick={() => select(i)}
            >
              <b>
                {packet === i ? "✓ " : ""}
                {label}
              </b>
              <span>{desc}</span>
            </button>
          ))}
          <p>
            Only the selected packet below will print. Choose Print or Save as
            PDF in your device’s menu.
          </p>
          {notice && <p role="alert">{notice}</p>}
          <button
            className="primary"
            disabled={!ready}
            onClick={() => window.print()}
          >
            {ready
              ? "Print " + packets[packet][0] + " / Save PDF"
              : "Preparing QR labels…"}
          </button>
        </article>
        <small>PREVIEW • {packets[packet][0]}</small>
      </section>
      {packet === 0 && (
        <>
          <article>
            <small>01 / 07 • READ BEFORE DEPARTURE</small>
            <h2>Welcome, Agent Kunal</h2>
            <p>
              Our foundation has reviewed your qualifications. You alone have
              the appetite for this assignment.
            </p>
            <p>
              Six sealed envelopes. One neutral sponsor. $200 to spend together.
              Sara pays, you record every purchase in Wallet. Any money left
              goes toward a final treat.
            </p>
            <p>
              Open the first envelope when Sara hands it to you. Scan the square
              code or open the game. Complete the challenge together. Your
              winnings arrive automatically.
            </p>
            <p>
              Save your sprinting for another day. Stop for meals, take in the
              views and ask Sara for a clue whenever you need one.
            </p>
            <b>The Sara Foundation for Questionable Adventures</b>
          </article>
          {game.missions.map((m, i) => (
            <article key={i}>
              <div className="cut">
                <div>
                  <small>PROJECT 0214 • CLASSIFIED</small>
                  <h2>Envelope 0{i + 1}</h2>Scan to open mission {i + 1}
                </div>
                {codes[i] && (
                  <img width="124" alt={"Mission " + (i + 1)} src={codes[i]} />
                )}
              </div>
              <small>✂ CUT HERE • LABEL ABOVE, PUZZLE INSIDE</small>
              <h2>
                0{i + 1} / {m.title}
              </h2>
              <b>{m.venue}</b>
              <p>{m.prompt}</p>
              {m.prompt === field[i].prompt && (
                <p>
                  {field[i].task}
                  {"\n"}
                  {paper(i)}
                </p>
              )}
              <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
              <p>Clues __________________________</p>
              <p>Eliminate ______________________</p>
              <p>Answer ________________________</p>
              <p>Lock in your choice on the phone.</p>
            </article>
          ))}
        </>
      )}
      {packet === 1 && (
        <article>
          <small>CLASSIFIED • PROJECT 0214</small>
          <h2>For Kunal</h2>
          <p>{game.invitation}</p>
        </article>
      )}
      {packet === 2 && (
        <article>
          <h2>Cut along the lines</h2>
          {game.events.map((event, i) => (
            <p className="twist" key={i}>
              {i + 1} / {event}
            </p>
          ))}
        </article>
      )}
      {packet === 3 && (
        <article>
          <h2>Sara only • Private answers</h2>
          <p>Keep this out of Kunal’s envelopes. Offer the clue first.</p>
          {game.missions.map((m, i) => (
            <p key={i}>
              <b>
                {i + 1}.{" "}
                {i === 5 && m.prompt === field[i].prompt
                  ? "Check Live for today’s bearing"
                  : expected(game, i) || "Missing answer"}
              </b>
              <br />
              {m.hint}
            </p>
          ))}
        </article>
      )}
    </div>
  );
}
