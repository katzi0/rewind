# Marketly bug tickets (set 1): interviewer key

Interviewer only: don't share with candidates. Dec 13, 2026; updated Dec 14.

**Repo:** https://github.com/katzi0/logout-question (public).

| | Candidate (send this) | Interviewer solution |
|---|---|---|
| Angular | https://stackblitz.com/fork/github/katzi0/logout-question/tree/debug | https://stackblitz.com/github/katzi0/logout-question/tree/debug-solution |
| React | https://stackblitz.com/fork/github/katzi0/logout-question/tree/debug-react | https://stackblitz.com/github/katzi0/logout-question/tree/debug-react-solution |

Each solution branch has `SOLUTION.md` (root cause, Network clue, debugger clue, fix, wrong fixes). Fixes are marked `// FIX (ticket N)`. Diff: `git diff debug debug-solution -- src` / `git diff debug-react debug-react-solution -- src`. The repo is public, so candidates *could* find the solution branches.

See also: [evaluation cheat sheet](cheat-sheet.md) · [answer key](answer-key.md) · [interviewer questions](questions.md) · [walkthrough](walkthrough.html)

## Setup
- Store "Marketly". **Real HTTP**, so everything shows in the Network tab: a small Express API (`server/index.mjs`, basic Node only) on port 3000, proxied from the dev server (Angular 4200 / Vite 5173). `npm start` runs both (`concurrently`).
- **Startup order:** the API waits until the dev server answers (`node server/index.mjs 4200` / `5173`), so StackBlitz's preview opens the app, not the API. If someone lands on port 3000 anyway, it shows a page naming the app's port.
- Angular 21 (standalone, signals, zoneless, `HttpClient` + functional interceptor). React 19 + Vite 7 + StrictMode, plain `fetch` wrapper (`apiFetch`).
- Every API call needs `Authorization: Bearer mk_demo_alice_7f3a9c` (the "logged-in" user). Bodies must be `application/json`. Documented in `server/API.md`, which the README says is correct.
- Delays are fixed on the server, so every bug happens the same way every time. Search is slow for short queries: 1 char 2.4 s, 2 chars 1.8 s, 3 chars 1.2 s, 4 chars 0.6 s, 5+ chars 0.3 s (not stated anywhere the candidate reads).
- Interviewer tools (bottom-right): what the **server** has (cart, saved address, newsletter subscribers) + **Reset demo data**. No request log (it would give the answers away).
- **Candidate README (no tool hints):** five tickets (symptoms only); "for each ticket, reproduce it and explain it before you change any code; then fix as many as you can; think out loud"; "open the app in its own tab"; "type at normal speed"; API is correct. It does **not** mention DevTools, the Network tab or breakpoints.
- **No hint comments in the code:** no comments next to the bugs. Plain doc comments on functions stay.

## The five tickets

| # | Ticket | Root cause (Angular / React) | Network clue | Debugger clue | Fix |
|---|---|---|---|---|---|
| 1 | "Typed `lamp`, got headphones and power banks" | Every keystroke sends a request; every response overwrites the results. `l` comes back last. Angular: `subscribe` per keystroke in `SearchService.search`. React: effect without cleanup in `CatalogPage`. | 4–5 `products?q=` requests; waterfall shows `q=l` finishing last; its response has `"query": "l"`. | Breakpoint in the response callback runs 4–5×; last time `query`/`response.query` is `l` while the input says `lamp`. | Angular `Subject` + `switchMap`. React `AbortController` in cleanup (or `ignore` flag). Old requests show `(canceled)`. |
| 2 | "One click, cart jumps to 2" | Angular: **cold observable subscribed twice** (`request$.subscribe(toast)` + `request$.subscribe(count)` → 2 POSTs; `catalog.page.ts:41` and `:43`). React: **listener added twice** (`window.addEventListener('cart:add')` in `useEffect` with no cleanup; StrictMode mounts twice). | Two `POST /api/cart/items` per click; **Initiator** shows where each came from (Angular two lines; React `client.ts:11`, stack through `onAdd`). | Angular: click handler hit **once**, yet 2 POSTs → step over each `subscribe`. React: `onAdd` (`cart.tsx:27`) hit **twice**; `getEventListeners(window)['cart:add'].length === 2`. | Angular: one subscribe (or `share()`). React: `return () => removeEventListener(...)`. |
| 3 | "Address always says 'check the fields'" | Body sent as **text/plain**. Angular: `http.put(url, JSON.stringify(address))` (string body → text/plain). React: `fetch` with a string body and no `Content-Type`. Express only parses JSON → empty body → 400. | `PUT /api/address` → 400 "street, city and zip are required". **Payload looks right** → the clue is **Request Headers: `Content-Type: text/plain`**. Compare with the cart POST. | `save()` has the right object; the catch-all shows one message for every failure. | Angular: pass the object. React: add `Content-Type: application/json`. |
| 4 | "Every product says 'No reviews yet'" | Token added only if `url.startsWith('/api/')` (Angular `auth.interceptor.ts:7`, React `client.ts:7`). Reviews use a **full URL** (`http://host/api/...`), so no token → 401 → `catch` turns it into "no reviews". | `GET …/reviews` → **401** "Missing or invalid access token"; **no `Authorization` header** (other calls have it). | Breakpoint in the interceptor / `apiFetch`: early-return branch for the reviews call. | Resolve the URL and compare origin + path. |
| 5 | "Newsletter flickers, email in the address bar" | Native form submit: no `preventDefault`. Angular: newsletter component has no `FormsModule`, uses plain `(submit)` (the address form works because `ngSubmit` prevents the default). React: `onSubmit={() => subscribe()}`. Page does `GET /?email=…` and reloads; our POST is cancelled. | Without **Preserve log** the tab is wiped. With it: `POST /api/newsletter (canceled)` + document `/?email=…`. | Event Listener Breakpoints → Control → **submit**, or breakpoint in `subscribe()`. | `event.preventDefault()` (Angular: or `FormsModule` + `ngSubmit`). |

Note: the server usually **does** save the newsletter email even in the buggy version (interviewer tools show it). React only: on load you'll see **two** of each GET (StrictMode). That's harmless noise, but the same mechanism as ticket 2. Great senior signal if they connect them.

## Format (35–40 min)
- 3 min: read tickets, open preview in its own tab.
- ~25 min: tickets **1 and 2 first** (the core), then 1–2 of tickets 3–5. Think out loud. Explain the cause **before** editing.
- ~8 min: fix 1–2 tickets and test the fix; discuss the rest.
- Short on time (15-min round): tickets 1 + 2 only.
- Whether they reach for DevTools on their own is part of the signal (the README doesn't suggest it).

## Scoring (0–3): method over count
**Must (= 2):**
- Reproduces before theorising.
- Uses the Network tab to decide **frontend vs. backend**: status code, payload, request headers, order/timing.
- Sets at least one real **breakpoint** and reads scope or the call stack (not only `console.log`).
- States the root cause before changing code.
- Explains and fixes tickets **1 and 2** correctly.

**For a 3 (all must + one or more):**
- Ticket 1 fixed by **cancelling / ignoring stale** responses and explains why debounce alone isn't enough.
- Ticket 2: uses **Initiator** or the call stack; Angular → explains cold vs. hot observables; React → explains StrictMode and why cleanup is the real fix (not removing StrictMode).
- Ticket 3: spots **Content-Type** by comparing headers with a working request.
- Ticket 4: notices the missing **Authorization** header and fixes the rule (interceptor/apiFetch), not just the one call.
- Ticket 5: turns on **Preserve log** or uses an **event listener breakpoint** unprompted.
- Uses throttling, conditional breakpoints / logpoints, or "Copy as fetch" to test a theory.

**Red flags (cap 0–1):** `console.log` spray with no breakpoints; editing code before reproducing; "fixes" by deleting the `catch` / try-catch; debounce as the race fix; removing `<StrictMode>` to fix ticket 2; changing the server to accept text/plain without asking who should change; can't tell whether a bug is in the frontend or the API.

## Wrong / partial fixes to probe
- Ticket 1 with only debounce → "type with ~400 ms pauses" and it's back. `concatMap` gives the right result but waits for every old request; `mergeMap` changes nothing.
- Ticket 2 by disabling the button / `take(1)` (Angular) → still 2 POSTs. Module-level "already added" flag (React) → hides the missing cleanup.
- Ticket 4 by adding the header by hand in the reviews code → fixes one call, not the rule. Relative URL → OK but the interceptor stays fragile.
- Ticket 5 with `type="button"` → Enter no longer submits.

## Follow-ups (pick 1–2)
1. "How would you have caught ticket 1 before production?" → slow-network testing, tests with delayed mocks.
2. "Why didn't the error show anywhere?" (tickets 3 and 4) → catch-alls that hide errors; logging/monitoring; show real errors.
3. "The token check in ticket 4 tries to keep the token off other hosts. Is that a good idea?" → yes; the way it checks was wrong (string vs. origin); allow-list for future hosts.
4. React: "Does ticket 2 happen in production?" → no (StrictMode is dev only), but the effect is still unsafe.

## Before each candidate
Send the **fork** link (each candidate gets their own copy; a fork is a snapshot, so re-open the link after any repo change). Ask them to open the preview in a new tab and share their screen. Have the solution branch open in your own tab. Click **Reset demo data** if you reuse a project. Right after a push, StackBlitz may serve its cached copy for a few minutes; a link with a commit id (`…/tree/<sha>`) skips the cache.

## Verified (Dec 13–14, headless Chrome, both frameworks)
Candidate branches: `lamp` shows all 12 products (responses arrive `lamp, lam, la, l`); one click → 2 POSTs, badge 2; address PUT sent as text/plain → 400; reviews request has no Authorization → 401 → "No reviews yet"; newsletter → URL `/?email=…`, no message. Solution branches: 2 lamps only; 1 POST, badge 1; address 200 + saved; reviews shown; newsletter 201 + message. No console errors. App port opens before the API on both frameworks. **Not yet checked inside StackBlitz itself.** Open each fork link once before the first interview.
