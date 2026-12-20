# Marketly debug: answer key

Dec 14, 2026

NG = Angular. Score the method, not the number of fixes. React: each GET shows twice on page load (StrictMode in dev); not one of the bugs.

## Answers by ticket

| Ticket | Cause | Clue | Right fix | Wrong or partial |
| --- | --- | --- | --- | --- |
| 1. "lamp" shows all | Race: the old `q=l` response lands last | Waterfall: `q=l` finishes last; body `"query":"l"` | Cancel stale requests. NG `switchMap`; React `AbortController` in cleanup | Debounce only; `mergeMap`; `concatMap` (slow) |
| 2. One click, cart 2 | NG: subscribed twice (cold). React: listener with no cleanup, StrictMode runs it twice | Two `POST /cart/items`; Initiator column | NG: one subscribe or `share()`. React: cleanup removes the listener | Disable button; `take(1)`; drop StrictMode |
| 3. Address fails | JSON sent as `text/plain`, API sees an empty body | 400; Payload fine; `Content-Type: text/plain` | NG: pass the object. React: add `Content-Type: application/json` | Change the server; add validation |
| 4. No reviews | Full URL fails `startsWith('/api/')`: no token, 401, catch shows empty | 401; no `Authorization` header | Check origin and path with `new URL()` | Header by hand; remove the check; remove the catch only |
| 5. Newsletter flickers | No `preventDefault()`: native submit reloads, POST cancelled | `?email=` in URL; Preserve log: POST (canceled) | `event.preventDefault()` (NG: or `ngSubmit`) | `type="button"`; remove the form; React `return false` |

## Scoring

- **2:** reproduces first; uses status, payload, headers and timing to say API or app; reads values at a breakpoint; names the cause before editing; fixes tickets 1 and 2.
- **3:** a 2 plus two of: Initiator, conditional breakpoint, Preserve log, submit breakpoint, throttling, comparing with a working request, fixing the rule.
- **Cap at 1:** edits before reproducing; only `console.log`; deletes a catch; debounce for the race; removes StrictMode. Each hint −½, two max.
