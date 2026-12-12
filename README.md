# JET LAG · The Kunal Edition

Valentine’s Day Special • Project 0214 • Saturday, February 13, 2027

Sara runs the game and pays. Kunal chooses the route and records actual expenses. Plan for 8:45 AM–5:45 PM Pacific including the return drive. Leave a buffer, eat both meals, avoid pork and never rush. See [AGENTS.md](AGENTS.md) for the approved specification.

## Hybrid edition

Fresh games start with the six approved physical missions. The persistent orange-edged strip gives the next instruction. Tap it to return to Mission or Live. Sara operates the clock, checks physical challenges and manages six envelopes. Kunal follows the current ticket and chooses his own connected route.

The existing JSONB game row now supports an optional versioned trip. No schema change or reset is required. Old rows stay on their earlier interface and rules. For a new private run, use a separate empty project with the original migration. Back up existing data. Only the disposable demo supports Reset practice game.

## Rehearse locally

Use Node 24 and npm. Run `npm ci`, then `DEMO=true npm run dev` and open http://localhost:3000 in two separate browser profiles. Choose Kunal in one profile and Sara in the other. Use fictional data only. Demo runs in one server process and forgets everything on restart. For a production-like rehearsal including offline reload, run `npm run build` followed by `DEMO=true npm start`. A multi-instance preview can lose demo state between requests.

## Verify

- Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
- Run `npx playwright install --with-deps chromium` then `npm run e2e`. Alternatively use `CHROMIUM=/usr/bin/chromium npm run e2e` with a local Chromium. Port 3100 must be free. For the WebKit run, use `npx playwright install --with-deps webkit` then `WEBKIT=1 npm run e2e` with port 3101 free. WebKit emulates the mobile browser engine, not physical iOS hardware. The test starts an isolated demo server.
- Optional database integration test uses an **empty disposable local TLS PostgreSQL database**. Set DATABASE_URL with 127.0.0.1 as host, trust its test CA via NODE_EXTRA_CA_CERTS and run `DEMO=false npx tsx tests/postgres.integration.ts`. This applies the migration and writes fixtures. Use a fresh database each run.
- GitHub Actions runs the first two checks on pushes and pull requests. Check the PR before merging.

## Automatic deployment of the demo

The [Check workflow](.github/workflows/check.yml) publishes the existing [guided demo](https://project-0214-guided.vercel.app) using GitHub Actions. The project and team IDs in the workflow are public identifiers. Keep DEMO=true in both Vercel environments on this project. This demo has disposable in-memory state. A deployment can clear practice progress. V1 is separate.

1. Once, create a [Vercel access token](https://vercel.com/account/tokens) scoped to the Hobby team that owns project-0214-guided. Store it as [the Actions repository secret](https://github.com/ssaraamer/kunal-valentine-jetlag/settings/secrets/actions/new) named `VERCEL`. Replace the secret before the token expires. Keep its value out of logs, issues and repository files.
2. Same-repository PRs get preview deployments after tests. Forks and Dependabot PRs run checks only. Treat contributors with branch write access as trusted. Keep real game secrets out of previews. Vercel may require team sign-in to view previews.
3. Merging into main triggers a fresh check and production deployment to the guided demo. Find the deployment link in the [Actions run summary](https://github.com/ssaraamer/kunal-valentine-jetlag/actions/workflows/check.yml). Check failures prevent publication. If you add or rotate a secret, start a fresh run by pushing a commit. Check the preview before merging.
4. Keep native Vercel Git auto-deploy disabled for this project to avoid publishing before CI finishes. The workflow uses the project’s Node 26 runtime for Vercel packaging and Node 24 for the game tests.

## Private production setup

Use a separate project for the real event. The workflow above targets only the demo.


1. In the Supabase dashboard select New project on a free plan, choose a nearby region and store the database password in a password manager. Stop if asked to enable billing. In SQL Editor → New query, paste [001.sql](migrations/001.sql) and Run once. Leave the jet schema unexposed. Use a dedicated project.
2. Under Connect copy the PostgreSQL pooler URI, inserting the URL-encoded password privately. Use a host with a trusted TLS certificate. The app requires verified TLS and uses no browser database credentials. Keep the database active and check free storage and backup availability before game day.
3. In Vercel select Add New → Project, import this GitHub repository on the free Hobby plan and select Next.js. In Settings → Environment Variables add the keys from [.env.example](.env.example) for **Production only**. Set DEMO to false, DATABASE_URL to the private URI, SESSION_SECRET to a random 64-character value, and PLAYER_CODE and SPONSOR_CODE to different random strings of at least 12 characters. Generate them in a password manager. Never put them in source, chat, a QR code or a NEXT_PUBLIC variable. A missing configuration returns 503.
4. For previews keep production variables unavailable. Use DEMO=true in Preview only for disposable sample data, or a separate free database and different secrets for persistent staging. No paid features are required. Confirm the Git production branch is main and PR previews are enabled. Deploy after configuration changes, then check the deployment logs, sign-in and data persistence. Print only on the stable production origin.
5. Use the sponsor code privately on Sara’s phone and the player code on Kunal’s. Sessions last 12 hours. Rotate SESSION_SECRET and redeploy to invalidate all sessions. Sign out and clear site data on borrowed devices. Limit sign-in retries to 20 per five minutes per network address. The fallback shares a bucket outside Vercel.

## Prepare privately

1. Sign in as Sara in the **private game**. Open Edit → Bakery & route. Verify the anticipated Feb 9 noon Pacific release, actual address, pickup, queue cutoff, backup, pastry count and safe viewpoint. Check ingredients, allergies and no pork. The itinerary is adjustable. Pins are search links, never promised travel times. Enter a preorder once in Sara’s Wallet.
2. In Edit → Private answers & ending, select the approved Markdown handoff locally to fill the North Beach key and final heading. Enter the six characters from the private fragment sheet. Check the fields and save. Add memories, letter and photos here only. Public practice disables these fields and uses DEMO00. Regular photos are visible to both roles immediately.
3. In Prepare choose each original PDF. Preview and print locally or select Save to private game for later sponsor-only downloads. The practice site only creates temporary browser links. Use single-sided US Letter at actual size. Open Cut & pack for page numbers. Keep the checklist and priority cards private. Cut the fragment sheet into six squares. Place one in each matching envelope.
4. Set per-territory clues before the event. Edit → Balance controls the fund, starting coins and immunity, budget targets, base mission XP, shop prices, rank thresholds, research costs, cancellation, compensation, stake and endgame awards. Enter array values in the displayed order. Start rules must be set before departure. The supplied paper cards use the original defaults.

## Run the day

- Start the clock on Live. Give the pass and strategy cards. After parking, trigger the override once. If necessary switch to the backup before contract selection. Sara selects a safe item before an ingredient guess. Both phones lock answers before comparison. Sara scores exact positions or distinct ingredients against the menu.
- Sara checks the physical evidence and initials the passport. Record market prices on paper. In Downtown use miles for both entries or leave the measurement blank. Captures expand from any owned neighbor. The Capital opens independently for safe arrival. Check the current route and challenge in Live. Use Emergency controls for a safe substitution, time override, missing fragment, pause, skip or immediate release.
- Sara draws a private priority and answers up to three questions truthfully. Signing locks the match. The financial check occurs at confirmed arrival, expansion requires a post-lunch capture and memory fulfillment needs Sara’s confirmation. Check Wallet before settling. Only a safe approved Gambit with sufficient game coins and an outstanding treaty can proceed. End a detour early whenever necessary. Missing the wager costs only its stake.
- Hand over the final square. Kunal assembles the physical artwork and enters the code. Release without code bypasses missing pieces or an inaccessible location. Review the actual result and open the dispatch.
- Both phones poll every three seconds. Offline, use the printed kit, keep local evidence and reconcile pending expenses before retrying. Reverse incorrect expenses from Sara’s Wallet. Signed photo links are session-bound. Private files live in the original PostgreSQL binary table. Use JPEG, PNG or WebP up to 3.5 MB. Back up the database securely. Sign out from Passport.
- Rehearse on both real phones, check printing, outdoor contrast, access, weather, route safety, parking and the return buffer. The public demo is disposable. Never enter private content there.

## Visual review

[Hybrid walkthrough and review](docs/hybrid/README.md) • 390 × 844. Run the phone tests against the local demo. Optional KIT_LOCAL points to the folder of the three numbered attachments for byte comparison and local preview using pdftoppm. Only copy reviewed numbered demo screenshots to the gallery. Travel photography is bundled locally from [Unsplash](https://unsplash.com/license) with [source URLs](public/trip/credits.txt). Barlow fonts are bundled via Fontsource.
