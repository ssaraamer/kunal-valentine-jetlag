# JET LAG · The Kunal Edition

Valentine’s Day Special • Project 0214 • Saturday, February 13, 2027

Sara runs the game and pays. Kunal chooses the route and records actual expenses. Plan for 8:45 AM–5:45 PM Pacific including the return drive. Leave a buffer, eat both meals, avoid pork and never rush. See [AGENTS.md](AGENTS.md) for the approved specification.

## Field edition

Follow the orange action on the current mission. Kunal can put his phone away for the physical tasks. The top bar opens Wallet and the travel kit. The kit adds the territory map at stop three and equipment at stop five. Sara runs the clock and envelopes from Live. Prepare and Edit are separate.

New games use the interactive missions. No migration or reset is needed for existing game rows. Existing custom and earlier mission prompts keep their stored content and use a text answer when they differ from the illustrated puzzles. Existing submitted and approved states remain recoverable. Back up the database before a production release. No personal data belongs in the public demo.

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

## Operate

- Before sharing the invitation, tap Edit. Fill in the secret breakfast choice (sweet or savory), symbol (sun or moon), invitation, timeline, joke and letter. Preserve event order and stated mechanics. In Mission editor expand each envelope and replace the sample puzzle, hint, venue and key together. **The published puzzle examples have public solutions.** Production starts with blank keys. Matching ignores case and surrounding whitespace. Test changed puzzles on paper or in staging. Use Help → Evidence locker → Private finale photo for surprises. Regular evidence is shared immediately.
- On Sara’s Live screen tap **What to print** or choose **Prepare → Print kit**. Text just the invitation a few days ahead. Pick Game day and print once, single-sided. Keep the welcome letter loose. Cut each QR label from the matching puzzle sheet, tape it to a numbered envelope and seal the puzzle inside. Carry all six with pens, power bank, layers and rain protection. Print Twist cards separately if desired. Keep the Sara only key private. No advance visit needed.
- Start the clock on Live. Give Kunal the envelope shown when ready. Correct answers award automatically. Only the third mission requires Sara to verify an in-person discovery or optional photo. Sara can skip, override or open the ending at any time. The final dispatch opens the review and private letter. No score gate.
- For built-in prompts, enter the route letter, decoded topping, hiding place, three ordered menu pairs separated by /, transit line name and initial compass direction. The built-in dial starts west. Sara sees the derived answer on Live. For private alternatives change both prompt and key. Use custom puzzles if Kunal may have seen the public demo. Never enter real content in a shared demo.
- The first district pays a clue, coins or XP. Lunch targets change both fictional credit limits and rewards. Do not require a particular real purchase. The first territory, lunch target and number of researched upgrades rotate the final compass. If a stop was skipped the dial uses the first district or first lunch option as a fallback. In the transit challenge a boost doubles base XP on the first correct attempt and is consumed on a miss. A curse can be dismissed, canceled with immunity or performed for a sponsor-verified bonus. No real wagers.
- Log actual purchases in Wallet whenever convenient. For receipts, upload a photo first and select its number. Reverse errors and log replacements. Receipt-linked photos stay out of the finale slideshow. Use a separate private finale photo for surprises.
- Use indoor markets, seated observation, printed clues or a sheltered view in poor weather. Sara can reveal, pause, skip or override, award a bonus and unlock the performance review at any time. Save the recap under Rules, recap & sign out. No production reset button exists. For a fresh event use a new database after securely backing up the old one. Only the disposable demo accepts the typed reset phrase.
- Both screens poll every three seconds. While offline, keep the screen open or reload the cached shell for a brief. Use the paper sheet. Only expenses queue automatically on network failure. Keep local photos and note other actions on paper. Reconnect with the same browser, wait for pending entries to clear and compare Wallet and Flight record on both phones before retrying. Discard pending entries only after reconciliation. Timestamps reflect server receipt.
- Storage uses private PostgreSQL binary rows instead of separate object storage for a single event with at most 100 photos, each at most 3.5 MB. Export JPEG, PNG or WebP before upload. Signed URLs require the issuing session and expire within ten minutes. Avoid sensitive receipt details. The server locks one game row for each mutation and records action IDs, role, time and score. Use an encrypted database backup for recovery. Protect database owner credentials.

## Progress and readiness

- [x] Next.js, TypeScript, Tailwind, server roles, database migration, CI and demo fixtures.
- [x] Six missions, strategy, budget, sponsor tools, evidence, print materials, recap and finale.
- [x] Local rules tests, two phone contexts in Chromium and WebKit, offline expense and reload, print PDF generation and disposable PostgreSQL integration.
- [ ] Verify hosting and private environment configuration. Review database permissions and backups. Test on both actual phones including Safari, outdoor contrast, keyboard focus, reduced motion and signed links. Check printed QR scans and page cuts.
- [ ] Sara supplies private content and validates keys, bagel and lunch availability, dietary needs, scenic stop, accessibility, parking, transit, weather and return time near the date. Rehearse the fallback route, pack and carry the sealed kit.

The game is not event-ready until the remaining checks are complete.


## Visual review

[Playwright gallery](docs/field-edition/README.md) • demo only. The two-phone test captures 390 × 844 screenshots in the Playwright output directory. It also checks the opening at 320, 375 and 430 CSS pixels wide. To update the gallery, run the demo e2e suite and review each image before copying. Never capture or commit personal photos, answers, letters or credentials. Travel photography is bundled locally from [Unsplash](https://unsplash.com/license). [Source URLs](public/trip/credits.txt) follow the image numbers. Barlow fonts are bundled via Fontsource. The menu artwork is original SVG.
