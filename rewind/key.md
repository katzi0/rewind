# Rewind debug exercise (set 2): interviewer key

Dec 18, 2026 (restyled Dec 20). Interviewer only: don't share with candidates.

Set 2 is a second debugging exercise next to set 1 (Marketly). Rewind — Video & Vinyl is the staff back office of a late-80s / early-90s rental and record shop, built twice: Angular 21.2 and React 19, with AG Grid Community 37.0.0 and AG Charts Community 15.0.0. Five tickets are in the README; three extras (6–8) are switched on from the Interviewer tools panel during the call. Every ticket has the same symptom, the same on-screen text and the same fix idea in both frameworks; only the code idiom differs. NG = Angular.

See also: [evaluation cheat sheet](cheat-sheet.md) · [answer key](answer-key.md) · [interviewer questions](questions.md) · [walkthrough](walkthrough.html)

## Links

| What | Angular | React |
| --- | --- | --- |
| Candidate (send this fork link) | https://stackblitz.com/fork/github/katzi0/rewind/tree/angular | https://stackblitz.com/fork/github/katzi0/rewind/tree/react |
| Solution (interviewer only) | https://stackblitz.com/github/katzi0/rewind/tree/angular-solution | https://stackblitz.com/github/katzi0/rewind/tree/react-solution |
| GitHub | https://github.com/katzi0/rewind (branches `angular`, `angular-solution`) | https://github.com/katzi0/rewind (branches `react`, `react-solution`) |

- All four branches live in the public repo `katzi0/rewind` (no private solutions repo exists), as in set 1. Candidates get only the fork link; a determined candidate could find the solution branches, so don't name the repo or the branches out loud.
- Each solution branch has `SOLUTION.md` (cause / clue / fix / wrong fixes per ticket) and marks every fix with `// FIX (ticket N)` (`{/* FIX (ticket N) */}` in JSX). `git grep "FIX (ticket"` finds nothing on the candidate branches.
- A fork is a snapshot. After a push, StackBlitz may serve a cached copy for a few minutes; `/tree/<commit>` skips the cache.

## Setup

- **Run:** `npm start` runs the app and the API together (`concurrently`). The app is on 4200 (Angular) or 5173 (React); the API is on 3000 and the dev server forwards `/api/*` to it. `npm run api` passes the app's port (`node server/index.mjs 4200` / `5173`) and the API waits for that port to open, so StackBlitz previews the app, not the API.
- **API:** `server/index.mjs` (Express 5, basic Node only), shared byte for byte by both frameworks; `server/API.md` documents it with no hints. The README tells the candidate the API is correct.
- **Fixed delays, no randomness:** `/api/config` 500 ms · `/api/stock` 200 ms (each call simulates a returned tape) · `POST /api/rentals` 300 ms · `/api/live/rentals` 150 ms · `/api/stats/tonight` 300 ms (each call adds rentals, so Refresh always brings new numbers) · `/api/stats/top` 250 ms · `/api/customers` 200 ms · `POST /api/customers` 300 ms · `PATCH /api/customers/:id` 250 ms · `/api/customers/:id/rentals` 250 ms.
- **Pages:** Stock (`/stock`, AG Grid of 24 tapes and records, tick boxes, quick filter, "Rent out (n)", polls `/api/stock` every 5 s and tears it down correctly) · Live board (`/live`, "Rentals tonight" and "Tapes out now", AG Charts bar chart by hour with Refresh, "At the counter" feed polled every 3 s, top-sellers chart for extra 7) · Customers (`/customers`, search box that writes `?q=` to the URL, customer list in the shared `DataGrid`, row click opens the Customer card with phone, late fee for extra 8, Save and rental history in the same `DataGrid`; "New customer card" button). The Rent out dialog renders outside `<main>`; the New customer card modal renders inside `<main class="page">`.
- **Interviewer tools panel** (bottom right; the README says to ignore it): live-board calls in the last 10 s (proves ticket 1), tapes out on the server, late fees on the server (proves ticket 8), switches "Extra ticket 6/7/8", Refresh, Reset demo data (resets server data, clears the saved column order in `localStorage['rewind.stockColumns']` and reloads; keeps the extra switches).
- **Extras 6–8:** off by default. The switches live on the server and reach the app in `/api/config` as `features` (`stockColumnOrder`, `topSellers`, `lateFees`). A switch only shows the feature (movable saved columns, the top-sellers chart, the late fee field), never the bug. To use one: tick "Extra ticket N" in the candidate's app (the API runs inside their fork, so the interviewer's own tab can't switch it: ask the candidate to click it while sharing), ask them to reload, and read the symptom aloud ("Support just sent another ticket: …").
- **Seed data used by the tickets:** Dana Levi is `c-01` with four past rentals; Tom Becker `c-02` has a 4.5 late fee; Queen *A Night at the Opera* (`s-16`, 1975) sold 41 this month, Nirvana *Nevermind* (`s-17`, 1991) sold 24.

## Before the call

1. Open the fork link of the candidate's framework once yourself; check the app loads (first load installs both libraries).
2. Open the solution link in your own tab.
3. Interviewer tools → Reset demo data; check all three extras are off.
4. Ask the candidate to open the preview in its own tab and share their whole browser window. Don't mention DevTools: see whether they open it.

**Opening line (no tool names):** "Support sent us five tickets. For each one, reproduce it, find the cause and explain it before you change code. Think out loud. How you look matters more than how many you fix. Start with tickets 1 and 2."

## Format and timing (40 min)

| Minute | What |
| --- | --- |
| 0–3 | Setup: they read the README, open the preview in its own tab |
| 3–13 | Ticket 1 |
| 13–23 | Ticket 2 |
| 23–32 | One of 3, 4 or 5 (5 for a strong candidate, 3 for an average one). Extras 6–8 can replace this slot for a strong candidate, or make a second round |
| 32–40 | Fix one, test it, wrap-up questions |

Short round (15 min): tickets 1 and 2 only. Stuck for 5 minutes: give that ticket's nudge, two at most.

## Tickets

Angular file:line refers to the `angular` branch (commit `f0da10f`, Dec 20 restyle; the TypeScript files are unchanged since `ee92e59`). React file:line refers to `react` (commit `9138e2f`; TSX unchanged since `ec3c469`): 1 `src/live/LiveBoardPage.tsx:16-20` · 2 `src/stock/StockPage.tsx:82-93` · 3 `src/live/LiveBoardPage.tsx:25-27` · 4 `src/shared/DataGrid.tsx:21-27` · 5 `src/App.tsx:33` · 6 `src/stock/StockPage.tsx:42-49` · 7 `src/live/LiveBoardPage.tsx:42-45` · 8 `src/shared/compact.ts:2`. Fixes are on `react-solution` (`576f62b`), marked `// FIX (ticket N)`.

### 1. "The shop computer gets slower all evening" (Live board keeps polling)

- **Symptom:** it keeps talking to the server after we close the Live board, and more each time someone opens it again.
- **Cause, NG:** `LiveBoardPage` constructor, `src/app/live/live-board.page.ts:65–70`: `interval(3000).pipe(startWith(0), switchMap(() => get('/api/live/rentals'))).subscribe(…)` with no `takeUntilDestroyed()`. Every visit adds another poller that never stops.
- **Cause, React:** `setInterval` in a `useEffect` of the Live board page with no cleanup. StrictMode mounts, cleans up and mounts again in dev, so there are two pollers from the first visit.
- **Clue:** requests to `live/rentals` keep coming on Stock and Customers, faster after each visit; Interviewer tools "Live board calls, last 10 s" grows (verified: 9 calls in 9 s on the Stock page). The Stock page's own poll stops correctly, a working case to compare with.
- **Debugger clue:** the Initiator of a `live/rentals` request (or an XHR/fetch breakpoint on `live/rentals`) leads to the Live board's poll while another page is on screen; a breakpoint in the subscribe/interval callback keeps hitting after leaving.
- **Fix:** tear down on leave. NG: `takeUntilDestroyed()` in the pipe (or keep the subscription and unsubscribe in `ngOnDestroy`). React: `return () => clearInterval(id)`.
- **Wrong or partial:** a module-level "already polling" flag (one poller forever, still never stops); a longer interval; React: removing StrictMode (hides the double, keeps the leak).
- **Nudge:** "Leave the page and watch the requests for 20 seconds." **Probe:** "What else must stop when a page is left?"

### 2. "My ticks disappear" (Stock)

- **Symptom:** ticks on the Stock page vanish a few seconds later, before Rent out.
- **Cause, NG:** `src/app/stock/stock.page.ts:65–71` polls `/api/stock` every 5 s and calls `this.rows.set(res.items)`; the grid (`[rowData]`, line 36) has no `getRowId`, so it treats every row as new and drops the selection.
- **Cause, React:** same with `<AgGridReact rowData={rows}>` and `setRows(res.items)`.
- **Clue:** ticks vanish exactly when `GET /api/stock` returns ("Rent out (1)" goes back to "(0)").
- **Debugger clue:** a breakpoint on the rows update: previous and new row objects differ for the same `id`; a DOM-change breakpoint on the grid body shows row nodes replaced.
- **Fix:** `getRowId: p => p.data.id` (NG `[getRowId]`, React `getRowId` prop). Same idea as `track item.id` / React `key`.
- **Wrong or partial:** saving and re-applying the ticks after each update; stopping or slowing the poll.
- **Nudge:** "What happens on screen when the stock request returns?" **Probe:** "How does a grid know a row is the same row?"

### 3. "Refresh doesn't refresh the chart" (Live board)

- **Symptom:** Refresh updates the "Rentals tonight" number, not the chart; another page and back fixes it.
- **Cause, NG:** `src/app/live/live-board.page.ts:96`: `this.chartOptions.data = stats.hours` on a plain field passed as `[options]` (line 32). `<ag-charts>` updates only in `ngOnChanges`, which needs a new reference.
- **Cause, React:** `options.data = stats.hours; setOptions(options); setTotal(…)`. React skips a state update with the same object, and `ag-charts-react` 15 updates in `useEffect(…, [options])`, so the same object never redraws (checked in its source).
- **Clue:** the `stats/tonight` response has new numbers and the total changes; the chart doesn't (verified: total 59 → 64 with identical chart data).
- **Debugger clue:** a breakpoint at the assignment shows new `stats.hours` but the same `chartOptions` object; a breakpoint in the wrapper's `ngOnChanges` / effect is never hit on Refresh.
- **Fix:** a new options object each load: NG `signal` + `update(o => ({ ...o, data }))`; React `setOptions(o => ({ ...o, data: stats.hours }))`.
- **Wrong or partial:** destroying and re-creating the chart; a `key` bump; a dummy "force update" state.
- **Nudge:** "Did the server send new numbers? Where do they stop?" **Probe:** "How does the chart wrapper know something changed?"

### 4. "The rental history is empty" (Customers)

- **Symptom:** after searching for a customer and opening their card, history says "No rentals yet"; without searching it's all there.
- **Cause, NG:** the shared `DataGrid`, `src/app/shared/data-grid.ts:50`, merges `ActivatedRoute.queryParams` into every request. The search box writes `?q=` (`customers.page.ts:70`), so the card's history asks `/api/customers/c-01/rentals?q=dana`, and `q` there filters by title.
- **Cause, React:** the shared `DataGrid` reads `useSearchParams()` (react-router 7) and adds them to its request.
- **Clue:** the history request carries `?q=dana`; `API.md` says `q` on that endpoint matches the title.
- **Debugger clue:** a breakpoint where the grid builds its request: `url` is the history URL, `params` is `{ q: 'dana' }`, and it comes from the route.
- **Fix:** the grid takes `params` as an input / prop and stops reading the URL; only the customer list passes `{ q }`.
- **Wrong or partial:** clearing the search when the card opens; deleting `q` from the URL; special-casing the history URL inside the grid.
- **Nudge:** "Look at the rental history request URL." **Probe:** "Who should own a filter: the URL, the page or the grid?"

### 5. "New customer card does nothing" (Rent out)

- **Symptom:** in the Rent out window the "New customer card" button does nothing; on the Customers page it works.
- **Cause (same in both):** `<app-new-customer-modal>` / `<NewCustomerModal>` is rendered inside `<main class="page">` (`src/app/app.ts:25–27`). The `page-in` animation (`src/styles.css:127–145`) ends on `transform: translateY(0)` with fill-mode `both`, so `<main>` keeps a transform and is a stacking context. The modal's `z-index: 2000` only counts inside `<main>`, which paints below the Rent out dialog (`z-index: 1000`, outside `<main>`). Same JSX placement and CSS file in React.
- **Clue:** the modal is in the DOM (Elements) but covered by `.rent-out`; Computed styles of `<main>` show the transform. On the Customers page nothing sits above it, so it works.
- **Debugger clue:** Elements: select the modal, walk up to `<main>`, check Computed `transform`; Layers or `document.elementFromPoint` shows what is on top.
- **Fix:** render the modal outside `<main>` (NG: move it in the shell template, or CDK Overlay; React: `createPortal(…, document.body)`), or drop the transform from the animation's end state.
- **Wrong or partial:** `z-index: 99999` (still loses); removing the Rent out dialog's z-index.
- **Nudge:** "Is the form in the DOM? Where is it on screen?" **Probe:** "Why doesn't a higher z-index win?"

### 6 (extra). "The Overdue column jumps back" (Stock)

- **Read aloud:** "I dragged the Overdue column to the front of the Stock table. After a reload it's there for a moment, then jumps back to the end."
- **Cause, NG:** `onGridReady` (`stock.page.ts:79–81`) applies the saved order from `localStorage['rewind.stockColumns']`; 500 ms later `/api/config` arrives, an `effect` replaces `columnDefs` (line 75), and with the default `maintainColumnOrder: false` the grid re-orders to the new definitions.
- **Cause, React:** same: `onGridReady` applies the saved state, then `setColumnDefs(stockColumns(config))` when the config arrives.
- **Clue:** Application → Local Storage has the right order; the jump happens when `/api/config` returns.
- **Debugger clue:** a breakpoint in `onGridReady` and one on the column setter: the setter runs after the saved order was applied.
- **Fix:** `maintainColumnOrder` (NG `[maintainColumnOrder]="true"`, React prop), or apply the saved order after the config's columns are set.
- **Wrong or partial:** a `setTimeout` before applying; not loading the config.
- **Nudge:** "Is the order saved? Then what changes it?" **Probe:** "Two writers, one setting: how do you make that safe?"

### 7 (extra). "Top sellers says Nirvana, not Queen" (Live board)

- **Read aloud:** "The Top sellers chart on the Live board says Nirvana sold the most records this month, but it was Queen."
- **Cause (both):** `/api/stats/top` returns `albums` (newest release first) and `sales` (`{ stockId, sold }`, best seller first). The code pairs them by index (`live-board.page.ts:82–85`, `res.sales[i].sold`; React `.map((album, i) => … sales[i].sold)`), so Nevermind gets 41 and Queen gets 18.
- **Clue:** in the response `sales[0]` is `s-16` (Queen, 41) but `albums[0]` is Nevermind; `API.md` states both orders.
- **Debugger clue:** a breakpoint in the map at `i = 0`: `album.id` is `s-17`, `sales[0].stockId` is `s-16`.
- **Fix:** join by `stockId` with a `Map`, then sort by sold.
- **Wrong or partial:** sorting one array "to match" the other.
- **Nudge:** "Compare the chart with the response."

### 8 (extra). "The cleared late fee comes back" (Customer card)

- **Read aloud:** "I cleared Tom Becker's late fee on his card. It said Saved, but after a reload the fee is back."
- **Cause (both):** `compact()` (`src/app/shared/compact.ts:2`) drops falsy values, so `lateFee: null` (cleared field) or `0` vanishes; nothing is left, and `save()` (`customer-card.ts:74–82`) shows "Saved" without a PATCH.
- **Clue:** no request at all after Save; Interviewer tools "Late fees (server)" still shows 4.5.
- **Debugger clue:** a breakpoint in `save()`: `lateFee` is `null`, `changes` is `{}`, the early return shows the toast.
- **Fix:** drop only `undefined` in `compact()`.
- **Wrong or partial:** sending every field every time (works, but loses "only send what changed"); special-casing the fee field.
- **Nudge:** "Did anything go to the server?"

## React-only notes

- StrictMode is on. Each page's GETs on load show twice in dev: expected noise, not one of the eight bugs. If the candidate chases it, say so.
- Ticket 1 shows two pollers from the first visit in React dev (mount, cleanup, mount; with no cleanup both survive), so the call count is about double Angular's. A candidate who explains this unprompted shows a senior signal. Removing StrictMode is a red flag.
- Ticket 3: `setState` with the same object is skipped (`Object.is`), and the wrapper's effect depends on `[options]`.
- Ticket 5: the idiomatic fix is `createPortal`.

## Scoring (0–3, same rules as set 1)

| Score | What it looks like |
| --- | --- |
| 0 | Can't reproduce or locate a bug without heavy help; guesses and edits at random |
| 1 | Finds one bug with help; mostly `console.log`; can't say API or app; or any cap below |
| 2 (mid-level bar) | Reproduces first; uses status, payload, headers and timing to say API or app; reads values at a breakpoint; names the cause before editing; explains and fixes tickets 1 and 2 |
| 3 | All of a 2 plus at least two senior signals |

**Per ticket:**

| # | Must hear (2) | For a 3 | Nudge |
| --- | --- | --- | --- |
| 1 | "Requests keep coming after I left the page"; finds the subscription or interval; tears it down | Explains why HTTP completes but `interval` doesn't; React: why StrictMode shows it from the first visit; checks the other poller (Stock is fine) | "Leave the page and watch the requests for 20 seconds." |
| 2 | Ticks vanish exactly when the stock request returns; new objects = new rows | `getRowId` as the same idea as `track` / `key`; checks it also keeps scroll and focus | "What happens on screen when the stock request returns?" |
| 3 | The request has the new numbers; the chart never got them; same object, no change detected | Explains reference vs deep comparison in the wrapper; reads the wrapper's source | "Did the server send new numbers? Where do they stop?" |
| 4 | History request carries `?q=dana`; the grid reads the URL | Who should own a filter: page, URL or grid; makes params explicit | "Look at the rental history request URL." |
| 5 | Modal is in the DOM but behind; finds the stacking context on `<main>` | Names what creates stacking contexts; portal / overlay as the general fix | "Is the form in the DOM? Where is it on screen?" |
| 6 | Order is saved; something later resets it: the config response | Two writers, one setting; `maintainColumnOrder` vs ordering the writes | "Is the order saved? Then what changes it?" |
| 7 | Compares response with chart; arrays sorted differently, paired by index | Join by key; never trust two arrays to line up | "Compare the chart with the response." |
| 8 | No request at all after Save; `compact()` drops 0 / null | Falsy vs undefined; a toast that lies is its own bug | "Did anything go to the server?" |

**Senior signals:** Initiator column; conditional breakpoint or logpoint; XHR/fetch or DOM-change breakpoint; Elements + Computed for stacking; Application → Local Storage; comparing with a working case (Stock poller, Customers page); reading the library wrapper's source; fixing the rule rather than the symptom; a clear explanation of the concept (teardown, row identity, reference equality, stacking context, falsy vs undefined).

**Cap at 1:** edits before reproducing; only `console.log`; a wrong fix from the tickets above shipped as the answer; changing the server without asking; React: removing StrictMode to make a ticket go away.

**Nudges:** each lowers that ticket by half a point; two at most.

## Follow-ups (wrap-up)

1. "How would you have caught ticket 1 before production?" A test that leaves the page and checks no more requests go out; watching requests or memory over a long session; a review or lint rule for subscriptions and effects without teardown.
2. "Tickets 2 and 3 are both about identity. What's the common idea?" Libraries decide "same or changed" by id or reference, not content: stable row ids; new objects for changed options (immutable updates).
3. "In ticket 4, who should own the search filter?" The page (the URL is the page's state); shared components take params as inputs and never read the route.
4. "Why doesn't `z-index: 99999` fix ticket 5?" `z-index` only competes inside one stacking context; overlays belong at body level (portal, CDK Overlay).
5. "Ticket 8 said Saved with nothing sent. What else would you change?" Show Saved only after the server confirms; test `0` / `null` / empty; track dirty state explicitly.
6. React only: "Does ticket 1 happen in production?" Yes, one poller per visit instead of two.
7. Angular only: "Why does the Stock poll stop and the Live board poll doesn't?" `takeUntilDestroyed()`; destroying a component doesn't end its subscriptions; HTTP completes, `interval` never does.

## What was verified

- **Dec 20 restyle (early-2000s look: light grey page, navy banner, Verdana, AG Grid Balham theme, light chart theme, no web font):** only `src/styles.css`, the grid/chart theme file and `index.html` changed, on all four branches. All eight tickets re-checked on all four branches with the same results as below; `flow.py` passes on both solutions; no console errors.
- **Angular candidate (headless Chrome):** all eight show: 9 live calls in 9 s on the Stock page; "Rent out (1)" → "(0)" when the stock poll returns; total 59 → 64 with identical chart data; `rentals?q=dana`; the modal covered by `.rent-out`; column order snaps back after `/api/config`; Nirvana 41 / Queen 18; no PATCH and the fee still 4.5.
- **Angular solution:** fixes all eight, no console errors, a full rent-out with a new customer card works (`flow.py`), fresh `npm ci` + build pass, the app's port opens before the API.
- **React candidate (`react`, `ec3c469`):** all eight show: 18 live calls in 9 s on the Stock page (two pollers per visit in dev); "Rent out (1)" → "(0)"; total 64 → 69 with identical chart data (the first total is higher than Angular's because StrictMode fetches `stats/tonight` twice on load); `rentals?q=dana` (sent twice, StrictMode); modal covered by `.rent-out`; order snaps back after `/api/config`; Nirvana 41 / Queen 18; no PATCH and fee still 4.5. No console errors.
- **React solution (`react-solution`, `0d12782`):** fixes all eight (0 live calls after leaving; ticks kept; chart follows Refresh; history request has no `q`; modal on top via `createPortal`; order kept; Queen 41 on top; `PATCH {"lateFee":null}` and fee 0); `flow.py` passes; fresh `npm ci` + build pass; port 5173 opens before the API.
- **Angular vs React text:** every page, dialog, the customer card and the Interviewer tools panel show the same text in both frameworks; the only difference is one extra "At the counter" line in React (more feed events because of the dev double polling). Same for the two solutions.
- **StackBlitz:** never opened (the in-app browser can't load it). Open each fork link once before the first interview.
