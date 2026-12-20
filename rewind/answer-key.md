# Rewind debug: answer key

Dec 18, 2026

NG = Angular. Score the method, not the fixes. Extras 6–8: switch on in Interviewer tools, reload, read the symptom. React StrictMode doubles GETs in dev (ticket 1: two pollers).

## Answers by ticket

| Ticket | Cause | Clue | Right fix | Wrong or partial |
| --- | --- | --- | --- | --- |
| 1. Poll | Poller never torn down | `live/rentals` after leaving | `takeUntilDestroyed()`; React cleanup | Flag; longer interval |
| 2. Ticks | No `getRowId`; every row is new | `/api/stock` returns | `getRowId: p => p.data.id` | Re-select; stop poll |
| 3. Chart | Same options object, no redraw | New hours in the response | New object: `{ ...options, data }` | Re-create; `key` bump |
| 4. Rentals | Shared `DataGrid` adds the URL query | `rentals?q=dana` | Pass `params` in; only the list sends `{ q }` | Clear or drop `q` |
| 5. Card | In `<main>`, a stacking context | In DOM, behind dialog | Outside `<main>` (React portal) or no transform | `z-index: 99999` |
| 6. Cols (extra) | New `columnDefs` reset the order | Jumps on `/api/config` | `maintainColumnOrder`, or order after config | `setTimeout` first |
| 7. Top (extra) | Two arrays paired by index | Queen’s 41 on Nevermind | Join by `stockId` (`Map`); sort by sold | Sort one to match |
| 8. Fee (extra) | `compact()` drops `null` / `0` | No PATCH, yet “Saved” | Drop only `undefined` | Send all fields |

## Scoring

- **2:** reproduces first; API or app from status, payload, headers, timing; reads values at a breakpoint; names the cause before editing; fixes 1 and 2.
- **3:** a 2 plus two of: why `interval` never ends; `getRowId` as `key`; reference compare; who owns a filter; stacking contexts; two writers; join by key; falsy vs undefined.
- **Cap at 1:** edits before reproducing; only `console.log`; ships a wrong fix above; changes the server unasked. Each nudge −½, two max.
