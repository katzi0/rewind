# Rewind: solution (Angular)

Compare with the candidate branch: `git diff angular angular-solution -- src` (after adding the public repo as a remote), or search for `FIX (ticket`.

Tickets 1–5 are in the README. Tickets 6–8 are extras: switch them on in Interviewer tools, ask the candidate to reload, and read the ticket out.

| # | Ticket | Cause | Clue | Fix | Wrong or partial fixes |
| --- | --- | --- | --- | --- | --- |
| 1 | Computer slows down; keeps calling the server after leaving the Live board | `interval(3000)…subscribe()` in `LiveBoardPage` has no teardown, so every visit adds another poller | Network: `live/rentals` keeps coming on other pages, faster after each visit; the Stock page's own poll uses `takeUntilDestroyed()` | `takeUntilDestroyed()` (or keep the subscription and unsubscribe in `ngOnDestroy`) | A module-level "already polling" flag; a longer interval |
| 2 | Ticks vanish a few seconds after ticking | The Stock poll sets a brand-new `rowData` array every 5 s and the grid has no row id, so it treats every row as new and drops the selection | Ticks vanish exactly when `GET /api/stock` returns | `getRowId: p => p.data.id` (same idea as `track item.id` / React `key`) | Saving and re-applying the ticks after each update; stopping the poll |
| 3 | Refresh changes the number, not the chart | `this.chartOptions.data = …` mutates the same object; `<ag-charts>` only updates in `ngOnChanges`, which needs a new `[options]` reference | Network has the new hours; the total changes; the chart doesn't; going away and back re-creates the chart | A new options object each time (`signal` + `update(o => ({ ...o, data }))`) | Destroying and re-creating the chart; a dummy "force update" flag |
| 4 | History empty after searching | The shared `DataGrid` adds the page's URL query params (`?q=`) to every request, including the card's history | Network: `/api/customers/c-01/rentals?q=dana`; API.md says `q` filters by title | The grid takes its params as an input; only the customer list passes `{ q }` | Clearing the search when the card opens; deleting `q` from the URL |
| 5 | New customer card "does nothing" from Rent out | The modal is inside `<main class="page">`. Its `page-in` animation ends on `transform: translateY(0)`, so `<main>` is a stacking context: the modal's `z-index: 2000` only counts inside `<main>`, which sits below the Rent out dialog (`z-index: 1000`, outside `<main>`) | Elements: the modal is in the DOM; Computed: `transform` on `<main>`; works on the Customers page (nothing above it) | Render the modal outside `<main>` (or a portal / CDK Overlay), or drop the transform | `z-index: 99999` (still loses); removing the Rent out dialog's z-index |
| 6 (extra) | Moved column jumps back after reload | The saved order is applied at `gridReady`; 500 ms later `/api/config` arrives and `columnDefs` is replaced, and by default the grid re-orders columns to match the new definitions | Application → Local Storage has the order; it jumps when `/api/config` returns | `[maintainColumnOrder]="true"`, or apply the saved order after the config's columns are set | A `setTimeout` before applying; not loading config |
| 7 (extra) | Top-sellers chart says Nirvana, not Queen | `albums` (newest first) and `sales` (best seller first) are paired by index | Network JSON: `sales[0]` is `s-16` (Queen, 41) but `albums[0]` is Nevermind | Join by id with a `Map`; sort by sold | Sorting one array "to match" the other |
| 8 (extra) | Cleared late fee comes back | `compact()` drops falsy values, so `lateFee: null`/`0` is removed, nothing is left, and the card says "Saved" without a request | Network: no PATCH at all after Save | Drop only `undefined` | Sending every field every time (works, but loses "only send what changed"); special-casing the fee field |

## Why it behaves this way

- **1:** an Angular component's destruction doesn't stop RxJS subscriptions it started; HTTP calls complete on their own, `interval` never does.
- **2:** AG Grid identifies rows by `getRowId`. Without it, a new array of new objects means new rows, so selection, focus and row state are lost.
- **3:** Angular inputs compare by reference. The chart wrapper reads `options` again only when the input changes.
- **5:** `z-index` only competes within the same stacking context. `transform` (also `filter`, `opacity < 1`, `will-change: transform`) creates one, and it also makes `position: fixed` children position against that element instead of the viewport.
- **8:** `0`, `null` and `''` are values, not "no change".
