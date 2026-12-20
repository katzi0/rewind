# Rewind debug exercise: evaluation cheat sheet

Dec 18, 2026

## Links and before the call

The candidate gets five symptom-only tickets in Rewind, the back office of a retro video and record shop, and must find each cause before fixing it. Three extra tickets can be switched on during the call. Score the method, not the number of fixes. Mid-level bar: 2.

| What | Angular | React |
| --- | --- | --- |
| Candidate (send this fork link) | [angular](https://stackblitz.com/fork/github/katzi0/rewind/tree/angular) | [react](https://stackblitz.com/fork/github/katzi0/rewind/tree/react) |
| Solution (interviewer only) | [angular-solution](https://stackblitz.com/github/katzi0/rewind/tree/angular-solution) | [react-solution](https://stackblitz.com/github/katzi0/rewind/tree/react-solution) |
| Code on GitHub | [katzi0/rewind](https://github.com/katzi0/rewind) | [katzi0/rewind](https://github.com/katzi0/rewind) |

The solution branches sit in the same public repo as the candidate branches. Send candidates only the fork link, never the GitHub page or a solution link. Full key: [key.md](key.md); visual walkthrough: [walkthrough.html](walkthrough.html).

- [ ] Open the fork link for the candidate’s framework once yourself and check the app loads (the first load installs AG Grid and AG Charts; StackBlitz not yet tested).
- [ ] Open the solution link in your own tab.
- [ ] Interviewer tools (bottom right): Reset demo data, and check that Extra ticket 6, 7 and 8 are all off.
- [ ] Ask the candidate to open the preview in its own tab and share their whole browser window (don’t mention DevTools; see whether they open it).

## Run order and timing

Total 40 minutes. Tickets 1 and 2 are the core; the rest are extra signal.

**Say:** “Support sent us five tickets. For each one, reproduce it, find the cause and explain it before you change code. Think out loud. How you look matters more than how many you fix. Start with tickets 1 and 2.”

1. **Minute 0–3:** they read the README and open the preview in its own tab. Watch whether they open DevTools on their own.
2. **Minute 3–13:** ticket 1 (Live board keeps polling). By minute 13 they should have named the cause.
3. **Minute 13–23:** ticket 2 (ticks disappear).
4. **Minute 23–32:** one of tickets 3, 4 or 5 (5 if they are strong, 3 if they are average). For a strong candidate an extra ticket (6–8) can take this slot.
5. **Minute 32–40:** fix one ticket and test it, then the wrap-up questions.

Short round (15 min): tickets 1 and 2 only. Second round with the same candidate: extras 6–8. Stuck for 5 minutes on a ticket: give the nudge for that ticket (below), at most two nudges in total.

## Ticket by ticket

Read across a row during the interview: the cause to expect, what earns a 2, what earns a 3, what caps the ticket, and the one nudge to give if stuck. NG = Angular. Same symptom and same fix idea in both frameworks.

| Ticket | Cause | Must hear (2) | For a 3 | Red flags | Nudge |
| --- | --- | --- | --- | --- | --- |
| 1. Computer gets slower (Live board keeps polling) | The Live board polls `/api/live/rentals` every 3 s and never stops. NG: `interval(3000)…subscribe()` with no `takeUntilDestroyed()`. React: `setInterval` in a `useEffect` with no cleanup | “Requests keep coming after I left the page”, more after each visit; finds the subscription or interval; tears it down on leave | Explains why HTTP completes but `interval` never does; React: why StrictMode shows two pollers from the first visit; checks the other poller (Stock is fine) unprompted | A module-level “already polling” flag; a longer interval; React: removing StrictMode | “Leave the page and watch the requests for 20 seconds.” |
| 2. Ticks disappear (Stock) | The 5 s stock poll sets a brand-new `rowData` array and the grid has no `getRowId`, so every row looks new and the selection is dropped | Ticks vanish exactly when the stock request returns; new objects = new rows; adds `getRowId: p => p.data.id` | Names `getRowId` as the same idea as `track` / `key`; checks it also keeps scroll and focus | Saving and re-applying the ticks after each update; stopping or slowing the poll | “What happens on screen when the stock request returns?” |
| 3. Refresh doesn’t refresh the chart | Refresh changes `data` on the same options object. NG: `this.chartOptions.data = …`; `<ag-charts>` only updates on a new `[options]` reference. React: `options.data = …; setOptions(options)`; same object, the wrapper’s `useEffect([options])` never runs | The request has the new numbers and the total changes; the chart never got them; same object, no change detected; a new options object each load | Explains reference vs deep comparison in the wrapper; reads the wrapper’s source or breaks in it; React: `setState` with the same object is skipped | Re-creating the chart; a `key` bump; a dummy “force update” state | “Did the server send new numbers? Where do they stop?” |
| 4. Rental history empty after a search | The shared `DataGrid` adds the page URL’s query to every request, so history asks `/api/customers/c-01/rentals?q=dana`. NG: `ActivatedRoute.queryParams`. React: `useSearchParams()` | The history request carries `?q=dana`; `API.md` says `q` filters titles; the grid reads the URL; passes params explicitly | Who should own a filter: page, URL or grid; makes params an input or prop and only the customer list passes `{ q }` | Clearing the search when the card opens; deleting `q` from the URL; special-casing the history URL | “Look at the rental history request URL.” |
| 5. New customer card does nothing (Rent out) | The modal renders inside `<main class="page">`, whose `page-in` animation ends on `transform: translateY(0)`, so `<main>` is a stacking context; the modal’s `z-index: 2000` loses to Rent out’s `1000` outside `<main>` | The modal is in the DOM but behind; finds the transform on `<main>`; renders the modal outside `<main>` (React: `createPortal`) | Names what creates stacking contexts (transform, opacity, filter, z-index on a positioned box); portal or overlay as the general fix; explains why the Customers page works | `z-index: 99999` (still loses); removing Rent out’s z-index | “Is the form in the DOM? Where is it on screen?” |
| 6 (extra). Column order snaps back | The saved order is applied when the grid is ready; 500 ms later `/api/config` arrives, the column definitions are replaced and the grid re-orders to them (`maintainColumnOrder` is off by default) | The order is saved (Local Storage `rewind.stockColumns`); something later resets it: the config response; `maintainColumnOrder` or apply the order after the config’s columns | Two writers, one setting; compares `maintainColumnOrder` with ordering the writes; proves the timing with a breakpoint on the column setter | A `setTimeout` before applying; not loading the config | “Is the order saved? Then what changes it?” |
| 7 (extra). Top sellers says Nirvana, not Queen | `/api/stats/top` sends `albums` (newest first) and `sales` (best seller first); the code pairs them by index, so Nevermind gets 41 and Queen 18 | Compares the response with the chart; the arrays are sorted differently and paired by index; joins by `stockId` | Joins with a `Map` and sorts by sold; “never trust two arrays to line up” | Sorting one array “to match” the other; changing the server | “Compare the chart with the response.” |
| 8 (extra). Cleared late fee comes back | `compact()` drops falsy values, so `lateFee: null` or `0` vanishes, nothing is left to send, and the card says “Saved” without a PATCH | No request at all after Save; `compact()` drops `0` and `null`; drops only `undefined` | Falsy vs undefined; a “Saved” toast that lies is its own bug | Special-casing the fee field; sending every field every time without naming the cost | “Did anything go to the server?” |

## Clues and debugging

What a good candidate finds on the way to each cause, and where the bug sits in the code. Code locations are on the candidate branches (`angular` and `react`); NG = Angular.

| Ticket | Clue: what they should see | Debugger or Elements clue | Where in the code (NG · React) |
| --- | --- | --- | --- |
| 1. Live board keeps polling | `live/rentals` requests keep coming on Stock and Customers, more after each visit. Interviewer tools “Live board calls, last 10 s” grows (about 9 in 9 s in Angular, about 18 in React dev). The Stock page’s own poll stops: a working case to compare | Initiator of a `live/rentals` request, or an XHR/fetch breakpoint on `live/rentals`, leads to the Live board poll while another page is on screen; a breakpoint in the poll callback keeps hitting after leaving | NG `live/live-board.page.ts:65–70` (no `takeUntilDestroyed()`) · React `live/LiveBoardPage.tsx:16–20` (`setInterval` at 19, no cleanup) |
| 2. Ticks disappear | Ticks vanish exactly when `GET /api/stock` returns, every 5 s; “Rent out (1)” goes back to “(0)” | Breakpoint on the rows update: old and new row objects differ for the same `id`; a DOM-change breakpoint on the grid body shows rows replaced | NG `stock/stock.page.ts:65–71` (poll), grid at line 36 with no `getRowId` · React `stock/StockPage.tsx:82–93` (`<AgGridReact>` with no `getRowId`), `setRows` at 32 |
| 3. Chart ignores Refresh | The `stats/tonight` response has new numbers and the “Rentals tonight” total changes (59 → 64); the bars don’t; another page and back shows the right bars | Breakpoint at the assignment: new `stats.hours`, same options object. A breakpoint in the wrapper’s `ngOnChanges` (NG) or its `useEffect([options])` (React) is never hit on Refresh | NG `live/live-board.page.ts:96` (`this.chartOptions.data = …`), `[options]` at 32 · React `live/LiveBoardPage.tsx:25–27` (`options.data = …; setOptions(options)`) |
| 4. Rental history empty | The history request is `/api/customers/c-01/rentals?q=dana`; `API.md` says `q` on that endpoint matches the title | Breakpoint where the grid builds its request: `url` is the history URL, `params` is `{ q: 'dana' }`, taken from the route | NG `shared/data-grid.ts:50` (`ActivatedRoute.queryParams`) · React `shared/DataGrid.tsx:21–27` (`useSearchParams()`) |
| 5. Modal behind Rent out | No request at all (not a data bug). The form is in the DOM but covered by `.rent-out`; on the Customers page it opens fine | Elements: select the form, walk up to `<main class="page">`; Computed shows `transform` (left by `animation: page-in … both`). z-index 2001 inside `<main>` vs Rent out 1001 outside | NG `app.ts:25–27` · React `App.tsx:33`; CSS `styles.css:127–145` (`.page` and `@keyframes page-in`) |
| 6 (extra). Column order snaps back | Application → Local Storage has `rewind.stockColumns` in the right order; the columns jump when `/api/config` returns, about 0.5 s after load | Breakpoint in `onGridReady` and on the column setter: the setter runs after the saved order was applied | NG `stock/stock.page.ts:75` (effect sets `columnDefs`) and `79–81` (`onGridReady`) · React `stock/StockPage.tsx:42–49` |
| 7 (extra). Nirvana instead of Queen | `/api/stats/top` response: `sales[0]` is `s-16` (Queen, 41) but `albums[0]` is Nevermind; the two lists are in different orders | Breakpoint in the map at `i = 0`: `album.id` is `s-17`, `sales[0].stockId` is `s-16` | NG `live/live-board.page.ts:82–85` · React `live/LiveBoardPage.tsx:42–45` (`sales[i].sold`) |
| 8 (extra). Cleared late fee comes back | No request at all after Save, yet the “Saved” toast shows; Interviewer tools “Late fees (server)” still says 4.5 | Breakpoint in `save()`: `lateFee` is `null`, `changes` is `{}`, the early return shows the toast | `shared/compact.ts:2` in both; NG `customers/customer-card.ts:74–82` · React `customers/CustomerCard.tsx:35–45` |

Full detail per ticket, with wrong fixes and probes: [key.md](key.md), and the [walkthrough](walkthrough.html) for the mock panels and code.

## Extra tickets 6–8

Extras are off by default and are not in the README. A switch only shows the feature the ticket needs, never the bug.

1. In the candidate’s app, open Interviewer tools (bottom right) and tick “Extra ticket N”. The API runs inside their fork, so your own tab can’t switch it: ask them to click it while sharing.
2. Ask the candidate to reload the app.
3. Say “Support just sent another ticket” and read the line below aloud.

| Extra | The switch shows | Read aloud |
| --- | --- | --- |
| 6 | Movable Stock columns, saved between visits | “I dragged the Overdue column to the front of the Stock table. After a reload it’s there for a moment, then jumps back to the end.” |
| 7 | The Top sellers chart on the Live board | “The Top sellers chart on the Live board says Nirvana sold the most records this month, but it was Queen.” |
| 8 | The late fee field on the Customer card | “I cleared Tom Becker’s late fee on his card. It said Saved, but after a reload the fee is back.” |

The switches live on that fork’s server: they stay on until unticked, and Reset demo data keeps them.

## React only

- **StrictMode noise:** when a page loads, its GETs (config, stock, customers and so on) show twice in the request list. That’s StrictMode running effects twice in dev: harmless, and not one of the eight bugs. If the candidate chases it, say so.
- **Ticket 1 shows two pollers from the first visit:** StrictMode mounts, cleans up and mounts again, and with no cleanup both intervals survive. So `live/rentals` comes about twice as often as in Angular, even before leaving the page. If they explain this on their own, count it as a senior signal. Removing StrictMode is a red flag: production would show one poller per visit, but the leak is the same.
- **Ticket 3:** `setOptions(options)` with the same object is skipped by React, and the chart wrapper’s effect depends on `[options]`, so nothing redraws. The fix is `setOptions(o => ({ ...o, data }))`.
- **Ticket 5:** the React fix is `createPortal(<NewCustomerModal />, document.body)`, or moving the modal out of `<main>` in the layout.

## Overall score

A 2 needs every “must” below; a 3 needs all of them plus at least two senior signals. Any red flag caps the score at 1.

| Score | What it looks like |
| --- | --- |
| 0 | Can’t reproduce or locate a bug without heavy help; guesses and edits code at random. |
| 1 | Finds one bug with help; mostly `console.log`; can’t say whether the API or the app is at fault; or a red flag below. |
| 2 | All musts: reproduces first; uses status, payload, headers and timing of the requests to decide API vs app; reads values at a real breakpoint; names the cause before editing; explains and fixes tickets 1 and 2. |
| 3 | All musts, plus two or more of: Initiator column, conditional breakpoint or logpoint, XHR/fetch or DOM-change breakpoint, Elements and Computed styles for stacking, Application → Local Storage, comparing with a working case (the Stock poller, the Customers page), reading the library wrapper’s source, a fix of the rule rather than the symptom, a clear explanation of the concept (teardown, row identity, reference equality, stacking context, falsy vs undefined). |

**Red flags (cap at 1):** edits code before reproducing; only `console.log`, no breakpoints; ships a wrong fix from the ticket table as the answer; changes the server without asking who should change; React: removes StrictMode to make a ticket go away.

**Hints:** each nudge used lowers that ticket by half a point; two nudges is the limit.

## Score sheet

Pick a value in each dropdown during the interview; write what they did in Notes. Leave extras that weren’t used empty.

Framework:  · Decision:&#32;

| Ticket | Outcome | Score | Notes (tools used, nudges, quotes) |
| --- | --- | --- | --- |
| 1. Live board keeps polling |  |  |  |
| 2. Ticks disappear |  |  |  |
| 3. Chart ignores Refresh |  |  |  |
| 4. History uses the search |  |  |  |
| 5. Modal behind Rent out |  |  |  |
| 6. Column order (extra) |  |  |  |
| 7. Top sellers (extra) |  |  |  |
| 8. Late fee (extra) |  |  |  |
| Overall (method) |  |  |  |

## Wrap-up questions

Pick one or two; each has the answer to listen for.

1. **“How would you have caught ticket 1 before production?”** A test that leaves the page and checks no more requests go out; watching requests or memory over a long session; a review or lint rule for subscriptions and effects without teardown.
2. **“Tickets 2 and 3 are both about identity. What’s the common idea?”** Libraries decide “same or changed” by id or by reference, not by content. Give rows a stable id, and give changed options a new object: immutable updates.
3. **“In ticket 4, who should own the search filter: the URL, the page or the grid?”** The page owns it (the URL is the page’s state). A shared component takes its params as inputs and never reads global state such as the route.
4. **“Why doesn’t `z-index: 99999` fix ticket 5?”** `z-index` only competes inside one stacking context; all of `<main>` paints as one layer below the dialog. Overlays belong in a container at body level (portal, CDK Overlay).
5. **“Ticket 8 said Saved with nothing sent. What would you change beyond the fix?”** Show Saved only after the server confirms; test `0`, `null` and empty values; track what changed explicitly (dirty state) instead of guessing from the value.
6. **React only: “Does ticket 1 happen in production?”** Yes, with one poller per visit instead of two; StrictMode only made it show from the first visit.
7. **Angular only: “Why does the Stock poll stop when you leave, but the Live board poll doesn’t?”** Stock uses `takeUntilDestroyed()`. Destroying a component doesn’t end its subscriptions; an HTTP call completes by itself, `interval` never does.
