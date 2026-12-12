# AGENTS.md — JET LAG: The Kunal Edition

## Mandate
Build, test and maintain a real mobile-first adventure game, not a mockup. The game design below is approved. Work in `ssaraamer/kunal-valentine-jetlag`, inspect existing files first, create a feature branch, commit changes and prepare a pull request. Do not overwrite unrelated work. Maintain this file and a README with setup, deployment, testing and operator instructions. Ask only about essential blockers; document reasonable implementation decisions. Never claim tests or deployment succeeded unless verified.

## Product and event
- Player: Kunal. Game master: Sara, accompanying him as neutral sponsor, not an opponent.
- Saturday February 13, 2027; 7–9 hours including round-trip travel from Santa Clara to San Francisco. Suggested window 8:45–5:45, flexible. Drive to SF, then transit/walking. No unsafe rushing.
- Title: JET LAG: The Kunal Edition; Valentine's Day Special; classified PROJECT 0214. Sponsor: The Sara Foundation for Questionable Adventures.
- Inspired by Jet Lag: The Game, Avalon, Catan and Civilization V. Prioritize deep strategy, resource optimization, deduction, puzzles, branching routes, meaningful tradeoffs and chaotic humor. Not a generic romantic scavenger hunt.
- Kunal enjoys nature, scenic viewpoints and bagels; no pork. Fixed bagel breakfast and scenic finale; flexible territory choices in between. A mysterious invitation several days before the event must conceal the finale.

## Architecture and workflow
Use Next.js App Router, TypeScript, Tailwind CSS, and accessible motion (Motion or CSS). Prefer Supabase Postgres, private object storage and server-side authentication; equivalent free-tier services acceptable with documented rationale. Vercel hosts the app, GitHub is source of truth, Git integration deploys merged main changes and previews PRs. Use GitHub Actions for lint, typecheck, unit tests and build; Playwright for end-to-end flows. Pin dependencies with a lockfile. No paid services without explicit approval. If credentials or provisioning are needed, provide precise mobile-friendly instructions; never request secrets in chat or commit them. Include `.env.example`, migrations, seed/demo data and setup instructions. Do not assume deployment credentials are available in Codex. Provide verified PR and deployment links when available.

Public repository is approved. Keep actual secret answers, private photos, personal memories, finale text, access codes and credentials outside source and client bundles. Use server-authorized player and sponsor sessions, separate access codes, secure HTTP-only cookies, rate limiting, server-side role checks, and private signed media URLs. Fail closed when production secrets are missing. Demo mode must be clearly labeled and isolated from real game data. Use transactional database operations, idempotency keys, integer cents and audit logs. Synchronize both phones via realtime or polling. Cache nonsecret active mission information for offline use; queue safe retryable actions and show pending status, never claim unsynced actions succeeded. Provide manual recovery for poor connectivity.

## Visual direction
Orange, blue and white travel competition broadcast aesthetic, not generic SaaS. Navy #102C54, blue #2864C7, orange #F58220, white #FFFFFF, pale blue #EAF2FF, pale orange #FFF0E4. Bold typography, large numbers, ticket-style mission cards, classified envelopes, territory graph, animated score/currency changes, card flips, optional sound/mute, confetti, reduced motion, high contrast, outdoor readability and large touch targets. Mobile bottom navigation, responsive desktop layouts, clear loading/error/offline states. Distinct sponsor dashboard.

## Economy and scoring
Start with $200.00 shared real budget, 100 fictional coins, 0 XP, 0/6 fragments, one power-up and nine-hour allowance. Sara pays using her own card; Kunal manually logs actual expenses, categories, timestamps and optional receipt photo. Show balance, history, targets, corrections/reversals, audit log and warnings. Suggested targets: bagels/coffee $30, lunch $45, transit/parking $45, dessert/snacks $25, optional activities $20, emergency reserve $35. Flexible, not hard limits. Remaining funds go to a shared final treat. Never incentivize skipping meals or unsafe travel. No bank integration or prepaid card. Coins cannot be purchased with real money; wagers use fictional coins only.

Base XP across six missions: 100, 150, 200, 150, 200, 300 (1100 total). Ranks: Rookie 0, Field Operative 500, Elite Explorer 850, Master Strategist 1100, Legendary Agent 1400. Optional contracts, combos and achievements make 1400 attainable. Solo leaderboard/rank history only, no fake opponents. Finale always accessible regardless of score or missed missions.

## Strategy systems
Implement a territory graph with meaningful choices, entry conditions, travel estimates, contracts, rewards, resource bonuses, neighboring territories and hidden objectives. Candidate areas: Waterfront/Ferry Building, Chinatown/North Beach, Downtown/Union Square, Marina/Fort Mason, Presidio/Tunnel Tops and Crissy Field. Avoid backtracking and excessive travel; verify future venue hours, weather, parking and transit closer to event, label estimates as tentative. Provide accessible/weather alternatives.

Implement a branching technology tree with prerequisites and actual mechanical effects: Logistics (efficient transit, route intelligence, expedition planner); Commerce (bargaining, market intelligence, economic supremacy); Intelligence (codebreaking, reconnaissance, classified access); Diplomacy (sponsor influence, negotiation, emergency override). Balance scarcity and mutually competing paths. Use extra resources only if they have meaningful distinct functions. Include hidden contracts, incomplete information, deduction, optional intelligence purchases, combos, time-expiring opportunities, and fair disclosed risk rules. No arbitrary punishments or forced unsafe travel. Timers pause or expire optional opportunities only; essential missions and finale remain recoverable.

Shop examples: Intelligence Leak 25 coins, Curse Immunity 40, Double or Nothing 35, Territory Scanner 30, Classified Hint 15, Mystery Package 50. Define and implement effects, inventory, purchase/use validation and audit history. Curses: Forbidden Vocabulary (yes/no/okay), Unpaid Influencer (20-second dramatic tourism ad), Sponsor Takeover (one optional snack decision), Documentary Mode. Power-ups: immunity, double or nothing, hint, executive override. Mystery events: receipt audit, optional fictional stake, predict secret symbol, orange/blue photo, past memory photo. Sponsor triggers or approves events; no humiliating or unsafe requirements.

## Six core missions
1. Escape from Santa Clara — travel planning and optimization; 100 XP.
2. Great Bagel Heist — breakfast target $30, predict Sara's order, photo and expense log; 150 XP.
3. Waterfront Intelligence Operation — Ferry Building/market scavenger and deduction; 200 XP. Offer alternate territory contracts when appropriate.
4. Sponsor's Dilemma — lunch contracts with $30/$45/$60 targets and distinct XP/coin tradeoffs; 150 base XP. No pork, no skipped meals.
5. Transportation Gamble — transit/route optimization, optional fictional wager and curse; 200 XP.
6. Final Territory — scenic Presidio Tunnel Tops or Crissy Field/Golden Gate views, photo and logic challenge; 300 XP.

Create substantial original cipher, deduction and optimization puzzles with unambiguous solutions, hints, test cases and sponsor-editable answer keys. Use demo answers in repository only; actual answers configured privately. Mission state machine supports locked, available, active, submitted, approved, skipped and completed states. Automatic server-side puzzle checks; sponsor verifies photo/performance evidence manually, no AI image recognition. Prevent duplicate rewards. Sponsor can override, skip, pause, and recover any mission.

## Player interface
Invitation/entry, mission dashboard, live clock, territory graph, wallet, inventory, shop, research tree, contracts, evidence locker, achievements/ranks, rulebook, recap and secret finale. Show available decisions and their known consequences, not unrevealed secrets. Photos form a private scrapbook. Provide exportable recap. QR links open appropriate authenticated mission screens, not bypass authorization.

## Sponsor interface
Separate secure dashboard with live progress, evidence approval/rejection, expense correction, awards, event triggers, hints, mission reveal/skip/pause, clock control, finale unlock and content editor. Allow Sara to change mission descriptions, venues, puzzle answers, hints, rewards, event cards, invitation and personal finale without code changes. Confirm destructive actions and record audit trail. Include preview/test mode and a deliberate reset procedure that cannot accidentally erase real progress.

## Physical materials
Generate printable sponsor welcome letter, mysterious invitation, six numbered mission envelopes, cipher/deduction sheets, QR cards, twist cards, private answer key and print/cut/pack/reveal checklist. Sara carries all materials; no advance city visit or hiding objects. Sponsor dashboard indicates when to reveal each envelope. Print styles or PDF export; QR codes use configured deployment origin and require authentication. Keep actual answers and personal content private.

## Finale
Start with humorous performance review using actual game statistics (spending, territories, coins, XP, achievements, photos), then gradually reveal romantic relationship timeline, photos, inside jokes and a personal letter. Secret achievement: My Favorite Travel Partner. Do not invent personal memories or photos. Provide editable placeholders in sponsor-only editor and clearly flag missing content before event. Finale unlock must never depend on perfect performance; sponsor can reveal it anytime. Keep finale inaccessible to unauthenticated users and player until unlocked.

## Implementation milestones
1. Scaffold, database schema/migrations, authentication, design system, responsive shell and CI.
2. Transactional game engine, wallet, missions, inventory, scoring, shop, research, territory/contract systems and synchronized dashboards.
3. Original puzzles, event rules, evidence upload, sponsor editor, printable materials and finale.
4. Offline/recovery, accessibility, security review, tests, full simulated playthrough, deployment instructions and event readiness checklist.

Implement in coherent increments; do not stop at a plan or static prototype. If external provisioning blocks integration, continue independent implementation with isolated demo/test fixtures and document exactly what remains. Keep a progress checklist in the repository.

## Acceptance tests
- Player cannot access sponsor actions, unrevealed answers, private finale or other sessions; unauthenticated access denied.
- Wallet arithmetic in cents, corrections, duplicate retries, concurrent updates, coin purchases and reward idempotency verified.
- Two browser contexts synchronize progress; reload and reconnect preserve state; offline actions are clearly pending and safely retried.
- Branching routes, tech prerequisites, shop effects, curses, mission verification, skipped missions and finale override work end-to-end.
- Full six-mission simulated playthrough plus alternate route and interrupted playthrough; rank thresholds and bonuses verified.
- Mobile viewport (including iPhone Safari where feasible), touch targets, keyboard navigation, reduced motion and print layouts checked.
- No secrets in Git history, client bundle, logs or public storage; private media authorization verified.
- CI passes; Vercel preview/production status verified if available. Report exact commands, results, limitations and remaining manual steps.

## Final readiness
Before February 13, Sara must supply actual private finale content, confirm venues and route, test both phones, verify parking/transit/weather and print/pack envelopes. Never describe the game as event-ready until these checks are complete. Keep GitHub as durable source of truth so future feature requests can be implemented as PRs and merged to deploy.

## Field edition • controlling revision for V3

This section supersedes earlier conflicting UI, mission, review and reward instructions. Keep the adventure physically grounded, strategically rich and immediately playable. Aim for a five-second understanding of the next action. Use original travel competition art and typography, real scenic photographs, illustrated stamps, an envelope motif, a compact persistent money / coin / time strip and one dominant action. No romantic spoilers on entry. Show one beat at a time, from reveal through field objective, interactive decision, animated automatic payout and the next physical direction. Move receipts, evidence, rules and less frequent controls out of that path.

1. Route contingency puzzle and first reward.
2. Predict Sara’s breakfast, decipher a menu signal and choose a coin tradeoff. Introduce budgeting here.
3. Pick a connected neighborhood on a map, explore it, deduce the truthful lead and have Sara verify the observation in person.
4. Choose a lunch contract and optimize a fictional menu. Never require a specific purchase.
5. Introduce research, shop, power-ups and optional curses through a transit connection challenge.
6. Use earlier route, contract and research decisions in a final navigation puzzle. Let Sara reveal a private, gradual photo, memory and letter sequence at any score.

Check objective solutions on the server. Credit rewards once in the successful transaction, including after human verification. Preserve support for older saved puzzles, pending reviews, earned balances, custom answers, recovery and private data. No database reset or paid service. Live operations show Sara the current task, next envelope, answer, verification instructions and recovery actions. Keep editing and trip preparation separate.

Play through login to ending in two mobile contexts. Capture iPhone-sized Playwright screenshots for each major screen and include them in the PR using only disposable demo data. Inspect action clarity, enjoyment, polish, brevity, personalization and first-time comprehension. Recheck privacy, retries, offline behavior, reduced motion and printed materials.

## Hybrid edition • controlling revision for new games

Follow the approved PROJECT_0214_CODEX.md and the supplied 20-page player kit, private three-page sponsor kit and one-page fragment sheet. They supersede any conflicting content or mechanics above. Keep the handoff, official PDFs, private key, code, gift text and media out of source and demo data. Keep pre-hybrid saves playable with their original rules. Do not reset private data or silently migrate a running game.

- The Draft → The Great Pastry Heist → The San Francisco Takeover → The Negotiation → The Endgame → The Final Transmission. Use the approved text in lib/trip.ts, physical challenges and rewards in lib/hybrid.ts. Do not invent substitute puzzles. Only Sara may authorize safe field changes.
- Every player and sponsor view must identify the current mission, goal and next instruction. Use the printed navy masthead, orange stripe, blue and cream cards, condensed type, schematic map and travel photography. Preserve mobile Mission / Map / Wallet / Gear and Live / Prepare / Edit / Wallet. Keep one primary stage action. Never ask the driver to use the phone.
- Keep scoring, spending, private information, one-time bonuses, signed media, sponsor checks and the final release server-authoritative. Never gate the ending on points, timing, food choices or all pieces being available. Verify role isolation and old saves alongside all branching rules.
- Rehearse both roles through the finale at 390 × 844. Review and include safe sample screenshots for all major views. Keep private print previews local. No paid services, publishing private content or merging without explicit approval.
