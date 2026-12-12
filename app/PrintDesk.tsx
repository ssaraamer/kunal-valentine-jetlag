import { useState, useEffect } from "react";
import type { Game } from "../lib/engine";
function Packet({
  kind,
  label,
  stored,
  demo,
}: {
  kind: string;
  label: string;
  stored: boolean;
  demo: boolean;
}) {
  const [url, U] = useState(""),
    [message, M] = useState("");
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const endpoint = "/api/game?kit=" + kind;
  return (
    <details>
      <summary>{label}</summary>
      {stored && <a href={endpoint}>Download private PDF</a>}
      <label>
        Choose original PDF
        <input
          aria-label={kind}
          type="file"
          accept="application/pdf"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (
              f.type !== "application/pdf" ||
              (await f.slice(0, 5).text()) !== "%PDF-"
            ) {
              M("Choose a PDF");
              return;
            }
            U(URL.createObjectURL(f));
            M("Local preview only");
          }}
        />
      </label>
      {url && (
        <>
          <a target="_blank" rel="noreferrer" href={url}>
            Preview & print
          </a>
          <a download={kind + ".pdf"} href={url}>
            Download
          </a>
          {!demo && (
            <button
              onClick={async () => {
                try {
                  const body = await (await fetch(url)).blob();
                  const r = await fetch(endpoint, {
                    method: "POST",
                    headers: { "x-game": "1" },
                    body,
                  });
                  M(r.ok ? "Stored privately" : "Save failed");
                } catch {
                  M("Check connection");
                }
              }}
            >
              Save to private game
            </button>
          )}
        </>
      )}
      <p>{message}</p>
    </details>
  );
}
export function PrintDesk({
  g,
  reset,
}: {
  g: Game & { demo: boolean };
  reset: () => void;
}) {
  return (
    <>
      <h2>Pack six envelopes</h2>
      <p>
        US Letter · one-sided · actual size (100%). Keep private pages separate.
      </p>
      {g.demo && (
        <small>
          Local files stay on this phone. Close this view to detach.
        </small>
      )}
      {["player", "fragments", "sponsor"].map((kind, i) => (
        <Packet
          key={kind}
          kind={kind}
          label={
            [
              "Player kit • 20 pages",
              "Private fragments • 1 page",
              "Sara’s kit • 3 pages",
            ][i]
          }
          stored={!!g.trip!.private.files[kind]}
          demo={g.demo}
        />
      ))}
      <details>
        <summary>Cut & pack</summary>
        <p>
          Give the boarding pass first. Label six envelopes with pages 2–4. Add
          one briefing from pages 5–7 and one cut square to each.
        </p>
        <ol>
          {[
            "Strategy cards • 8",
            "Pastry contracts • 9 + override",
            "Field kit · passport · map • 10–16",
            "Treaties • 17 + private priority draw",
            "Curses & routes • 18–19",
            "Assembly guide • 20",
          ].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </details>
      <details>
        <summary>Before leaving</summary>
        <p>
          Verify the Feb 9 noon Pacific preorder window, pickup and backup.
          Confirm ingredients, allergies and no pork. Log preorder once. Check
          parking, weather, private codes, envelopes, pen and chargers. Never
          interact while driving.
        </p>
        <p>{g.trip!.config.schedule}</p>
      </details>
      {g.demo && <button onClick={reset}>Reset practice game</button>}
    </>
  );
}
