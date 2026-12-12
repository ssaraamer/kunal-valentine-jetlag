import { fresh } from "../../../lib/hybrid";
import { NextRequest, NextResponse } from "next/server";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import postgres from "postgres";
import { RuleError, apply, view, check, type Game } from "../../../lib/engine";
const env = process.env,
  demo = env.DEMO === "true",
  key = demo ? randomUUID() : env.SESSION_SECRET || "";
const sql =
  !demo && env.DATABASE_URL
    ? postgres(env.DATABASE_URL, { ssl: "verify-full", prepare: false, max: 3 })
    : null;
const codes = demo
  ? ["demo-player", "demo-sponsor"]
  : [env.PLAYER_CODE || "", env.SPONSOR_CODE || ""];
let memory = fresh();
const files = new Map<string, { body: Buffer; mime: string }>(),
  attempts = new Map<string, number[]>();
const mac = (s: string) => createHmac("sha256", key).update(s).digest("hex");
const same = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(mac(a)), Buffer.from(mac(b)));
const cookie = demo ? "demo0214" : "__Host-jet0214";
function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
async function handle(req: NextRequest) {
  if (
    !demo &&
    (!sql ||
      key.length < 32 ||
      codes.some((x) => x.length < 12) ||
      codes[0] === codes[1])
  )
    return json({ error: "Game configuration incomplete" }, 503);
  const post = req.method === "POST",
    params = req.nextUrl.searchParams;
  if (
    post &&
    (!req.headers.get("x-game") ||
      new URL(req.headers.get("origin") || "https://invalid").host !==
        req.headers.get("host"))
  )
    return json({}, 403);
  const media = req.headers.get("content-type")?.startsWith("image/");
  const a = post && !media && !params.has("kit") ? await req.json() : {};
  if (a.type === "login" || a.type === "logout") {
    const ip = mac(req.headers.get("x-vercel-forwarded-for") || "local");
    let hits;
    if (sql) {
      const [r] =
        await sql`insert into jet.attempts values(${ip},now(),1) on conflict(ip) do update set hits=case when jet.attempts.since<now()-interval '5 minutes' then 1 else jet.attempts.hits+1 end,since=case when jet.attempts.since<now()-interval '5 minutes' then now() else jet.attempts.since end returning hits`;
      hits = r.hits;
    } else {
      const times = (attempts.get(ip) || []).filter(
        (t) => Date.now() - t < 300000,
      );
      times.push(Date.now());
      attempts.set(ip, times);
      hits = times.length;
    }
    const role = codes.findIndex((c) => same(c, String(a.code)));
    if (a.type === "login" && hits > 20)
      return json({ error: "Try again in five minutes" }, 429);
    if (a.type === "login" && role < 0)
      return json({ error: "Invalid code" }, 401);
    const res = json({}),
      token = [role, Date.now() + 43200000, randomUUID()].join(".");
    res.cookies.set(cookie, token + "." + mac(token), {
      httpOnly: true,
      sameSite: "strict",
      secure: !demo,
      path: "/",
      maxAge: a.type === "logout" ? 0 : 43200,
    });
    return res;
  }
  const token = req.cookies.get(cookie)?.value || "",
    [role, end, , sig] = token.split(".");
  if (
    !sig ||
    !same(sig, mac(token.slice(0, token.lastIndexOf(".")))) ||
    +end < Date.now()
  )
    return json({ demo, error: "Sign in" }, 401);
  const sponsor = role === "1",
    pid = params.get("photo");
  const kit = params.get("kit");
  if (kit) {
    check(sponsor && sql && ["player", "sponsor", "fragments"].includes(kit));
    const [row] = await sql`select data from jet.game where id=1`;
    const id = row?.data.trip?.private.files[kit];
    if (!post) {
      check(id);
      const [pdf] = await sql`select body from jet.photos where id=${id}`;
      return new Response(new Uint8Array(pdf.body), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": "attachment; filename=" + kit + ".pdf",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    const body = Buffer.from(await req.arrayBuffer());
    check(body.length < 3500000 && body.subarray(0, 5).toString() === "%PDF-");
    await sql.begin(async (tx) => {
      const [r] = await tx`select data from jet.game where id=1 for update`;
      check(r.data.trip);
      const key = randomUUID();
      await tx`insert into jet.photos values(${key},${body},'application/pdf')`;
      r.data.trip.private.files[kit] = key;
      await tx`update jet.game set data=${JSON.stringify(r.data)}::text::jsonb where id=1`;
    });
    return json({ ok: true });
  }
  if (pid) {
    const expires = params.get("expires");
    check(
      Number(expires) > Date.now() &&
        same(params.get("sig") || "", mac(token + pid + expires)),
    );
    const file = sql
      ? (await sql`select * from jet.photos where id=${pid}`)[0]
      : files.get(pid);
    check(file);
    return new Response(new Uint8Array(file.body), {
      headers: {
        "Content-Type": file.mime,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  let upload;
  if (media) {
    const mime = req.headers.get("content-type")!,
      body = Buffer.from(await req.arrayBuffer());
    check(
      ["image/jpeg", "image/png", "image/webp"].includes(mime) &&
        body.length <= 3500000,
      "Choose JPEG, PNG or WebP under 3.5 MB",
    );
    upload = { mime, body };
  }
  const file = upload;
  function update(state: Game) {
    const g = structuredClone(state);
    if (file) {
      check(
        !(sponsor && demo && params.get("mission") === "6"),
        "Use a private game for personal photos",
      );
      const mission = Number(params.get("mission")),
        id = randomUUID();
      check(
        ((mission === 6 && sponsor) ||
          (g.missions[mission] && g.missions[mission].status !== "locked")) &&
          g.photos.length < 100,
      );
      g.photos.push({
        id,
        mission,
        caption: (params.get("caption") || "").slice(0, 120),
      });
      g.log.push({
        id,
        time: Date.now(),
        role: sponsor ? "Sara" : "Kunal",
        text: "Photo " + (mission + 1),
        xp: g.xp,
        coins: g.coins,
      });
    } else if (post) apply(g, a, sponsor);
    return g;
  }
  const state = sql
    ? await sql.begin(async (tx) => {
        await tx`insert into jet.game values(1,${JSON.stringify(fresh(false))}::text::jsonb) on conflict do nothing`;
        const [row] = post
          ? await tx`select data from jet.game where id=1 for update`
          : await tx`select data from jet.game where id=1`;
        const g = update(row.data);
        if (file)
          await tx`insert into jet.photos values(${g.photos.at(-1)!.id},${file.body},${file.mime})`;
        if (post)
          await tx`update jet.game set data=${JSON.stringify(g)}::text::jsonb where id=1`;
        return g;
      })
    : (memory = update(memory));
  if (!sql && a.type === "reset") files.clear();
  if (!sql && file) files.set(memory.photos.at(-1)!.id, file);
  const expires = (Math.floor(Date.now() / 300000) + 2) * 300000;
  const visible = view(state, sponsor);
  return json({
    ...visible,
    sponsor,
    demo,
    links: visible.photos.map(
      ({ id }) =>
        "/api/game?photo=" +
        id +
        "&expires=" +
        expires +
        "&sig=" +
        mac(token + id + expires),
    ),
  });
}
export async function GET(req: NextRequest) {
  try {
    return await handle(req);
  } catch (e) {
    return json(
      {
        error:
          e instanceof RuleError
            ? e.message
            : "Request failed. Refresh and check state.",
      },
      400,
    );
  }
}
export const POST = GET;
