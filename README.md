> **Interviewer solution.** Fixes are marked `// FIX (ticket N)`. See `SOLUTION.md`. Never send this link to a candidate.

# Rewind — Video & Vinyl

Rewind is a video rental and record shop. This is the staff back office: the **Stock** list, the **Live board** for busy nights, and the **Customers** list with each member's card.

The shop staff sent us five tickets.

## Run it

```bash
npm install
npm start
```

`npm start` runs the app (port 4200) and the shop's API (port 3000) together. On StackBlitz it starts by itself.

Open the app in its own browser tab (on StackBlitz: the "Open in new tab" button above the preview).

## Tickets

1. **"The shop computer gets slower all evening."** Our IT friend says it keeps talking to the server after we close the Live board, and more each time someone opens the Live board again.
2. **"My ticks disappear."** On the Stock page I tick the tapes a customer wants, and a few seconds later my ticks are gone before I can press Rent out.
3. **"Refresh doesn't refresh the chart."** On the Live board, Refresh updates the "Rentals tonight" number, but the chart stays the same. If I go to another page and come back, the chart is right.
4. **"The rental history is empty."** When I find a customer with the search box and open their card, it says "No rentals yet." If I open the same customer without searching, their history is all there.
5. **"New customer card does nothing."** In the Rent out window, the "New customer card" button does nothing. On the Customers page the same button works.

## Your task

For each ticket, **reproduce it and explain it** before you change any code: what is wrong, and where. Then fix as many as you can.

Think out loud. Start with tickets 1 and 2.

## Notes

- The API in `server/` is correct and matches `server/API.md`. You don't need to change it.
- Tables use [AG Grid](https://www.ag-grid.com/angular-data-grid/) and charts use [AG Charts](https://www.ag-grid.com/charts/angular/quick-start/). You may look things up.
- Ignore the "Interviewer tools" button in the corner.
