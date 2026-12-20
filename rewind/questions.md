# Rewind debug: interviewer questions

Dec 18, 2026

Every ticket: **“Is this in the API or the app? How do you know?”** (status, body, headers, timing). Nudge only after 5 minutes stuck, two at most. Extras 6–8: switch on in Interviewer tools, ask for a reload, read the symptom aloud.

## Questions per ticket

| Ticket | Nudge (if stuck) | Probe (after they find it) | Good answer (2) | Strong answer (3) | Red flag |
| --- | --- | --- | --- | --- | --- |
| 1. Poll | “Leave the page and watch for 20 seconds.” | “Why does it outlive the page?” · React: “Why two at once?” | Calls go on after leaving; tears it down | `interval` never completes; React: StrictMode; checks Stock’s poll | Polling flag; longer interval |
| 2. Ticks | “What happens when the stock request returns?” | “How does the grid know a row?” | Ticks go as stock returns; new rows | `getRowId` = `track` / `key`; keeps scroll, focus | Re-apply ticks; stop the poll |
| 3. Chart | “Did new numbers arrive? Where do they stop?” | “Why does leaving and back fix it?” | New numbers; same object, no redraw | Reference vs deep compare; reads the wrapper | Re-create; `key` bump |
| 4. Rentals | “Look at the rental history request URL.” | “Who should decide what it asks for?” | `?q=dana` on history; grid reads URL | Who owns a filter: page, URL or grid; explicit params | Clear search; drop `q` |
| 5. Card | “Is the form in the DOM? Where?” | “Why doesn’t a bigger z-index win?” | In the DOM, behind; context on `<main>` | What makes stacking contexts; portal | `z-index: 99999` |
| 6. Cols (extra) | “Is the order saved? Then what changes it?” | “Why only after a reload?” | Saved; the config response resets it | Two writers, one setting; `maintainColumnOrder` vs ordering the writes | `setTimeout` first |
| 7. Top (extra) | “Compare the chart with the response.” | “What if the sort changes tomorrow?” | Two sort orders, paired by index | Join by key; never trust two arrays to line up | Sort one to match |
| 8. Fee (extra) | “Did anything go to the server?” | “Why did it say Saved?” | No request; `compact()` drops 0 / null | Falsy vs `undefined`; a toast that lies is its own bug | Send every field |

## Wrap-up (pick one or two)

| Ask | Good answer (2) | Strong answer (3) |
| --- | --- | --- |
| “How would you catch ticket 1 before production?” | Watch requests after leaving a page | Teardown test or lint rule |
| “Ticket 8 said Saved. What would you change?” | “Saved” only after success | Also “nothing to save”; test 0 / null |
| “Where should a list’s filter live?” | The page, passed down | URL for the page; explicit inputs |
| “What helped you most today?” | Names one | Names one and why it saved time |
| NG: “What ends a subscription for you?” | `async` pipe, `takeUntilDestroyed` | `interval` never completes |
| React: “Why do effects run twice in dev?” | To expose missing cleanup | Same as a remount; prod leaks on revisit |

## Score sheet

Framework:  · Decision:&#32;

| Ticket | Outcome | Score | Notes (answers, nudges used) |
| --- | --- | --- | --- |
| 1. Poll |  |  |  |
| 2. Ticks |  |  |  |
| 3. Chart |  |  |  |
| 4. Rentals |  |  |  |
| 5. Card |  |  |  |
| 6. Cols (extra) |  |  |  |
| 7. Top (extra) |  |  |  |
| 8. Fee (extra) |  |  |  |
| Wrap-up |  |  |  |
