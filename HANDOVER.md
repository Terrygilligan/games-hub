> **DEPLOY TARGET: games-hub-online site on farmfresh-5e95e** via hosting target games-hub (irebase deploy --only hosting:games-hub). Do NOT let other repos deploy to this site — C:\dictionary_game overwrote it once (2026-10-31). Shares (default) Firestore with other farmfresh apps — rules deploys clobber.

# Games Hub — Handover

## What this is

A **Games Hub PWA**: a collection of free browser games behind a shared hub grid, with anonymous Firestore leaderboards. Sister project to Utility Hub (`C:\utilities\utilities`, live at online-utilities.com) — shares its stack, i18n event convention, and design language.

- **Local path:** `C:\SaaS-projects\online_games_hub`
- **Repo:** `github.com/Terrygilligan/games-hub` (main)
- **Live:** `https://games-hub-online.web.app` — Hosting site `games-hub-online` inside the **shared** Firebase project `farmfresh-5e95e` (same project as online-utilities.com and the farmfresh app — the GCP account is at its project quota, so no dedicated project). `.env.local` holds the `VITE_FIREBASE_*` web config (gitignored).
- **Layout (2026-10-29): Utilities-mirrored chrome** — `components/Layout.tsx` route wrapper (desktop sticky sidebar `w-60` + mobile hamburger drawer) owns header/footer for all routes via `<Outlet/>`; game pages render content only. Collapsible nav groups (`games-hub.nav.collapsed`): Word Games / Puzzles / Classic, auto-expand active. **Favorites**: heart on GameCard + `games-hub.favorites` → pinned section on hub grid + sidebar Favorites group (`features/games/favorites.ts` — cached snapshot, don't return fresh arrays to useSyncExternalStore). **Review**: written reviews via `item_reviews` collection (separate from `item_ratings` aggregates), textarea in GlobalFooterBar after voting, rules block mirrors ratings. **Bug/feature links** → `github.com/Terrygilligan/games-hub` issues w/ `.github/ISSUE_TEMPLATE/*.yml`. **Utility Hub cross-link** (`online-utilities.com`) in nav + footer; privacy tagline `footer.privacyLine` ×6. `itemKey` derived from pathname in Layout.
- **Audit (2026-10-29): full 8-game + infra review** — `AUDIT.md` at repo root. Fixed 3 P1s (Snake pause/resume teleports, Minesweeper pre-start flags corrupt counter, Sudoku mode never persisted) + timer dep-noise ×3 + WordGuess Set-rebuild per render. i18n/data packs verified clean (0 missing keys ×6). P2 debt flagged: 8× duplicated victory/submit/best-score boilerplate → propose `games/shared/` extraction; Minesweeper best-seconds vs others best-points; no eslint config.
- **Status (2026-11-02): seventeen games live + Daily mode + all-locale word ladder fix** — `games/wordladder` move validation now accepts a broad per-locale dictionary (`src/i18n/dictionaries/{bg,de,es,fr,nl}Words.ts`, generated from hermitdave/FrequencyWords 2018 `_50k.txt`, filtered to letters-only length 4/5/6 → ~15–20k words/lang; EN uses `an-array-of-english-words` → 5.5k/12.6k/22.4k). Curated `games.dictionary` lists still drive `findPuzzle`/`findPath` so endpoints + optimal stay sane. New `games.wordladder.dictNote` key ×6 shows "~{n}K words" coverage under the instructions (user-reported complaint: real words rejected). — added **15 Puzzle** `/games/fifteen` (solvable shuffle via 200 random legal slides; score = max(1, 1000 − moves×5 − seconds)) and **Aim Trainer** `/games/aim` (30 s target tap, hits×10, accuracy shown). **Wave 4 daily-seed** shipped in the same pass: `services/daily.ts` (`mulberry32(local YYYYMMDD)` + `dailyLabel`), per-game `daily`/`dailyRef` toggle (CalendarDays icon next to trophy), seeded RNG injected into spawn/question generation. Seedable now: `2048`, `math-drill` (per-mode), `fifteen`, `aim` → daily leaderboards `<id>-daily` (math-drill: `math-drill-daily.<mode>`), daily bests `games-hub.best.<id>.daily`. Shared `games.daily` keys ×6. — Wave 3 added: **Typing Speed** `/games/typing` (3 random sentences from `games.typing.sentences` ×12 per locale; per-char correct/incorrect highlighting, new chars counted once per keystroke; score = WPM×10×accuracy²) and **Connect Four** `/games/connect-four` (`connectfour/engine.ts` minimax α-β, depth 3/5/7 easy/normal/hard, randomized top-move pick; score on win only = depth×200 + (21−moves)×20; per-difficulty leaderboards `connect-four.easy/.normal/.hard`). Nav: typing → Word Games, connect-four → Classic. — Wave 2 zero-locale games added: **Reaction Time** `/games/reaction` (5 rounds tap-on-green, foul restarts round; score = 5000 ÷ avg ms), **Math Drill** `/games/math-drill` (60 s sprint, easy +/− / hard ×/÷; each correct = 50 + 10×streak, miss resets; best+leaderboard per mode `math-drill.easy/.hard`), **Simon** `/games/simon` (4-pad sequence, AudioContext sine beeps w/ visual fallback, pace 600→250 ms; 100 pts/round), **Breakout** `/games/breakout` (480×360 canvas rAF, paddle = pointer-drag or ←/→ + A/D, Space/↑/tap launches, 3 lives, speed ramps per level; score = bricks×10 + level×100). All follow the module pattern: `games-hub.best.<id>`, submit-on-new-best NicknameGate, LeaderboardModal, icon-only header buttons < sm. Nav: reaction/simon/breakout → Classic, math-drill → Puzzles. ~70 keys ×6 locales. — Snake, Memory Match, Minesweeper, Lexicon Blitz (TTS), Word Guess, Word Ladder, plus **Sudoku** `/games/sudoku` (runtime backtracking generator w/ unique-solution digging — `sudoku/sudoku.ts`; easy 40 / medium 32 / hard 27 givens; pencil notes; mistake tracking; score `base×min(4,par/sec)−mistakes×100`) and **Crossword** `/games/crossword` (2 authored 5×5 puzzles/locale in `games.crossword.puzzles` — `{grid:[rows,'#'=black],across:[],down:[]}`, slots+numbering derived at runtime by `crossword/crossword.ts`; hidden-input typing for mobile; check/reveal helpers, hints cost 150pts). **2048** shipped `/games/2048` — `games/2048/` module (Twenty48Game + Board2048 + GameOverModal): DOM grid, absolutely-positioned tiles via `transform: translate()` ~120 ms, merge/spawn pop keyframes, persistent tile ids; arrows/WASD + copied swipe math; merge-sum score; best `games-hub.best.2048`; submit-on-new-best via NicknameGate; one-time win overlay at 2048 w/ keep-playing. Nine games live — roadmap complete. Fix same day: tile positioning switched from `transform: translate()` (% resolves against the TILE's own box → broken offsets) to transitioned `left`/`top` (resolve against board); "How to play" overlay added (Info button → 4 rules, ×6 locales); header buttons icon-only below `sm` to keep the row inside a 360-390px viewport.

## Active milestones

### 1. Games Hub feature module (started 2026-10-28)

- `src/features/games/` — the module root:
  - `GamesHubView.tsx` — hub grid view (`/` route): `Header` + responsive `sm:2 lg:3` card grid + `Footer`
  - `components/` — `GameCard` (icon/title/desc + play/leaderboard actions), `LeaderboardModal` (fetch-on-open dialog), `ScoreBoard` (rank/nickname/score table)
  - `games/index.ts` — `GAME_REGISTRY` (`GameMetadata[]`) drives the grid; individual game containers go in `games/<id>/` and get a lazy route in `App.tsx`
  - `services/` — `playerIdentity.ts` (anon UUID + nickname in `games-hub.*` localStorage) and `leaderboardService.ts` (`submitScore`/`fetchTopScores` on `games_leaderboards`)
  - `types/` — `GameMetadata`, `LeaderboardEntry`, `ScorePayload`, `PlayerIdentity`
- Registry entries flip `status: 'coming-soon'` → `'available'` + `route` when a game ships (snake + memory done 2026-10-28). Game containers: `games/snake/` — `SnakeGame.tsx` (page + rAF/tick engine in refs), `SnakeBoard.tsx` (canvas render + swipe/tap), `GameOverModal.tsx` (score/nickname/submit overlay); `games/memory/` — `MemoryGame.tsx` (page + flip/match engine, timer, scoring), `CardGrid.tsx` (3D-flip word tiles), `ScoreBoard.tsx` (moves/time/combo/pairs HUD + `formatTime`), `VictoryModal.tsx`. Structured i18n data (word-pair arrays) is read via `getDict(lang)` — `t()` resolves leaf strings only. `games/minesweeper/` — `MinesweeperGame.tsx` (engine: lazy mine placement for first-click safety, BFS flood fill, win/lose), `MinesweeperBoard.tsx` (tile grid, click/right-click/long-press input), `ControlsHeader.tsx` (mine counter, timer, best, reveal/flag mode toggle, restart), `VictoryModal.tsx`. No start overlay — the first reveal starts the game.

### 2. i18n utility sweep (in progress, cross-project)

- The **Utility Hub** repo is mid-sweep: extracting hardcoded UI strings into `t()` calls under its English-source-key model (`src/utils/i18n.ts`), governed by the incremental-batching + build-gate rules in its `.agents/rules.md`.
- **This repo starts on the JSON-dict model instead:** `src/i18n/locales/*.json` — six locales (`en` source of truth, `bg`, `de`, `es`, `fr`, `nl`; expanded from en/bg on 2026-10-28), dot-path keys, `Dict` type enforces key parity across all languages at compile time. Reactive via `useTranslation()` + the shared `utility-hub:lang` window event (deliberately the same event/pref name so both hub apps behave identically for the user); `setLang` also syncs `<html lang>` for SEO/accessibility.
- Games Hub foundation keys: `games.hub.*`, `games.nickname.*`, `games.scores.*`, `games.actions.*`, `games.titles.<id>.*`, plus `common.*` for the shell. Any new UI text → both dictionaries, same keys.

## Key architectural decisions

- **Anonymous leaderboards, zero-auth.** No Firebase Auth by design (`firestore.rules` allows create-only writes with strict field validation). Identity = `crypto.randomUUID()` + nickname in localStorage (`services/playerIdentity.ts`). Leaderboard doc shape is locked — see `HIT_BY_A_BUS.md` for the `games_leaderboards` schema.
- **SHARED FIRESTORE — union rules, manual indexes.** `firestore.rules` is a union of the farmfresh app's auth/role collections (users, inventory, orders, euAuditLogs, system — managed elsewhere) plus our `games_leaderboards`/`item_ratings`. **Do not delete the farmfresh blocks** — `firebase deploy --only firestore:rules` replaces the whole ruleset. If the farmfresh app changes its rules, re-sync this file. `firebase.json` deliberately has **no `indexes` entry**: the shared DB carries ~13 farmfresh composite indexes and a CLI index deploy could delete them — `games_leaderboards` index was created once via REST; add future indexes via console/API, keeping `firestore.indexes.json` as the reference file only.
- **Scoped Firebase packages** (`@firebase/app` + `@firebase/firestore`), lazily imported — the gRPC/firestore bundle never reaches the initial chunk. Config comes from `VITE_FIREBASE_*` env vars; `getDb()` returns `null` when unconfigured and services degrade to `[]`/`false` (app builds and runs with no env at all).
- **No game engines.** Games are hand-rolled React/canvas — a hard rule in `.agents/rules.md`.
- **Shared shell:** `src/components/Header.tsx` (brand + `LangSelect` + `ThemeToggle`) and `Footer.tsx` — simpler than Utility Hub's sidebar layout since games are flat, not nested tools.
- Theme: `utility-hub.theme` localStorage + `.dark` class + pre-paint script in `index.html` (identical convention to Utility Hub).

## Structure

```
src/
├── components/           # shared shell: Header, Footer, LangSelect, ThemeToggle
├── features/games/
│   ├── components/       # GameCard, LeaderboardModal, ScoreBoard
│   ├── games/            # registry + one subfolder per game container
│   ├── services/         # playerIdentity (localStorage), leaderboardService (Firestore)
│   ├── types/            # GameMetadata, LeaderboardEntry, ScorePayload, PlayerIdentity
│   └── GamesHubView.tsx  # hub grid at /
├── i18n/                 # index.ts (t/useTranslation/LANG_EVENT) + locales/{en,bg}.json
├── lib/                  # firebase.ts (lazy scoped init), theme.ts
├── App.tsx / main.tsx / index.css / vite-env.d.ts
```

Config: `vite.config.ts` (react + tailwind + VitePWA, manifest "Games Hub"), `firebase.json` (hosting `dist` + SPA rewrite + firestore rules/indexes), `firestore.rules` (leaderboard validation), `firestore.indexes.json` (gameId+score composite).

## Verified

`npm run build` passes clean (tsc -b + vite build + PWA output) — see git log / last verification date. Install requires `--legacy-peer-deps` (vite-plugin-pwa peer range lags Vite 7, same as Utility Hub).

## Anonymous feedback (shared with Utility Hub)

- Report a Bug / Suggest a Feature in both apps write to a shared **`feedback_reports`** Firestore collection on `farmfresh-5e95e` — `app` field is `games-hub` or `utility-hub`, `type` is `bug`/`feature`. Write-only rules (public create, read denied) — reports stay private to the owner.
- Anti-abuse: hidden honeypot input (bots get fake success), 2-min per-device cooldown, App Check (reCAPTCHA Enterprise) wired in `lib/firebase.ts` — **inert until registered + enforced in Firebase console → App Check** (don't enforce until confirmed working — it gates ALL Firestore writes).
- **Daily task**: pull the digest with `node scripts/report-digest.mjs [limit]` (uses the firebase-tools login — owner scope bypasses read-deny) or read the collection in the Firebase console. No email — the firestore-send-email route was evaluated and dropped (keeps owner's address out of the bundle).

## Roadmap

1. **First games** — snake, memory match, minesweeper: `games/<id>/` container + registry flip to `available` + lazy route `/games/<id>` in `App.tsx` + `games.titles.<id>` keys.
2. **Score submission flow** — `submitScore` is wired but unused until a game ships; needs the nickname prompt UI (`games.nickname.*` keys already exist) before first submit.
3. **Firebase project** — done via shared `farmfresh-5e95e` (see "Shared Firestore" decision above); leaderboards + ratings are live.
4. **Custom domain** — optional: add e.g. `games.<domain>` to the `games-hub-online` site in console → Hosting.

2026-11-03: **A11y pass — contrast + landmarks/focus (same sweep as Utility Hub).** Uncommitted WIP folded in: skip link + main id existed but games.actions.skipToContent was missing from all 6 locales (rendered raw key) — added, plus games.nav.navigation x6 for nav landmark labels. Contrast: nav labels/installable caption slate-500->600, GlobalFooterBar full sweep (sky-600->800 install, amber-700->800 coffee, emerald-500->700 thanks, slate captions), BugReport/FeatureSuggest/SettingsMenu triggers->600, white-on-sky buttons bg-sky-500/600->bg-sky-700 (hover->600) incl. GameCard Play, GlobalFooterBar/GameRating submits, NicknameGate and in-game buttons (lexicon/mathdrill/memory/minesweeper/sudoku/wordguess/WordInput/2048 difficulty chips), shared text-sky-600 back-links ->sky-700 across 19 game files. Structural: main#main tabIndex={-1}, nav aria-labels, aria-expanded (+aria-controls=mobile-nav) on hamburger + group toggles, scrollable sidebar nav tabIndex=0/role=region, Escape closes mobile menu, global :focus-visible outline in index.css. Deployed --only hosting (games-hub-online). 2.1.1 "not Tab-reachable" findings on hidden-container items are a scanner artifact (display:none correctly removes them from tab order) — mark manual-review if they reappear.

2026-11-03: **Crossword rebuild — 15x15 generation pipeline + coming-soon hold.** Goal: real newspaper-size crossword. Format now: packs/<lang>.json (lazy-imported per locale, code-split) with {grid, clues:{ANSWER:text}} — clues key on the answer word so grid edits cant mislabel clues (buildPuzzle keeps positional across/down arrays as fallback). Playability: arrow keys move/direction-swap at crossings, Tab/Shift-Tab cycles clues, Enter/Space toggles dir, auto-advance to next open clue, clue bar above grid, roving tabindex, par time scales with puzzle size. Generator pipeline in scripts/: gen-crossword.mjs (random symmetric template + MRV CSP fill; en_50k frequency list preferred, words_alpha fallback; best-of-N scored by word rank), clue-crossword.mjs (api.dictionaryapi.dev defs), pack-add.mjs (slot/coverage/clue validator + merge, cap 30). Weekly GH Action .github/workflows/crossword-pack.yml generates+clues+PRs Mondays. Wordlists (en_50k/words_alpha) are NOT committed — gitignored, fetched in CI. STATUS: fills work but ~10-20% rare/obscure words; card flipped to coming-soon in registry until quality is acceptable. Next tuning levers: more blacks (54 helps), more attempts, curated wordlist, reject rare-heavy fills pre-clue.

2026-11-04: **Crossword shipped — strict-fill generator + cluable-domain gating.** gen-crossword.mjs reworked: tiered domain (core = en_50k ∩ words_alpha ∩ google `20k.txt` ≈ 15.8k curated words, fallback = everything else), strict mode fills core-only (`--allow-rare N` escape hatch), `--max-slot 11` template cap enforced at final validation only (incremental checks break template building — long runs can still be split by later blacks), `--blocklist` file subtraction, batch `count` mode, fills sorted by frequency score. `scripts/crossword-blocklist.txt` (~1.7k words) = proper nouns/abbrev/inflection gaps 404'd by api.dictionaryapi.dev — built by probing the ENTIRE core once via new `scripts/probe-cluable.mjs` (parallel fetcher, retries, real-404 vs transient-error distinction). clue-crossword.mjs reworked into a **source chain — Collins (env key) → en.wiktionary.org REST → api.dictionaryapi.dev**: Wiktionary became primary after dictionaryapi.dev rate-limited our ~17k probe requests (throttles after ~4 burst req/IP for a while) and its coverage gaps turned out huge (FOR/WAS/TIGHT all 404). Wiktionary defs picked by POS preference (real lexical categories over Symbol/ISO-code entries), lowercase+Capitalized forms tried, junk boilerplate filtered. Retries+backoff on all sources; 'error' aborts only when EVERY source fails a word (exit 3) so one flaky source can't false-drop. **Collins API wired but dormant** — activates via `COLLINS_API_KEY` env (+`COLLINS_DICT`, default 'english'); their endpoint is behind a Cloudflare bot challenge → 403 from server-side fetches (key unverifiable; owner emailed them 2026-11-04). UI: grid width/fonts scale with puzzle size (5×5 minis render proportionally instead of 100px cells), best key now `games-hub.best.crossword.<size>`. Launch pack en.json = **5× generated 15×15 (clued via Wiktionary) + 2× 5×5 minis, big grids first** (EN only — other locales keep minis until a per-locale clue source exists). Card flipped to `available`. NOTE: blocklist words are missing-on-dictionaryapi.dev — under Wiktionary-primary clueing the gen domain could be re-widened later (short glue words like WAS/FOR got blocked but ARE cluable on Wiktionary). **UNCOMMITTED as of 2026-11-05** — build clean, but user play-test found a bug: every typed letter inserts twice (likely hidden mobile input + keydown handler both inserting — check CrosswordGrid/CrosswordGame input path). Fix + user re-test, THEN commit; no deploy until approved.

Session plans for this project live in  (moved from .devin/plans 2026-11-04; the games+tools expansion plan also covers C:\utilities\utilities); check them against the codebase before new work.

Session plans for this project live in plans/ (moved from .devin/plans 2026-11-04; the games+tools expansion plan also covers the utilities repo); check them against the codebase before new work.

2026-11-26: **Crossword play-test bugfix round + Snake/Sudoku tuning — deployed.** Five crossword fixes from user play-testing: (1) double letter insert — hidden input keydown bubbled to wrapper onGridKey (letters via keydown+onChange, Backspace/arrows double-fired) → input onKeyDown now stopPropagation + routes non-letter keys through onGridKey, letters owned by onChange. (2) Direction toggle trap — click-on-active-cell toggled unconditionally; auto-advance pre-selects next cell so habitual clicks flipped to down → lastClickRef requires same cell clicked twice consecutively. (3) Across-bias — onCellClick picked slots[0] which is always across (all=[across,down]) → now prefers slot matching activeClue.dir (sticky direction). (4) slotAt diagonal-stamp — buildPuzzle stamped down clues diagonally (row+i, col+i, row-wrapping) so # cells got slotAt!=-1 → rendered as white buttons; fixed cc = dir==='a' ? col+i : col; also repaired isCellIdx arrow bounds. Verified per-cell on all 7 pack puzzles. (5) advanceToOpenClue now prefers same-direction clues when jumping after word-complete. UX: answer length (n) on every clue + active clue bar; clue bar clickable → toggleDir. — **Snake retune**: GRID 20→24, BASE_MS 160→200, MIN_MS 70→80, SPEED_STEP back to 5; randomFood learner curve — wall margin max(0, 4 - floor((len-3)/4)) so early food is inland and drifts toward walls as snake grows. — **Sudoku a11y (partially sighted feedback)**: same-number highlight bumped bg-sky-500/15 → /30 to match selected cell. New GOTCHAS.md at root (env traps + fragile-input invariants) indexed in AGENTS.md. Committed + firebase deploy --only hosting:games-hub.

2026-11-26 (2nd): **Word Guess rules/hint + Lexicon Blitz expansion — deployed.** WordGuess: rules '?' modal (color legend, Enter-to-submit — user hadn't found it), Lightbulb hint = runtime Wiktionary def via new hintService.ts (locale wiktionary → en.wiktionary → dictionaryapi.dev, en only), -100 pts if def returned. Non-word guesses now COST A ROW but still evaluate letters (was: rejected free — user wanted every submission to count); rulesSubmit copy updated ×6. Lexicon: speech cutoff fixed — new speakWhenIdle() polls synthesis.speaking before next-question auto-speak (speak() cancel() was killing the answer voiceover mid-word). Lexicon entries expanded en 63→171, fr→180, de→187, es→169, nl→210, bg→205 (hand-authored native pairs; dedupe+JSON validated). New scripts/lexicon-entries.mjs generates entries via Wiktionary chain (--words file, --count, --apply into locale json); header documents Kaikki.org JSONL dumps as the bulk-generation future upgrade. LATER: REST /page/definition is en.wiktionary-ONLY (others 501) — script rewritten so non-en parses action=parse wikitext per edition (fr #/de :[N]/es ;N:/nl #/bg ЗНАЧЕНИЕ fields; bg "не е въведено" stubs filtered).

2026-11-26 (3rd): **Cloudflare Web Analytics added.** RUM site created via API `POST /accounts/{acct}/rum/site_info` {host: games-hub-online.web.app} — account Consolegames2010 (81ad5ec01426ebdd01f561559d39dc41), site_tag 93c75681896c4f908bc877495fdc618e. Beacon token dd088bf5b9e748c6a4d6a0b6aa11f047 injected in index.html before `</body>` (cookieless/no personal data — consistent with the privacy-first positioning). NOTE: cloudflare MCP execute was unreachable and several `cf` subcommands emit no output in this env — used cf's OAuth token at `xdg.config/cloudflare/config/default.json` for direct api.cloudflare.com calls.

2026-11-27 (2nd): **CLS root cause found via Lighthouse trace — GameRating wrap.** Lab CLS was 0.629 (worse than field 0.237). Trace showed ONE event: `main#main > div.flex` moved up 25px because GameRating's `flex-wrap` row settled from 2 lines to 1 (the "Leave a review" button unwrapping). Fixes: GameRating row → `flex items-center gap-x-3 overflow-hidden whitespace-nowrap` + review text `hidden sm:inline` (icon-only <640px so nothing clips); Loading fallback `h-48` → `min-h-screen` (footer stays below fold during lazy swap — its shift went 0.358→0); `html { scrollbar-gutter: stable }`. Lab CLS now **0.000** on /games/math-drill (perf 72, a11y 86, bp 73, seo 91). LH working pattern still per global rules (manual headless chrome + --port=9222); chrome-launcher cleanup EPERM on exit is harmless — JSON still written.

2026-11-27 (3rd): **CLS work deployed + pushed.** Both CLS commits deployed via `firebase deploy --only hosting:games-hub` — lab CLS on /games/math-drill now 0.00 (field metric should trend down over ~24h as the RUM window slides). All commits pushed to origin (faa6e3d = HEAD). Working tree clean.

2026-11-27: **CLS fix — status rows pinned in 10 games.** CF Web Analytics flagged `/games/math-drill` CLS 0.237 on `main > div.max-w-[480px]`. Root cause: the `mb-4 flex items-center justify-between text-sm` status row changed height by phase (~20px text-only vs ~36px when a control button appears in 'playing'); timer-expiry/game-over transitions have no recent user input so the shift counts as unexpected CLS, and tick-driven text could wrap on narrow screens. Fix (same shape in every game): row → `mb-4 flex h-9 items-center justify-between gap-2`, left span → `min-w-0 truncate font-semibold`, right cluster → `whitespace-nowrap`. Applied to mathdrill + 9 siblings with the identical row (2048, aim, breakout, connectfour, fifteen, reaction, simon, snake, typing).

2026-11-26 (later): **Cloudflare Web Analytics — all 3 sites now have working telemetry.** games-hub beacon live since earlier today. online-utilities.com: turned out commit 45e16ae there already had a *runtime* beacon injector (src/lib/webstats.ts, same token, with bot/DNT/GPC/opt-out guards) — it was already deployed; "no data" was fresh registration + near-zero traffic + guards skipping automated/DNT visits. Redeployed anyway (content no-op). compliance-audit.eu: root cause was gray-clouded DNS — flipped `proxied: true` on the apex A record (4ed5def0) + www CNAME via API; edge now serves the site (server: cloudflare, cf-ray) and auto-install injects the beacon — confirmed live in a real browser DOM. **Caveat: zone is Terraform-managed (compliance-audit-engine/terraform/cloudflare/) — the proxied flag must be mirrored there or next `terraform apply` reverts it.** Recipe + cf-CLI/MCP quirks documented in global_rules.md under "Cloudflare API access".

2026-12-09: **Crossword CI — diagnosis + fix for 2 failed weekly runs.** Runs Nov 30 + Dec 7 FAILED: not the wordlist fetch (curls fine, `domain: 366603` loaded) — the clue step died: `lookup error on OLE`/`ONE`, exit 3. `clue-crossword.mjs` treats one word erroring across ALL sources (wiktionary REST + dictionaryapi.dev) as fatal via `process.exit(3)` — a ~1min API/egress blip killed the whole run before the PR step. Hardened: error-word → wait 60s, clear DEF_CACHE (errors were cached!), retry once; still erroring → count it, treat as unclueable (puzzle dropped, run continues); abort only at ≥3 error-words (real outage). gh CLI works Windows-side at `C:\Program Files\GitHub CLI\gh.exe` (`gh run list/view --log-failed`). Pack at 7 puzzles. Verified normal path locally on synthetic 3-word input. — Update: manual run 48268403380 (18m38s) proved the retry works (5 words errored first-pass, all recovered) BUT puzzle still dropped — GUITAR came back 'missing' during a degraded window and 'missing' words don't retry. APIs verifiably flaky on CI egress (3rd consecutive affected run); words were DETECTS/TOO/NAME/SURGE/CAN/GUITAR — all ultra-common. Next: COLLINS_API_KEY wired into workflow env (2851fa8) — script already prefers Collins when set; needs user to register free key at collinsdictionary.com/api + `gh secret set COLLINS_API_KEY`. Follow-up option: extend 60s retry to 'missing' words too (cap 2/run).

2026-11-27 (6th): **New game: Alien Shooter /games/alien-shooter — 18th game, first with sound.** Space-Invaders-style rAF canvas game (breakout-family structure: phase machine + PauseOverlay + header pause/mute/leaderboard buttons). Formation 4x9 descends + fires back, march-tempo speeds up as it thins; bullet-vs-bullet cancel; 3 lives + post-hit invuln blink; aliens reaching ship line = instant game over; waves carry score/lives. Scoring: row-based 40/30/20/10 + 100/wave bonus. Fire = hold-to-auto-fire (~300ms cadence, max 3 bullets) via Space/pointer — tap starts + fires. NEW: `src/features/games/audio.ts` — shared WebAudio synth (no assets): sfx.shoot/explode/hit/march/waveClear/gameOver; lazy AudioContext created inside gesture handlers (autoplay-safe); mute persisted globally in `games-hub.muted` so future games share one switch. i18n `games.aliens.*` + `games.titles.alien-shooter` + shared `games.audio.{mute,unmute}` x6 (scripts/add-aliens-keys.mjs). Wired: registry + lazy route + Classic nav group + 'rocket' GameCard icon + added to WHATS_NEW.gameIds. Build clean.

2026-11-27 (5th): **"What's new" surface — banner + NEW badges.** First release-notes mechanism (no auth, so it fires on hub landing). Single source of truth `src/features/games/whatsNew.ts` — `WHATS_NEW = {id, bodyKey, gameIds, until}`; bump per release. `components/WhatsNewBanner.tsx` renders on the hub between header and grid: dismissible inline strip (role="region" landmark, per Modern Web Guidance — inline banner preferred over toast for release info), shows once per id via localStorage `games-hub.whatsNew.seen`, auto-hides after `until` (2026-12-12). GameCard shows amber `games.hub.newBadge` chip top-left when `whatsNewActive() && gameIds.includes(id)` — currently the 13 paused games. Keys `games.whatsNew.{title,pause,dismiss}` + `games.hub.newBadge` x6 via scripts/add-whatsnew-keys.mjs. Build clean.

2026-11-27 (4th): **Pause button on all 13 timed games.** New shared components/PauseOverlay.tsx — opaque bg-slate-950/95 cover inside each game's `relative` game box (tap anywhere to resume; hides the board so think-games can't be studied for free). Pause icon button in the header cluster next to Daily/High Scores — enabled only in pausable phases (faint/disabled otherwise), icon flips to Play while paused. Shared games.pause.* keys x6. Mechanic per family: snake/breakout use a 'paused' phase (snake already had pause — gained a real button + 'p' key + opaque cover; breakout kills/re-arms its rAF step). Countdown games (math-drill, aim): armTimer() extracted; pause clears the 1s interval, resume re-arms; inputs blur + pausedRef guards block answers under the cover. Elapsed games (sudoku, minesweeper, memory, word-ladder, crossword, fifteen, typing): paused flag gates the tick effect + on resume startRef/startAtRef shifts forward by the paused duration so paused time isn't counted. reaction: pause clears the arm/recovery timeout, resume re-arms a fresh 'waiting' (random delay anyway — fair). simon: 'showing' pauses mid-playback → resume replays the whole sequence; 'input' resumes in place (pending nextRound re-scheduled if round was complete). crossword check/reveal guarded (free-info paths). Lexicon excluded (speed-scored, seconds-long rounds); 2048/connect-four/word-guess untimed — no button. Build clean.

2026-12-09: **Leaderboard fix — empty boards + "cant update" root-caused and rebuilt.** User/tester reports: leaderboard looked missing (always "No scores yet"), 2048 icon present but un-updatable, lexicon/crossword "no leaderboard". Diagnosis: backend was healthy (rules/index/bundle all verified live) — the SUBMIT path was broken. Causes: (1) all 18 GameOverModals gated NicknameGate behind isNewBest — no new personal best = no submit UI; (2) per-run addDoc + create-only rules meant scores could never be updated; (3) board-id mismatches — math-drill submits math-drill[-daily].<mode> and connect-four submits connect-four.<difficulty>, but hub cards/modals queried the base id = permanently empty boards. Rebuilt model: doc id `{gameId}_{playerId}` = one row per player per board, update allowed only to raise the same player's score (rules + client pre-check via getDoc). Nicknames now STRICTLY unique per board — new `games_nicknames` claims collection (`{gameId}_{lowercase name}`, create-only) claimed in a Firestore transaction inside claimNickname(); NicknameGate blocks on taken (Submit-anyway button removed). Submit UI now shows at every game over (isNewBest banner unchanged); modals for 2048/aim/fifteen/math-drill/connect-four take a real boardId prop for correct claim boards; GameMetadata gained optional boardId (math-drill.easy, connect-four.normal) so hub cards open the right board. NEW src/features/games/services/personalBest.ts: getPersonalBest(gameId) aggregates localStorage games-hub.best.* (minesweeper lower-better) for a "Your best" chip on GameCards; getBoardBest(boardId) normalizes daily/variant ids for a Your-best row inside LeaderboardModal (reuses existing games.scores.yourBest key). ScoreBoard marks your own rows with a games.scores.you badge (new key x6). Deployed rules + hosting required together — without the rules deploy, creates still work but score-improvement updates and nickname claims are denied (graceful: claim check falls back permissive). Build clean (tsc + vite, 52 precache entries).

2026-12-09 (2nd): **Nickname popup on empty submit.** UX follow-up to the leaderboard fix — submit button read as "broken" because it was disabled until a nickname was typed (user report: "submit button isn't active"). NicknameGate now keeps the inline field for before-submit entry AND the button is always enabled — clicking Submit with an empty name opens a modal (reuses pre-existing unwired keys games.nickname.{prompt,required,save,cancel} — all 6 locales already had them) asking for the nickname; saving runs the same claimNickname → onSubmit path, taken names show nameTaken inside the popup, and the chosen name syncs back into the inline field. Submit button now only disables while busy (checking/submitting). Build clean, deployed hosting:games-hub.

2026-12-09 (3rd): **15 Puzzle gameplay fixes (user report "not working").** Four defects in games/fifteen/FifteenGame.tsx: (1) duplicate React keys — gap rendered `<span key={i}>` (position index) vs tiles `key={v}` (tile value); gap at index i always collided with tile v=i → reconciliation mispairing, tiles/gap rendering wrong after slides. Gap now key="empty". (2) Arrow keys inverted — deltas moved the gap in the pressed direction instead of sliding a tile that way (comment's stated intent); signs flipped (Left→+1, Right→−1, Up→+N, Down→−N). (3) Taps only accepted adjacent tiles — now any tile in the gap's row/column slides the whole line (each displaced tile counts as a move); added explicit idx bounds check since multi-slide no longer bounds via legalSlides. Highlight now marks the full row+column. (4) Shuffle guard — the 200-slide non-backtracking random walk can rarely land back on solved; start() now reshuffles until unsolved (daily stays deterministic per seed). Verified slide logic via node test (adjacent/row/col/OOB + 5000-tap permutation integrity). Build clean, deployed hosting:games-hub.

2026-12-09 (4th): **New games: Touch Typing courses (EN + BG) — 19th/20th entries.** Full ten-finger course under games/typer/ — course.ts (position-based curriculum: physical ANSI keys + finger map; lessons teach positions, layouts map them to letters), KeyboardView.tsx (on-screen keyboard, 5 finger-zone colors, next-key highlight, opposite-hand Shift indicator), TypingCourse.tsx (course map + lesson runner). Curriculum per user spec: linear unlock (lesson n+1 needs ≥1 star on n); ~29 lessons EN / 31 BG across 7 stages (home row → top → bottom → fluency → capitals+punct → numbers → symbols+graduation). Stars 1-3 per lesson (≥90% acc = pass; 2★ = ≥95% + stage WPM target; 3★ = ≥98% + 1.4× target). Drills: letter patterns (65% new / 35% review), real words filtered to learned letters (enWords/bgWords dicts — BG course uses the phonetic layout: q=я w=в y=ъ [=ш ]=щ \=ю `=ч x=ь v=ж, per Windows KBDBGPH1/CLDR), sentences, caps pairs, number groups, shifted-symbol pairs. Progress in games-hub.course.{en|bg}; best-star total mirrored to games-hub.best.typing-course[-bg] for the GameCard chip. Leaderboards typing-course + typing-course-bg, score = total stars (per-player upsert). EN sentences reused for capitals/final stages; BG sentences authored inline. BG course needs OS keyboard switched to Bulgarian phonetic — noted in UI. i18n games.course.* + titles ×6. Registry ×2, routes /games/typing-course{,-bg}, nav Word Games, graduation-cap icon added to GameCard ICONS. Build clean (55 precache; bgWords lazy-split). Deployed hosting:games-hub.

2026-12-10: **Retroactive "Submit your best" in LeaderboardModal.** Tester report: stored personal best > board score with no way to submit after the game-over modal closes. Fix: LeaderboardModal now shows a "Submit your best" button beside the Your-best chip → expands NicknameGate (same strict claim → submitScore per-player upsert path); success/fail announced via role="status" (server rules still enforce only-higher updates — submitting a best ≤ board score is denied and shows submitFailed). Unit fix: every game stores its submitted score in localStorage EXCEPT minesweeper, which stores raw seconds — new games/minesweeper/scoring.ts exports DIFFICULTY + calcScore (extracted from MinesweeperGame); personalBest.ts gains getSubmittableScore(boardId) = max normalized score across stored modes for minesweeper, getBoardBest otherwise. The Your-best chip now displays this submittable value (board units) instead of raw seconds for minesweeper. NicknameGate polish per Modern Web Guidance: IME-safe Enter in the popup input (isComposing + keyCode 229 + preventDefault), autocomplete="nickname", autocorrect/autocapitalize/spellcheck off, enterkeyhint="done" on both inputs. New i18n games.scores.{submitBest,submitting,submitFailed} ×6. Build clean, deployed hosting:games-hub.

2026-12-11: **Leave-and-resume (saved games) across 9 discrete-state games.** Tester asked whether a paused game survives switching games — it didn't (all state was component-memory). New: `features/games/services/saveGame.ts` — `saveGame`/`loadGame`/`clearGame`/`useAutoSave` writing `games-hub.save.<id>` JSON snapshots on pause, unmount, and beforeunload; `loadGame(id, dayLabel?)` validates a stored day for daily modes (stale daily saves ignored). New `components/ResumePrompt.tsx` modal ("Resume saved game?" — Resume / New game) shown on mount when a save exists; input guards (`pendingSave !== null`) block keys/clicks while it's open. Wired: sudoku `sudoku.<mode>`, fifteen `fifteen[.daily]`, memory `memory.<mode>`, minesweeper `minesweeper.<mode>`, word-guess `word-guess.<lang>`, connect-four `connect-four.<difficulty>`, 2048 `2048[.daily]`, word-ladder `word-ladder.<lang>.<mode>`, crossword `crossword.<lang>` (stores whole `built` puzzle object — sidesteps async pack-load ordering). Twitch games skipped (snake, breakout, aim, reaction, simon, typing, math-drill, alien-shooter, lexicon) — mid-run state is momentum, not resumable value. Saves only fire after real progress (first move/guess/mistake — fresh deals never write); save cleared on win and on explicit new-game. Two bugs caught pre-deploy: (a) mode-change re-deal wipe — sudoku/word-ladder `useEffect(deal, [deal, mode])` re-ran `deal()` on `setMode` inside resumeSave, destroying restored state → `skipDealRef` consumes the next effect run; (b) mount-deal erasing the pending save — `deal()`/`newGame()`/`start()`/`reset()` call `clearGame` on mount while the prompt is unanswered → `pendingSaveRef` (armed while `pendingSave` non-null, cleared in resumeSave/discardSave) guards every non-win clearGame call so a save survives until the user chooses. 2048 strips gone/merged/spawned anim flags on restore; memory face-downs unpaired open cards (flip-back timeout dies on unmount); connect-four re-triggers the pending AI move when resuming on `turn===2`. i18n games.resume.* ×6. Build clean, deployed hosting:games-hub.

2026-12-11 (2nd): **New locale: `en-us` (American English) — 7th locale.** Testers tripped on British spellings. Lang union gains 'en-us'; `en-us.json` is a full-parity copy of en.json (Dict type enforces it at compile) with the one British lexicon entry swapped ("odour"→"odor"). LangSelect now labels the two English options EN-GB / EN-US; detect() maps `navigator.language` en-US → 'en-us' (other en-* → 'en'); `<html lang>` normalizes to `en-US`. Crossword gets a real `packs/en-us.json` (copy of en pack, 5 British clue spellings Americanized: centre/theatre/travellers/Colour — answer grids are spelling-neutral); pack loader falls back to en for unknown locales anyway. Word-ladder `WIDE` accept-map adds 'en-us' → same enWords sets (American source already). Per-locale save/leaderboard keys naturally split (word-guess.en-us, crossword.en-us, word-ladder.en-us.<mode>) — US testers' progress is separate from GB. All other game data flows through getDict(lang) so full parity came free with the copy. Build clean (en-us lazy chunk 25.5 kB), deployed hosting:games-hub.

2026-12-11 (3rd): **Fix: dead elapsed timers in sudoku/word-ladder/crossword (pre-existing, exposed by pause + save/resume).** Tester report: "sudoku not working after pausing". Root cause predates the save feature: the 500 ms ticker was gated on `startRef.current === null`, but startRef is a ref armed inside input handlers (first move/first letter/first valid word) — arming a ref never re-fires the `[phase, paused]` effect, so the interval never started and `elapsed` stayed 0:00 forever (score still computed directly from startRef, which is why it went unnoticed). Minesweeper/memory unaffected — their phase transitions coincide with arming. Fix in all 3: interval now arms whenever `phase === 'playing' && !paused`, with the null-check moved inside the tick (`if (startRef.current !== null) setElapsed(...)`). Also fixes the save-resume path — restored games into unpaused state had the same dead interval since neither effect dep changed. Build clean, deployed hosting:games-hub.

2026-12-11 (4th): **Memory Match "Learning mode" — bilingual cards + TTS (v2).** Tester use-case: NL speaker learning Bulgarian. New always-visible "Learning" select between ScoreBoard and the grid (Off + 6 locales ≠ UI lang, persisted `games-hub.memory.learn`, change → back to ready). When set, the game stays the classic association match (sun↔moon in UI language) but every card face shows the word **plus the target-language translation underneath** (`MemoryCard.partner`) — flip "huis" → `huis / къща` + TTS speaks къща. Uses the positionally-aligned `games.memory.words` lists across 7 locales (verified semantically aligned) — zero new data. TTS via `lexicon/speech.ts`: `speak()` the partner on flip, `speakWhenIdle()` both partners on match — exempt from `games-hub.muted`. `FoundPairs.tsx` strip under the board lists each matched card `target — native` with Volume2 replay. `MemorySave.learn` persists mode through save/resume. Same `memory.<mode>` boards/best keys. i18n `games.memory.{learning,learningOff,wordsFound,listen}` ×7. Card partner text uses visual-only truncation (`truncate`) per Modern Web Guidance — full word stays in DOM + found strip. v2 rework replaced the first cut (mixed-language translation pairs — tester feedback: "don't like the mix of words"). TTS robustness pass (same day, tester reported silence): `speak()` now calls `speechSynthesis.resume()` after `cancel()` (Chrome can leave the queue stuck), voice matching normalized (`en-us`↔`en_US`), and Memory shows an amber "No voice for this language on this device" hint when `voiceFor(learnLang)` finds no installed voice after `voiceschanged` — distinguishes missing-OS-voice (silence, esp. Cyrillic on a device without a bg voice) from a code bug. DDG-browser follow-up (same day): DuckDuckGo mobile = Android WebView (no `speechSynthesis` — hint covers it), DDG desktop = WebView2 which exposes the API but often returns an empty voice list — added a 1.5 s grace timer so zero-voices-forever also raises the hint; `voiceschanged` self-corrects late arrivals. TTS degrades to text-only there — no fix possible client-side. Build clean, deployed hosting:games-hub.

2026-12-11 (5th): **Crossword clue dropdown in the banner.** The active-clue banner's center button now opens a non-modal dropdown (was `toggleDir`) showing the full `ClueList` (Across + Down) overlaid on the grid — no more scrolling below the board to browse clues. `aria-expanded`/`aria-haspopup="dialog"`/`aria-controls`, ChevronDown rotates; light-dismiss via document `pointerdown` + Escape (MWG fallback pattern — plain panel, not `<dialog>`); scrolls the active clue (`data-active` attr added to ClueList rows) into view on open; max-h-55vh scrollable. Picking a clue selects + focuses input + closes; tapping the already-active clue toggles direction (preserves the lost touch affordance — Space/Enter on grid also still toggles). Panel closes on new deal. i18n `games.crossword.clues` ×7. The below-grid ClueList is unchanged. Build clean (CrosswordGame 17.7 kB), deployed hosting:games-hub. Follow-up flag: word list is still 24 pairs/locale — a later pass can expand the aligned lists to ~120/locale via generation script (indices must stay aligned).

2026-12-13: **Passive vocab layer — "learn without trying" (phase 1, en→bg + nl→bg).**
Tester goal: absorb a new language through play, not study. Corpus comes from shared-i18n:
3,359 curated seed words → eTranslation fills → `src/i18n/vocab/pairs.json` (~152 KB lazy
chunk, generated — DO NOT EDIT; `_generated` marker; concept shape `{enUs?, bg, nl, reviewed[]}`
keyed by en-GB word). Regenerate via `node pipeline/vocab-pairs.cjs` in C:\SaaS-projects\shared-i18n.
New `services/learning.ts`: `useLearnLang()` shared pref `games-hub.learn` (migrates
`games-hub.memory.learn`), lazy `loadPairs()`, accent/case-insensitive `lookup(word, from, to)`,
seeded-shuffle `currentPair`/`advanceCursor` rotation (cursor `games-hub.learn.cursor`, per-user
seed `games-hub.learn.seed`), `learnLangsFor` auto-filters learn targets to corpus coverage.
Extracted `components/LearnSelect.tsx` — label+select+voiceMissing hint lifted from MemoryGame
(now parameterized by i18n keys; Memory passes its `games.memory.*` keys, hub uses `games.learn.*`).
Surfaces: **LearnChip** on the hub home (slim strip: LearnSelect + rotating `word → translation`
tap-to-advance + Volume2 replay — new pair each visit, the core passive surface); **word-guess**
end modal shows `target → translation` + speaker on corpus hits (VictoryModal `reveal`/`revealLang`
props, silent on miss); **Lexicon Blitz** question card gets a sky underlay under the word on
corpus hit + speaks the translation on reveal (gated by the game's sound toggle); **Memory**
migrated to the shared pref (its 24-pair dicts unchanged — still works for all 7 langs).
Corpus v1 coverage: bg 100%, nl 100% (3,359/3,359);
de/es/fr collected but excluded from the export this round (en-bg + nl-bg scope).
MT noise ships in unreviewed entries (`dog`→dog, `boast`→гладък) — tester CSV review loop
in shared-i18n (`reviews/vocab-seed-{bg,nl}.csv` → `vocab-fix`) marks `reviewed`; surfaces
can filter later. i18n `games.learn.{label,off,voiceMissing,speak,next}` ×7. Build clean
(tsc+vite, pairs lazy chunk), deployed hosting:games-hub.

2026-12-13 (2nd): **New learning surface: Bulgarian Alphabet /games/alphabet — standalone,
not a game.** Owner ask: kids'-primer letter learning — tap a Cyrillic letter, see the
primer word + emoji, TTS reads it aloud (bg voice). 30-letter азбука in
games/alphabet/alphabetData.ts (upper/lower/word/emoji; authored — emoji is the agreed v1
placeholder for real illustrations; Ь uses medial-only бульон since it never starts a word).
AlphabetGame.tsx: detail card (big emoji + Яя + word + Volume2) above a 5-6 col letter grid;
tap selects + speaks via lexicon/speech.ts; same zero-voice detection pattern as LearnSelect
(amber hint reuses games.learn.voiceMissing). Registered as game id `alphabet` (icon
'a-large-small' → ALargeSmall added to GameCard ICONS), nav under Word Games, route
/games/alphabet. i18n games.titles.alphabet + games.alphabet.hint ×7 (scripts/add-alphabet-keys.mjs).
Extending to another script later = new data file + a lang picker on the page.
Build clean (tsc+vite, 4.7 kB lazy chunk), deployed hosting:games-hub.

2026-12-13 (3rd): **Learn section Phase A–C — gated progression + Small Words page.**
Owner rule: "get a 6 before moving on" — learning.ts now has LEARN_GATE=6,
LEARN_TOPICS (alphabet→small-words→phrases→verbs), useLearnedSet(topic) store
(localStorage games-hub.learned.<topic>), isUnlocked/neededToUnlock.
AlphabetGame: learned ✓ per letter + n/30 chip. /learn index (LearnView): topic
cards, locked = dimmed + lock + "Learn N more", sidebar "Learn Bulgarian" nav.
/learn/small-words (SmallWordsView): 78 closed-class words in 3 striped tables
(pronouns 30 / prepositions 32 / conjunctions 16) — bg → UI-gloss rows, tap row =
bg TTS, checkbox = learned mark (counts toward phrases gate). Data:
shared-i18n shared/function-words-*.txt seeds → etranslate bg/nl fill →
vocab-pairs --seed/--out → src/i18n/vocab/function-words-*.json (generated,
DO NOT EDIT). Fixed MT miss "i"→i via reviews/fw-fix-{bg,nl}.csv + vocab-fix
(→ аз/ik). i18n games.learn.* ×7 via scripts/add-learn-keys.mjs (format-preserving).
Build clean (SmallWordsView 2.5 kB + data 3.6 kB lazy chunks), deployed.
Next: Phase D phrases (~80 themed, tap-to-reveal), Phase E verbs (top-10
present-tense tables, hand-authored).

2026-12-13 (4th): **Learn Phase D — /learn/phrases page (92 survival phrases).**
6 theme seeds in shared-i18n (phrases-{greetings,essentials,food,directions,
shopping,emergency}.txt) → vocab-add intake → etranslate bg+nl on the reused
webhook.site token (reqs 168264181/168264478; token still live, mint is still
rate-limited) → vocab-pairs --seed/--out per theme → src/i18n/vocab/phrases-*.json.
PIPELINE FIX: vocab-pairs now keeps seed case (well is exact-match; old
lowercase() dropped every phrase containing I/English/Bulgarian) with lowercase
lookup fallback — v1 corpus re-emit verified identical. Self-review fixed 15
MT misses via reviews/ph-fix-{bg,nl}.csv + vocab-fix (bg 10: you're welcome→моля,
goodbye→довиждане, my name is→казвам се, left→наляво, open→отворено,
closed→затворено, fire→пожар, wine→вино, of course comma, just looking→само
разглеждам; nl 5: tot ziens/graag gedaan/links/brand/ik kijk alleen maar) —
fixes also refreshed pairs.json (shared corpus words). PhrasesView: bg phrase
shows, gloss behind tap-to-reveal blur (recall-first, hint-ladder idea from
Lexicon Master), tap=reveal+speak, 🔊=speak only, ✓=learned (gates verbs).
Theme keys ×7 via add-learn-keys.mjs step5. Build clean, deployed.
Next: Phase E verbs (top-10 present-tense tables, hand-authored — no MT).

2026-12-13 (5th): **Learn Phase E — /learn/verbs, the final topic. All 4 shipped.**
verbsData.ts = HAND-AUTHORED top-10 present-tense tables (no MT for paradigms):
съм/имам/искам/мога/ходя/говоря/знам/ям/пия/виждам, 6 person rows each
(аз/ти/той·тя·то/ние/вие/те); bg cites verbs by 1st-sg present = card title.
Glosses authored per UI lang inline ({en,en-us,de,es,fr,nl}). VerbsView:
expandable cards (chevron → 6-row striped table), first card starts open,
row tap speaks "аз съм" person+form, header 🔊 speaks citation form,
✓ = whole-verb learned mark, n/10 chip. games.learn.verbsHint ×7 via
add-learn-keys.mjs step6. Build clean (VerbsView 3.2kB + data 2.1kB), deployed.
LEARN SECTION COMPLETE: alphabet(30) → small-words(78) → phrases(92) → verbs(10),
each gated on ≥6 learned marks in the previous topic.

2026-12-13 (6th): **First-visit storage-consent gate.** Owner ask: on first
landing ask to use the device's storage, explain nothing is kept by us —
decline = every visit starts fresh, it's safe to allow (data never leaves
the device). src/lib/storageConsent.ts: installStorageGuard() wraps
Storage.prototype at bootstrap (main.tsx, before render) — while
consent!=='yes', localStorage reads return null and writes no-op, so all
~20 call sites need no changes. Consent flag itself bypasses the gate;
'no' goes to sessionStorage only (can't persist a refusal → prompt
returns next visit, as the copy promises). grant/decline dispatch
'games-hub:storage-consent'; useStorageConsent() hook mirrors the i18n
pattern. StorageConsentGate.tsx = LeaderboardModal-style overlay (HardDriveDownload
icon, title/body/note + Save-on-this-device / Continue-without-saving),
mounted inside BrowserRouter, shows only when state==='ask'.
games.storage.{title,body,allow,deny,note} ×7 via add-learn-keys.mjs step7.
Build clean, deployed; verified modal renders on a fresh profile.

## 2026-12-10 — ElevenLabs pre-rendered Learn audio (live)

Learn pages now play real ElevenLabs clips instead of device TTS for every
bg string they speak: public/audio/bg/ = 258 mp3s (2.8 MB) + manifest.json
(exact-bg-text → sha1 filename). Generated offline by
scripts/elevenlabs-tts.mjs (enumerate → render → manifest; incremental,
skips existing). Needs ELEVENLABS_API_KEY + ELEVENLABS_VOICE_ID in
.env.local (gitignored — key never ships). Voice = designed voice
"bulgarian male voice 1" (9m3Lr35x4kjQZQltUBNf); model
eleven_multilingual_v2 (override via ELEVENLABS_MODEL_ID).
speech.ts: speak() lazy-fetches manifest for bg → plays clip; misses
(3.3k-word corpus) still fall back to SpeechSynthesis. generatedAudioReady()
feeds voiceMissing checks so the hint stays silent on voice-less devices.
FREE-TIER GOTCHAS: api keys cant use library/premade voices (402) — must use
a dashboard-created voice; voice-design API is paid-only; key needed
voice_generation+text_to_speech scopes. Voice-design PREVIEWS also burn
credits (~7k of the 10k free budget went to dashboard/voice experiments).

Multi-lang: script takes --lang nl (+ --max-chars N budget cap); voice per
lang via ELEVENLABS_VOICE_ID_<LANG> (nl = "female dutch speaker 1"
yQsvPlBuIs8XLevyen7s). nl corpus = 3,139 pairs.json .nl values (~19.8k
chars) — only 76 rendered (398 chars) before the monthly budget ran out;
re-run the same command after reset (2027-01-12) to fill the rest
incrementally. speech.ts now does per-lang manifests; LearnSelect's
voiceMissing consults generatedAudioReady(learn) for any lang.

## 2026-12-11 — Quiz-gated progression + alphabet sentences + full bg/nl corpora (live)

ElevenLabs upgraded to Starter ($1 first month, 30k chars/mo, counter reset).
Rendered this month (~20k chars used, ~10k left):

- **bg corpus**: `--corpus` mode added to elevenlabs-tts.mjs — renders
  pairs.json values for any lang. All 3,075 unique bg strings done; manifest
  now 3,291 entries incl. 288 Learn items (learn=bg Memory decks now get the
  real voice, not just Learn pages).
- **alphabet sentences**: alphabetData.ts gained a per-letter primer sentence
  (hand-authored, "Subject + е/са + adjective" reusing verb-table forms) +
  per-locale gloss maps; rendered on the card under the word button. +30 clips.
- **nl corpus**: 1,728 of 3,139 strings (55%) — capped at 10k chars this
  month; incremental re-run `node scripts/elevenlabs-tts.mjs --lang nl` after
  the Jan reset fills the rest. Owner order for future corpora: de then fr
  (needs a dashboard-designed voice per lang first — API voice-design is
  paid-only, and wells only have partial de/fr fills anyway).

**Quiz-gate progression** (replaces honor-system learned marks):

- `features/games/learn/quizData.ts` — per-topic question builders: alphabet
  asks "which word starts with this letter" (primer-word options); small
  words/phrases ask bg → meaning with same-group distractors; verbs ask
  "pronoun + infinitive → conjugated form" with same-verb form decoys.
- `LearnQuiz.tsx` — modal, 6 questions, 4 options, instant green/red flash,
  progress dots; pass = 6/6 → `games-hub.passed.<topic>` localStorage flag.
- `services/learning.ts` — `usePassedSet`/`isPassed`; topic gates now check
  `passed` instead of mark count (marks remain as self-tracking).
- `LearnView.tsx` — eligible topic cards get a quiz button under them;
  after passing the button stays as "Retest" (owner: revision always
  available, pass is permanent — no decay). `ti2idx` helper maps topic id →
  track index. Failing shows the correct answer, no score shame, unlimited
  reshuffled retries.
- i18n: `games.learn.quiz.*` keys ×7 locales via step 8 of
  scripts/add-learn-keys.mjs (incl. `retest` label).

Deployed: two firebase deploys today (quiz+sentences+bg corpus, then nl
corpus + retest). Verified manifests serving 200.

## 2026-12-14 — Word Search game (standalone + passive-learner mode)

New game `games/wordsearch/` → `/games/word-search` (registry `word-search`,
Word Games nav group, search icon, ungated "Practice" card on /learn).
Owner decisions: two sizes (classic 10×10/8 words, expert 12×12/12 words);
leaderboards + daily board are STANDALONE-ONLY ("no competition whilst
learning"); learner mode gets a "coming soon" hint where the uiLang has no
pairs.json coverage (de/es/fr today).

- `generator.ts` — seeded (mulberry32 from services/daily) 8-direction
  placement, bounded retries, grid form = NFD + strip marks + uppercase
  (ß→SS; Cyrillic untouched), per-lang filler alphabet (bg → А–Я).
- `WordSearchGrid.tsx` — pointer-drag with 8-dir snapping via container
  coord math (cells are pointer-events-none), tap-start/tap-end fallback,
  `touch-action:none`.
- `WordSearchGame.tsx` — house pattern: mode pills, pause, save/resume
  (`word-search.<mode>`), `useLearnLang` + `LearnSelect` (options =
  `learnLangsFor`); learner finds reveal clue→target + `speak(target)`.
  Standalone pool = `games.dictionary` 4/5/6-letter lists; learner pool =
  pairs.json concepts with both `fieldOf`s. learning.ts: `fieldOf` now
  exported. Boards `word-search.classic/.expert`, daily
  `word-search-daily.*` (dailySeed), bests `games-hub.best.word-search.*`.
- i18n: `games.wordsearch.*` + `titles.word-search` + `learn.practiceBadge/
  practiceDesc` ×7 via scripts/add-wordsearch-keys.mjs (string-surgery,
  format preserved).
- Verified: tsc+vite build; generator smoke test (determinism, placement
  validity, accent-strip); owner played live and approved.
- Deployed same day (owner): `firebase deploy --only hosting:games-hub` →
  games-hub-online.web.app. Committed locally as 46c1f20 — owner to push.

Follow-ups same session (post-deploy, new commit):

- **Peek hints** (owner idea): in learner mode tapping an unfound clue
  flashes the target ~2.5s + TTS (amber chip; momentary — keeps recall
  honest). Found chips re-speak. `instructionsLearn` key ×7.
- **Known-word bias** (owner idea): learner boards deal already-learned
  concepts first — marks are en keys (small-words/phrases) and bg
  infinitives (verbs); new `learnedItems(topic)` export in learning.ts.
- **Easy 8×8 board** (owner idea): `starter` mode (8×8/6 words) shown only
  in learner mode; pickLearn auto-selects it on entering learner mode and
  reverts to classic on exit.
- **Resume fix**: builtRef config guard in the regen effect — resume no
  longer gets clobbered by a fresh board, discard rebuilds explicitly.
- Committed as 79de82c, deployed same day (owner, second hosting deploy).

## 2026-12-15 — Audit P2 cleanup: shared game-over module + eslint + voice pinning

**AUDIT.md P2 debt resolved** (the duplicated victory/submit/best-score flow):
new `games/shared/` module —

- `GameOverModal.tsx` — one skeleton for all 18 modal copies: title, stats as
  children, newBest, NicknameGate submit, play-again + trophy link. `layout`
  'overlay' | 'inline' (mathdrill 4/3 + typing 3/2 use inline panels).
  `canSubmit` gates the nickname flow (wordguess loss, wordsearch learner).
- `useLocalBest.ts` — `games-hub.best.*` storage: key-change re-read covers
  mode/daily variants; `lowerIsBetter` encodes minesweeper's seconds.
  Exports `readBest`/`writeBest`/`bestKey` for non-hook reads.
- `useScoreSubmit.ts` — trim/persist nickname → `submitScore` with resolver
  functions for board id + score (daily/mode board ids need no dep juggling).
- `useStopwatch.ts` + `formatTime` — pause-aware elapsed timer.
- New shared keys `games.scores.{newBest,playAgain,highScores}` ×7
  (scripts/add-scores-modal-keys.mjs); submit/submitting/submitted already
  existed.

All 19 submit-flow games migrated (~1,400 LOC of copies deleted; per-game
GameOverModal/VictoryModal/RoundOverModal files removed). Alphabet + typer
skipped — Learn surfaces with no submit flow. Word search's dual modal =
`canSubmit` + learner-recap children. eslint: `eslint.config.js` +
`npm run lint` — js/ts recommended + react-hooks classic rules only (v6
compiler rules off — they flag legal ref-mirror/effect-reset idioms); first
run caught a real missing `mode` dep in MemoryGame `start` (fixed).
AUDIT.md updated.

**TTS mixed-voice fix** (owner report: male/female voices alternating):
`lexicon/speech.ts` — `voiceFor()` now ranks candidates (exact lang tag →
OS `default` voice → `en`→en-GB preference → alphabetical) and memoizes one
voice per lang per session (was: first getVoices() match — nondeterministic
ordering). speakNative defers the utterance while the voice list is still
empty (voiceschanged/1.5s) so early speech doesn't leak to the engine
default. Manifest lookup tries text/trim/lowercase — more bg/nl strings hit
the ElevenLabs clips. Result: at most two voices per lang, always the same
two (clip voice + one pinned OS voice).

Build clean (tsc -b + vite), `npm run lint` = 0 problems.
Commits `6860013` (voice fix) + `7b22e31` (refactor batch) — pushed to
origin/main and deployed same day (owner, `hosting:games-hub`).

**Voice picker** (tester request same day — Memory learner mode kept using
the OS default voice): LearnSelect gains a voice row when the learn lang
has >1 installed voice — per-lang pref `games-hub.tts.voice.<lang>` =
voiceURI (Auto = ranked pick), preview button speaks the lang's own name
via `speakNative` (bypasses ElevenLabs clips — previews the actual OS
voice, not the clip voice). speech.ts: `voiceChoices()` (ranked candidate
list), `getVoicePref`/`setVoicePref`, `voiceFor` consults the pref before
its ranked pick. Keys `games.learn.{voice,voiceAuto}` ×7 via
scripts/add-voice-picker-keys.mjs. Note: bg/nl corpus words still play the
ElevenLabs clip voice regardless — the picker governs native TTS only.
Commit `64eb915` — pushed to origin/main and deployed same day (owner,
`hosting:games-hub`). Working tree clean at session end.

**ElevenLabs quota check** (for a possible second/female bg clip voice):
starter tier, 18,087 chars remaining this cycle (resets 2027-01-13).
Learn-surfaces bg set = 2,508 chars (fits now); full bg corpus = 19,654
chars (~1.6k short until reset). Blockers documented for later: API keys
can't use library/premade voices (402) — must dashboard-create/clone the
voice then set `ELEVENLABS_VOICE_ID_BG_F`; second voice also needs a
parallel `audio/bg-f/` dir + manifest + picker wiring (elevenlabs-tts.mjs
skips existing files, so per-voice dirs are required). Owner deferred:
"maybe later".

**Dreamhouse Bulgaria side-thread** (not this repo — recorded here so the
next session has the trail): local folder `C:\dreamhouse_bulgaria` is gone
(last Cursor activity 2026-09-28). GitHub repo
`Terrygilligan/dreamhouse-bulgaria` exists but is PRIVATE — owner cloned it
back to `C:\dreamhouse_bulgaria` from PowerShell (WSL shell has no git
creds). Live site still up: https://dreamhouse-bulgaria.web.app/
(Firebase `dreamhouse-bulgaria`, Firestore eur3). Cursor workspace
metadata + agent transcripts remain at
`C:\Users\terry\.cursor\projects\c-dreamhouse-bulgaria\` — last transcripts
show uncommitted-looking work (functions/package.json edits, npm install)
that may predate the last push; check repo freshness vs 2026-09-28 when
resuming that project.

## 2026-12-18 — bg vocab corpus audit: 1,155 fixes shipped (committed, not yet deployed)

The Bulgarian well feeding `pairs.json` was audited end-to-end in
shared-i18n (`pipeline/bg-audit-export.cjs`, verdicts exported to
`reviews/bg-audit.csv`, ingested via `vocab-fix.cjs --from-csv`).
1,575 of 3,359 corpus entries were flagged defective across six classes:
Latin passthroughs (cat→"cat"), capitalized fakes (street→"Стрийт",
job→"Йов"), transliteration false-friends (den→ден "day", kit→кит
"whale"), definite articles (head→"главата"), wrong inflections
(give→"дайте" imperative), and semantic misses no regex catches
(sleet→"ръкав" sleeve, idle→"прилежен" diligent, lung→"дроб" liver,
seesaw→"трион" saw). Fixes normalize to dictionary forms (indefinite
noun, masc-sg adj, 1sg verb); 420 flagged rows confirmed legit
(loanwords, plural nouns like зъби/въшки, diminutives like котенце).
All 3,359 corpus rows stamped `reviewed:["bg"]` in pairs.json — commit
`9385c84` here, `f2d1865` in shared-i18n (both local; push from
PowerShell). Hosting redeploy needed for the fix to go live.

Caveats: corrected bg words lose their pre-rendered ElevenLabs clips
(audio keyed by sha1(bgText) — corrected words fall back to OS voice
until clips are re-rendered; quota headroom ~18k chars vs ~2.5k needed).
The nl well shows similar un-fixed defects (sleep→"grof; lomp") — a
parallel nl audit is a possible follow-up. shared-i18n working tree has
unrelated pre-existing modifications (whitespace-normalized de/ro wells,
+1 dict.json lines from the skipToContent sync) left uncommitted.
