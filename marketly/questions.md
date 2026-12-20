# Marketly debug: interviewer questions

Dec 14, 2026

Every ticket: **"Is this in the API or the app? How do you know?"** (status, body, headers, timing). Nudge only after 5 minutes stuck, two at most.

## Questions per ticket

| Ticket | Nudge (if stuck) | Probe (after they find it) | Good answer (2) | Strong answer (3) | Red flag |
| --- | --- | --- | --- | --- | --- |
| 1. Search race | "Look at when each search response arrives." | "Why isn't debounce enough?" · "Pasting `lamp` works. Why?" | `q=l` finishes last; cancel or ignore old responses; pasting sends one request | Explains timing makes debounce unreliable; NG `switchMap` vs `mergeMap`/`concatMap`; React cleanup timing | "Debounce fixes it"; blames the API |
| 2. Double POST | "How many requests for one click? Who sent each?" | NG: "Why does a second `subscribe` send again?" · React: "Does this happen in production?" | Two POSTs, found via Initiator or stack; NG: subscribe sends; React: dev only | NG: cold vs hot, `share()`. React: still a bug on any remount; replace the global event | Disable the button; remove StrictMode |
| 3. Address | "Compare its headers with the cart request." | "Should the server accept text/plain instead?" | `text/plain` vs `application/json`; fix the client | Asks who owns the API contract; says the UI message hid the real error | Change the server without asking; add form validation |
| 4. Reviews | "What status did the reviews request get?" | "Why not add the header in the reviews code?" · "Why does the check exist?" | A 401, not an empty list; fix the check, not one call | Keeps the token off other hosts, so compare origin; flags the catch that hid the 401 | Remove the check; only remove the catch |
| 5. Newsletter | "Why did the Network tab go empty?" | "Why does the address form work?" · "Why not a plain button?" | Page navigated; add `preventDefault()`; Enter would stop submitting | Turns on Preserve log unprompted; NG: `ngSubmit` prevents the default; React: the address form calls preventDefault() | `type="button"`; remove the form |

## Wrap-up (pick one or two)

| Ask | Good answer (2) | Strong answer (3) |
| --- | --- | --- |
| "How would you have caught ticket 1 before production?" | Test on a slow network (throttling) | Tests with slow or out-of-order mock responses |
| "Tickets 3 and 4 showed no error. Why, and what would you change?" | A catch-all hid it; show the real error | Error state in the UI, log or monitor failed requests |
| "The token check in ticket 4 keeps the token off other hosts. Good idea?" | Yes, but compare the origin, not the text | Allow-list for future hosts; why `startsWith` on URLs is risky both ways |
| "Which DevTools feature helped most today?" | Names one | Names one with a reason it saved time |
| NG: "When should two subscribers share one request?" | `share()` or `shareReplay(1)` | Or keep the result in a signal or service; knows when sharing is wrong |
| React: "Why does an effect that adds a listener need a cleanup?" | To undo what it added, or listeners pile up | StrictMode mounts twice in dev to catch exactly this; a remount or a changed dependency would too |

## Score sheet

Framework:  · Decision:&#32;

| Ticket | Outcome | Score | Notes (answers, nudges used) |
| --- | --- | --- | --- |
| 1. Search race |  |  |  |
| 2. Double POST |  |  |  |
| 3. Address |  |  |  |
| 4. Reviews |  |  |  |
| 5. Newsletter |  |  |  |
| Wrap-up |  |  |  |
