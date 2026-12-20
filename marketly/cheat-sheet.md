# Marketly debug exercise: evaluation cheat sheet

Dec 14, 2026

## Links and before the call

The candidate gets five symptom-only tickets and must find each cause with DevTools before fixing. Score the method, not the number of fixes. Mid-level bar: 2.

| What | Angular | React |
| --- | --- | --- |
| Candidate (send this fork link) | [debug](https://stackblitz.com/fork/github/katzi0/logout-question/tree/debug) | [debug-react](https://stackblitz.com/fork/github/katzi0/logout-question/tree/debug-react) |
| Solution (interviewer only) | [debug-solution](https://stackblitz.com/github/katzi0/logout-question/tree/debug-solution) | [debug-react-solution](https://stackblitz.com/github/katzi0/logout-question/tree/debug-react-solution) |

Visual study guide with the clue, debugger view and before/after code per ticket: [Marketly debug walkthrough](walkthrough.html). Full key: [key.md](key.md).

- [ ] Open the fork link once yourself and check the app loads (StackBlitz not yet tested).
- [ ] Open the solution link in your own tab.
- [ ] Ask the candidate to open the preview in its own tab and share their whole browser window (don’t mention DevTools; see whether they open it).
- [ ] If you reuse a project: interviewer tools (bottom right) → Reset demo data.

## Run order and timing

Total 35–40 minutes. Tickets 1 and 2 are the core; the rest are extra signal.

**Say:** "Support sent us five tickets. For each one, reproduce it, find the cause and explain it before you change code. Think out loud. How you look matters more than how many you fix. Start with tickets 1 and 2."

1. **Minute 0–3:** they read the README, open the preview in its own tab, open DevTools.
2. **Minute 3–15:** ticket 1 (search race). By minute 15 they should have named the cause.
3. **Minute 15–25:** ticket 2 (double POST).
4. **Minute 25–32:** one of tickets 3, 4 or 5 (pick 4 if they are strong, 3 if they are average).
5. **Minute 32–40:** fix one ticket and test it, then the wrap-up questions.

Short round (15 min): tickets 1 and 2 only. Stuck for 5 minutes on a ticket: give the nudge for that ticket (below), at most two nudges in total.

## Ticket by ticket

Read across a row during the interview: the cause to expect, what earns a 2, what earns a 3, what caps the ticket, and the one nudge to give if stuck.

| Ticket | Cause | Must hear (2) | For a 3 | Red flags | Nudge |
| --- | --- | --- | --- | --- | --- |
| 1. Typed "lamp", got headphones | Race: every keystroke sends a request; `q=l` finishes last and overwrites | Says the API is right and the order is wrong; points at `q=l` finishing last in the waterfall; fix cancels or ignores old responses | Conditional breakpoint or throttling; Angular: `switchMap` vs `mergeMap`/`concatMap`; React: cleanup timing or `ignore` flag | Debounce only; `mergeMap`; can't tell API from app | "Look at when each search response arrives." |
| 2. One click, cart shows 2 | Angular: cold observable subscribed twice. React: listener added in an effect with no cleanup, StrictMode runs it twice | "The server got two requests, so the app sent two"; finds where with the Initiator column or a breakpoint; fixes the cause | Angular: explains cold vs hot, offers `share()`. React: explains why only in dev and why it's still a bug | Disabling the button; `take(1)`; removing StrictMode; an "already added" flag | "How many requests went out for one click? Who sent each?" |
| 3. Address won't save | JSON body sent as `text/plain`; the API only parses JSON, sees an empty body, returns 400 | Reads the 400 and the response text; checks Payload, then Request Headers; fixes Content-Type (Angular: or passes the object) | Compares with a working request unprompted; says the UI message hid the real error | Changing the server without asking; adding form validation | "Compare this request's headers with the cart request." |
| 4. "No reviews yet" everywhere | Reviews use a full URL; `startsWith('/api/')` fails, so no token, 401; the catch turns it into "empty" | "It's a 401, not an empty list"; sees the missing Authorization header; finds the check that skips it | Fixes the rule by origin, not the one call; flags the catch that hides errors; security angle of `startsWith` on URLs | Adding the header by hand in the reviews code; removing the check; only removing the catch | "What status did the reviews request get?" |
| 5. Newsletter flickers, email in URL | No `preventDefault()`: the browser submits the form, reloads, cancels the POST | "The URL changed, so the page navigated"; knows forms submit themselves; adds `preventDefault()` | Turns on Preserve log unprompted; event listener breakpoint on submit; explains why the address form works | `type="button"` (breaks Enter); removing the form | "Why did the Network tab go empty?" |

**React only:** when the page loads, each GET (products, cart, address) shows twice in the Network tab. That's StrictMode running effects twice in dev: harmless, and not one of the five bugs. If the candidate chases it, say so. If they link it to ticket 2 on their own, count it as a senior signal.

## Overall score

A 2 needs every "must" below; a 3 needs all of them plus at least two senior signals. Any red flag caps the score at 1.

| Score | What it looks like |
| --- | --- |
| 0 | Can't reproduce or locate a bug without heavy help; guesses and edits code at random. |
| 1 | Finds one bug with help; mostly `console.log`; can't say whether the API or the app is at fault; or a red flag below. |
| 2 | All musts: reproduces first; uses status, payload, headers and order in the Network tab to decide API vs app; sets a real breakpoint and reads Scope or the call stack; states the cause before editing; explains and fixes tickets 1 and 2. |
| 3 | All musts, plus two or more of: Initiator column, conditional breakpoint or logpoint, Preserve log, event listener breakpoint, throttling, comparing with a working request, a fix of the rule rather than the symptom, a clear explanation of the concept (cold vs hot, StrictMode, Content-Type, origin vs string). |

**Red flags (cap at 1):** edits code before reproducing; only `console.log`, no breakpoints; deletes a `catch` or try/catch as the fix; debounce as the race fix; removes StrictMode to fix ticket 2; changes the server without asking who should change.

**Hints:** each nudge used lowers that ticket by half a point; two nudges is the limit.

## Score sheet

Pick a value in each dropdown during the interview; write what they did in Notes.

Framework:  · Decision:&#32;

| Ticket | Outcome | Score | Notes (tools used, nudges, quotes) |
| --- | --- | --- | --- |
| 1. Search race |  |  |  |
| 2. Double POST |  |  |  |
| 3. Content-Type |  |  |  |
| 4. Missing token |  |  |  |
| 5. Form reload |  |  |  |
| Overall (method) |  |  |  |

## Wrap-up questions

Pick one or two; each has the answer to listen for.

1. **"How would you have caught ticket 1 before production?"** Testing on a slow network (throttling), tests with delayed or out-of-order mocks.
2. **"Tickets 3 and 4 showed no error anywhere. Why, and what would you change?"** Catch-all handlers that swallow errors; show the API's error text, add an error state, log or monitor failed requests.
3. **"The token check in ticket 4 tries to keep the token off other hosts. Is that a good idea?"** Yes, the idea is right; the way it checks was wrong (comparing a string instead of the origin). An allow-list for future hosts.
4. **React only: "Does ticket 2 happen in production?"** No, StrictMode double-runs effects only in dev, but the effect is still unsafe and breaks on any remount.
5. **Angular only: "When would you want two subscribers to share one request?"** `share()` / `shareReplay(1)`, or cache the result in a signal or service.
