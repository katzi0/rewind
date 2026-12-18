// Mock API for Rewind — Video & Vinyl.
// It behaves as documented in API.md. Candidates don't need to change anything in this folder.

import express from 'express';
import http from 'node:http';

const PORT = 3000;
// The app's dev server port (4200 Angular, 5173 Vite), passed by `npm run api`.
// The API waits for it, so StackBlitz's preview opens the app and not the API.
const WEB_PORT = Number(process.argv[2]) || 0;

// ---------------------------------------------------------------------------
// Seed data (titles and names only)
// ---------------------------------------------------------------------------
const STOCK = [
  { id: 's-01', kind: 'VHS film', title: 'Back to the Future', by: 'Robert Zemeckis', year: 1985, copies: 6, out: 4, overdue: 1 },
  { id: 's-02', kind: 'VHS film', title: 'Ghostbusters', by: 'Ivan Reitman', year: 1984, copies: 5, out: 3, overdue: 0 },
  { id: 's-03', kind: 'VHS film', title: 'The Terminator', by: 'James Cameron', year: 1984, copies: 4, out: 2, overdue: 1 },
  { id: 's-04', kind: 'VHS film', title: 'The Princess Bride', by: 'Rob Reiner', year: 1987, copies: 3, out: 1, overdue: 0 },
  { id: 's-05', kind: 'VHS film', title: 'Top Gun', by: 'Tony Scott', year: 1986, copies: 5, out: 4, overdue: 2 },
  { id: 's-06', kind: 'VHS film', title: 'Die Hard', by: 'John McTiernan', year: 1988, copies: 4, out: 3, overdue: 0 },
  { id: 's-07', kind: 'VHS film', title: 'E.T. the Extra-Terrestrial', by: 'Steven Spielberg', year: 1982, copies: 3, out: 1, overdue: 0 },
  { id: 's-08', kind: 'VHS film', title: 'Jurassic Park', by: 'Steven Spielberg', year: 1993, copies: 8, out: 7, overdue: 3 },
  { id: 's-09', kind: 'VHS film', title: 'The Breakfast Club', by: 'John Hughes', year: 1985, copies: 3, out: 0, overdue: 0 },
  { id: 's-10', kind: 'VHS film', title: 'Raiders of the Lost Ark', by: 'Steven Spielberg', year: 1981, copies: 4, out: 2, overdue: 1 },
  { id: 's-11', kind: 'VHS series', title: 'Twin Peaks, Season 1', by: 'David Lynch & Mark Frost', year: 1990, copies: 2, out: 2, overdue: 1 },
  { id: 's-12', kind: 'VHS series', title: 'The X-Files, Season 1', by: 'Chris Carter', year: 1993, copies: 3, out: 2, overdue: 0 },
  { id: 's-13', kind: 'VHS series', title: 'The Simpsons, Season 1', by: 'Matt Groening', year: 1989, copies: 3, out: 1, overdue: 0 },
  { id: 's-14', kind: 'VHS series', title: 'Seinfeld, Season 1', by: 'Larry David & Jerry Seinfeld', year: 1989, copies: 2, out: 0, overdue: 0 },
  { id: 's-15', kind: 'VHS series', title: 'Knight Rider, Season 1', by: 'Glen A. Larson', year: 1982, copies: 2, out: 1, overdue: 1 },
  { id: 's-16', kind: 'Vinyl', title: 'A Night at the Opera', by: 'Queen', year: 1975, copies: 4, out: 0, overdue: 0 },
  { id: 's-17', kind: 'Vinyl', title: 'Nevermind', by: 'Nirvana', year: 1991, copies: 5, out: 0, overdue: 0 },
  { id: 's-18', kind: 'Vinyl', title: 'Thriller', by: 'Michael Jackson', year: 1982, copies: 6, out: 0, overdue: 0 },
  { id: 's-19', kind: 'Vinyl', title: 'Appetite for Destruction', by: "Guns N' Roses", year: 1987, copies: 3, out: 0, overdue: 0 },
  { id: 's-20', kind: 'Vinyl', title: 'Master of Puppets', by: 'Metallica', year: 1986, copies: 3, out: 0, overdue: 0 },
  { id: 's-21', kind: 'Cassette', title: 'Like a Virgin', by: 'Madonna', year: 1984, copies: 4, out: 0, overdue: 0 },
  { id: 's-22', kind: 'Cassette', title: 'Purple Rain', by: 'Prince and The Revolution', year: 1984, copies: 3, out: 0, overdue: 0 },
  { id: 's-23', kind: 'Cassette', title: 'Slippery When Wet', by: 'Bon Jovi', year: 1986, copies: 4, out: 0, overdue: 0 },
  { id: 's-24', kind: 'Cassette', title: 'Hysteria', by: 'Def Leppard', year: 1987, copies: 3, out: 0, overdue: 0 },
];

const CUSTOMERS = [
  { id: 'c-01', name: 'Dana Levi', phone: '03-555-0142', memberSince: '1986', lateFee: 0 },
  { id: 'c-02', name: 'Tom Becker', phone: '03-555-0178', memberSince: '1988', lateFee: 4.5 },
  { id: 'c-03', name: 'Maya Cohen', phone: '03-555-0110', memberSince: '1985', lateFee: 0 },
  { id: 'c-04', name: 'Eli Shapiro', phone: '03-555-0193', memberSince: '1990', lateFee: 2 },
  { id: 'c-05', name: 'Ruth Adler', phone: '03-555-0127', memberSince: '1987', lateFee: 0 },
  { id: 'c-06', name: 'Avi Golan', phone: '03-555-0161', memberSince: '1991', lateFee: 7 },
  { id: 'c-07', name: 'Lior Ben-David', phone: '03-555-0185', memberSince: '1989', lateFee: 0 },
  { id: 'c-08', name: 'Sarah Klein', phone: '03-555-0136', memberSince: '1992', lateFee: 1.5 },
];

const HISTORY = {
  'c-01': [['Fri 03 Dec', 's-01'], ['Sat 27 Nov', 's-11'], ['Fri 19 Nov', 's-04'], ['Sat 06 Nov', 's-13']],
  'c-02': [['Thu 02 Dec', 's-05'], ['Fri 26 Nov', 's-06'], ['Fri 12 Nov', 's-03']],
  'c-03': [['Wed 01 Dec', 's-12'], ['Fri 26 Nov', 's-08'], ['Sun 21 Nov', 's-07'], ['Fri 05 Nov', 's-09'], ['Sat 30 Oct', 's-02']],
  'c-04': [['Fri 03 Dec', 's-08'], ['Fri 19 Nov', 's-10']],
  'c-05': [['Sat 27 Nov', 's-14'], ['Sat 13 Nov', 's-04']],
  'c-06': [['Mon 29 Nov', 's-05'], ['Fri 12 Nov', 's-15'], ['Fri 29 Oct', 's-01']],
  'c-07': [['Thu 02 Dec', 's-02'], ['Sat 20 Nov', 's-12']],
  'c-08': [['Fri 26 Nov', 's-11'], ['Fri 05 Nov', 's-07'], ['Sat 23 Oct', 's-09']],
};

// Record sales this month (stock ids), highest first.
const SALES = [['s-16', 41], ['s-18', 37], ['s-19', 29], ['s-17', 24], ['s-20', 18]];

const TONIGHT = [
  ['17:00', 6], ['18:00', 9], ['19:00', 14], ['20:00', 17], ['21:00', 8], ['22:00', 0],
];

// ---------------------------------------------------------------------------
// In-memory state
// ---------------------------------------------------------------------------
let state = freshState();

function freshState() {
  return {
    stock: STOCK.map((s) => ({ ...s })),
    customers: CUSTOMERS.map((c) => ({ ...c })),
    history: Object.fromEntries(Object.entries(HISTORY).map(([id, rows]) => [id, rows.map(([date, stockId]) => ({ date, stockId }))])),
    nextCustomer: CUSTOMERS.length + 1,
    stockCalls: 0,
    tonightCalls: 0,
    liveCalls: [], // timestamps, for the interviewer panel
    feed: [],
    extras: { 6: false, 7: false, 8: false },
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const stockView = (s) => ({ id: s.id, kind: s.kind, title: s.title, by: s.by, year: s.year, inStock: s.copies - s.out, out: s.out, overdue: s.overdue });
const findStock = (id) => state.stock.find((s) => s.id === id);

// A tape comes back now and then (the counter is busy on a Friday night).
function simulateReturn() {
  state.stockCalls += 1;
  const rented = state.stock.filter((s) => s.out > 0 && s.kind.startsWith('VHS'));
  if (!rented.length) return;
  const item = rented[(state.stockCalls * 7) % rented.length];
  item.out -= 1;
  if (item.overdue > item.out) item.overdue = item.out;
}

const FEED_NAMES = ['Dana Levi', 'Tom Becker', 'Maya Cohen', 'Eli Shapiro', 'Ruth Adler', 'Avi Golan', 'Lior Ben-David', 'Sarah Klein'];

function nextFeedEvent(n) {
  const minute = 20 * 60 + 30 + n; // from 20:30, one event a minute
  const time = `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
  const films = state.stock.filter((s) => s.kind.startsWith('VHS'));
  const item = films[(n * 5) % films.length];
  const name = FEED_NAMES[(n * 3) % FEED_NAMES.length];
  const verb = n % 3 === 0 ? 'returned' : 'rented';
  return { id: n, time, text: `${name} ${verb} ${item.title}` };
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const app = express();
app.use(express.json());

// --- interviewer tools ---------------------------------------------------------
app.get('/api/dev/state', (req, res) => {
  const now = Date.now();
  res.json({
    liveCallsLast10s: state.liveCalls.filter((t) => now - t <= 10_000).length,
    tapesOut: state.stock.reduce((n, s) => n + s.out, 0),
    customers: state.customers.map((c) => ({ name: c.name, lateFee: c.lateFee })),
    extras: state.extras,
  });
});
app.put('/api/dev/extras', (req, res) => {
  for (const key of ['6', '7', '8']) {
    if (typeof req.body?.[key] === 'boolean') state.extras[key] = req.body[key];
  }
  res.json({ extras: state.extras });
});
app.post('/api/dev/reset', (req, res) => {
  const extras = state.extras;
  state = freshState();
  state.extras = extras;
  res.json({ ok: true });
});

// --- shop API ----------------------------------------------------------------------
const api = express.Router();

api.get('/config', async (req, res) => {
  await sleep(500);
  res.json({
    shopName: 'Rewind — Video & Vinyl',
    currency: '$',
    stockColumns: { title: 'Title', kind: 'Format', by: 'By', year: 'Year', inStock: 'In', out: 'Out', overdue: 'Overdue' },
    features: { stockColumnOrder: state.extras[6], topSellers: state.extras[7], lateFees: state.extras[8] },
  });
});

api.get('/stock', async (req, res) => {
  await sleep(200);
  simulateReturn();
  res.json({ items: state.stock.map(stockView) });
});

api.post('/rentals', async (req, res) => {
  await sleep(300);
  const { customerId, stockIds } = req.body ?? {};
  const customer = state.customers.find((c) => c.id === customerId);
  if (!customer) return res.status(400).json({ error: 'customerId is required' });
  if (!Array.isArray(stockIds) || !stockIds.length) return res.status(400).json({ error: 'stockIds must be a non-empty array' });
  const items = stockIds.map(findStock);
  if (items.some((s) => !s)) return res.status(400).json({ error: 'Unknown stock id' });
  const missing = items.find((s) => s.copies - s.out < 1);
  if (missing) return res.status(409).json({ error: `No copies of ${missing.title} in stock` });
  for (const s of items) s.out += 1;
  state.history[customer.id] ??= [];
  state.history[customer.id].unshift(...items.map((s) => ({ date: 'Fri 10 Dec', stockId: s.id })));
  res.status(201).json({ customerId: customer.id, rented: items.map(stockView) });
});

api.get('/live/rentals', async (req, res) => {
  await sleep(150);
  const now = Date.now();
  state.liveCalls = state.liveCalls.filter((t) => now - t <= 60_000);
  state.liveCalls.push(now);
  const n = state.feed.length;
  state.feed.unshift(nextFeedEvent(n));
  res.json({ events: state.feed.slice(0, 6), tapesOut: state.stock.reduce((sum, s) => sum + s.out, 0) });
});

api.get('/stats/tonight', async (req, res) => {
  await sleep(300);
  state.tonightCalls += 1;
  const hours = TONIGHT.map(([hour, rentals], i) => ({
    hour,
    rentals: i === 4 ? rentals + 3 * state.tonightCalls : i === 5 ? state.tonightCalls * 2 : rentals,
  }));
  res.json({ total: hours.reduce((n, h) => n + h.rentals, 0), hours });
});

api.get('/stats/top', async (req, res) => {
  await sleep(250);
  const albums = SALES.map(([id]) => findStock(id))
    .sort((a, b) => b.year - a.year)
    .map((s) => ({ id: s.id, artist: s.by, title: s.title, year: s.year }));
  const sales = SALES.map(([stockId, sold]) => ({ stockId, sold }));
  res.json({ month: 'December', albums, sales });
});

api.get('/customers', async (req, res) => {
  await sleep(200);
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const items = q ? state.customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)) : state.customers;
  res.json({ items });
});

api.post('/customers', async (req, res) => {
  await sleep(300);
  const { name, phone } = req.body ?? {};
  if (![name, phone].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ error: 'name and phone are required' });
  }
  const customer = { id: `c-${String(state.nextCustomer++).padStart(2, '0')}`, name: name.trim(), phone: phone.trim(), memberSince: '1993', lateFee: 0 };
  state.customers.push(customer);
  res.status(201).json(customer);
});

api.patch('/customers/:id', async (req, res) => {
  await sleep(250);
  const customer = state.customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Unknown customer' });
  const { phone, lateFee } = req.body ?? {};
  if (phone !== undefined) {
    if (typeof phone !== 'string' || !phone.trim()) return res.status(400).json({ error: 'phone must be a non-empty string' });
    customer.phone = phone.trim();
  }
  if (lateFee !== undefined) {
    const fee = lateFee === null ? 0 : lateFee;
    if (typeof fee !== 'number' || fee < 0) return res.status(400).json({ error: 'lateFee must be a number, 0 or more' });
    customer.lateFee = fee;
  }
  res.json(customer);
});

api.get('/customers/:id/rentals', async (req, res) => {
  await sleep(250);
  if (!state.customers.some((c) => c.id === req.params.id)) return res.status(404).json({ error: 'Unknown customer' });
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const items = (state.history[req.params.id] ?? [])
    .map((r) => {
      const s = findStock(r.stockId);
      return { date: r.date, title: s.title, kind: s.kind };
    })
    .filter((r) => !q || r.title.toLowerCase().includes(q));
  res.json({ items });
});

app.use('/api', api);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Someone opened the API's port in the browser: point them to the app.
app.get('/', (req, res) => {
  res.type('html').send(
    `<p style="font: 16px system-ui; margin: 40px">This is the Rewind mock API (port ${PORT}). ` +
      `The app runs on port ${WEB_PORT || 'of the dev server'}: choose that port in the preview's port menu.</p>`,
  );
});

startWhenAppIsUp();

async function startWhenAppIsUp() {
  if (WEB_PORT) {
    const deadline = Date.now() + 180_000;
    while (Date.now() < deadline && !(await isListening(WEB_PORT))) await sleep(500);
  }
  app.listen(PORT, () => console.log(`Mock API listening on http://localhost:${PORT}`));
}

function isListening(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: 'localhost', port, path: '/', timeout: 1000 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(false));
  });
}
