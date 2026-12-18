# Rewind API

The app's dev server forwards `/api/*` to this API (port 3000). All bodies are JSON.

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/config` | Shop settings: `shopName`, `currency`, `stockColumns` (column labels for the Stock table), `features` (which optional parts of the app are switched on). |
| GET | `/api/stock` | `{ items }`: every tape and record, with `inStock`, `out` and `overdue` copies. Copies change as customers return tapes. |
| POST | `/api/rentals` | Body `{ customerId, stockIds }`. Rents one copy of each item to the customer. `201`, or `400` / `409` with `{ error }`. |
| GET | `/api/live/rentals` | The latest events at the counter (`events`) and `tapesOut`. |
| GET | `/api/stats/tonight` | `{ total, hours }`: rentals tonight, by hour. |
| GET | `/api/stats/top` | Top selling records this month: `albums` (newest release first) and `sales` (`{ stockId, sold }`, best seller first). |
| GET | `/api/customers?q=` | `{ items }`: customers. `q` (optional) matches name or phone. |
| POST | `/api/customers` | Body `{ name, phone }`. Creates a customer card. `201` with the customer. |
| PATCH | `/api/customers/:id` | Body with any of `{ phone, lateFee }`. Updates only the fields sent. `lateFee` is a number, `0` or more. |
| GET | `/api/customers/:id/rentals?q=` | `{ items }`: the customer's rental history, newest first. `q` (optional) matches the title. |

`/api/dev/*` is for the interviewer tools.
