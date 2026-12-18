# Rewind: solution (React)

Compare with the candidate branch: `git diff react react-solution -- src` (after adding the public repo as a remote), or search for `FIX (ticket`.

Tickets 1–5 are in the README. Tickets 6–8 are extras: switch them on in Interviewer tools, ask the candidate to reload, and read the ticket out.

| # | Ticket | Cause | Clue | Fix | Wrong or partial fixes |
| --- | --- | --- | --- | --- | --- |
| 1 | Computer slows down; keeps calling the server after leaving the Live board | The `useEffect` in `LiveBoardPage` starts `setInterval` and returns no cleanup, so every mount adds another poller that never stops | Network: `live/rentals` keeps coming on other pages, faster after each visit; the Stock page's own poll returns a cleanup | `const id = setInterval(…); return () => clearInterval(id);` | A module-level "already polling" flag; a longer interval |
| 2 | Ticks vanish a few seconds after ticking | The Stock poll calls `setRows(res.items)` every 5 s with brand-new objects and the grid has no row id, so it treats every row as new and drops the selection | Ticks vanish exactly when `GET /api/stock` returns | `getRowId={p => p.data.id}` (same idea as a React `key`) | Saving and re-applying the ticks after each update; stopping the poll |
| 3 | Refresh changes the number, not the chart | `options.data = …` mutates the state object and `setOptions(options)` passes the same object back. `ag-charts-react` only calls `chart.update()` in `useEffect(…, [options])`, so the same reference never redraws; `setTotal` re-renders the number | Network has the new hours; the total changes; the chart doesn't; going away and back mounts a new chart with the mutated data | A new options object each time: `setOptions(o => ({ ...o, data }))` | Re-mounting the chart with a `key` bump; a dummy "force update" state |
| 4 | History empty after searching | The shared `DataGrid` reads `useSearchParams()` and adds the page's URL query (`?q=`) to every request, including the card's history | Network: `/api/customers/c-01/rentals?q=dana`; API.md says `q` filters by title | The grid takes `params` as a prop; only the customer list passes `{ q }` | Clearing the search when the card opens; deleting `q` from the URL |
| 5 | New customer card "does nothing" from Rent out | The modal is rendered inside `<main className="page">`. Its `page-in` animation ends on `transform: translateY(0)`, so `<main>` is a stacking context: the modal's `z-index: 2000` only counts inside `<main>`, which sits below the Rent out dialog (`z-index: 1000`, outside `<main>`) | Elements: the modal is in the DOM; Computed: `transform` on `<main>`; works on the Customers page (nothing above it) | `createPortal(…, document.body)` (or render it outside `<main>` in `App`), or drop the transform | `z-index: 99999` (still loses); removing the Rent out dialog's z-index |
| 6 (extra) | Moved column jumps back after reload | `onGridReady` applies the saved order; 500 ms later `/api/config` arrives and `setColumnDefs(stockColumns(config))` replaces the definitions, and by default the grid re-orders columns to match them | Application → Local Storage has the order; it jumps when `/api/config` returns | `maintainColumnOrder`, or apply the saved order after the config's columns are set | A `setTimeout` before applying; not loading config |
| 7 (extra) | Top-sellers chart says Nirvana, not Queen | `albums` (newest first) and `sales` (best seller first) are paired by index | Network JSON: `sales[0]` is `s-16` (Queen, 41) but `albums[0]` is Nevermind | Join by id with a `Map`; sort by sold | Sorting one array "to match" the other |
| 8 (extra) | Cleared late fee comes back | `compact()` drops falsy values, so `lateFee: null`/`0` is removed, nothing is left, and the card says "Saved" without a request | Network: no PATCH at all after Save | Drop only `undefined` | Sending every field every time (works, but loses "only send what changed"); special-casing the fee field |

## Why it behaves this way

- **1:** an effect that starts something long-lived must return a cleanup. A `fetch` finishes on its own; `setInterval` never does, and React does not stop it when the component unmounts.
- **2:** AG Grid identifies rows by `getRowId`. Without it, a new array of new objects means new rows, so selection, focus and row state are lost.
- **3:** React compares state and effect dependencies by reference (`Object.is`). Mutating an object and setting the same object is "no change", for `useState` and for the wrapper's `useEffect`.
- **5:** `z-index` only competes within the same stacking context. `transform` (also `filter`, `opacity < 1`, `will-change: transform`) creates one, and it also makes `position: fixed` children position against that element instead of the viewport. A portal moves the DOM node; React context and events still work as before.
- **8:** `0`, `null` and `''` are values, not "no change".

## React only: StrictMode in development

`main.tsx` wraps the app in `<StrictMode>`. In development (`npm start`), React mounts every component, runs its effects, runs their cleanups, and runs the effects again, to expose effects that don't clean up. Production builds don't do this.

- **Duplicate requests on load are expected.** Each page's load (`/api/stock`, `/api/customers`, `/api/stats/tonight`, the rental history) appears twice in Network on first render; the first is cancelled by its effect's `AbortController` (it may still reach the API). `/api/config` is fetched once because the request is shared at module level.
- **Ticket 1 shows two pollers from the very first visit.** The Live board's effect runs twice on mount and has no cleanup, so two intervals start before the user does anything: about two `live/rentals` calls every 3 s, then two more per visit. With the fix, the first interval is cleared by the cleanup StrictMode runs, and only one remains. This is StrictMode doing its job: it makes a missing cleanup visible straight away. Turning StrictMode off hides the symptom, it is not a fix.
- **Ticket 3 is not caused by StrictMode.** The chart is created once per mount (StrictMode creates, destroys and creates it again), and after that only a new `options` reference updates it.
