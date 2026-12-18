import { useEffect, useState } from 'react';
import { errorText, getJson, ignoreAbort, sendJson } from '../core/api';
import { Customer } from '../core/models';
import { useToast } from '../core/toast';
import { useCustomers } from '../customers/customers';
import { useRentOut } from './rent-out';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function price(nights: number): number {
  return nights === 1 ? 3 : nights === 3 ? 5 : 8;
}

export function RentOutDialog() {
  const rentOut = useRentOut();
  const customersState = useCustomers();
  const toast = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [nights, setNights] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isOpen } = rentOut;
  const { version, lastCreated, clearLastCreated } = customersState;

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    setError(null);
    getJson<{ items: Customer[] }>('/api/customers', controller.signal)
      .then((res) => {
        setCustomers(res.items);
        if (lastCreated) {
          setCustomerId(lastCreated.id);
          clearLastCreated();
        }
      })
      .catch(ignoreAbort);
    return () => controller.abort();
  }, [isOpen, version]);

  if (!isOpen) return null;

  const items = rentOut.items;

  const confirm = async () => {
    const customer = customers.find((c) => c.id === customerId);
    setBusy(true);
    try {
      await sendJson('POST', '/api/rentals', { customerId, stockIds: items.map((i) => i.id) });
      setBusy(false);
      rentOut.close();
      setCustomerId('');
      toast.show(`Rented ${items.length} item${items.length === 1 ? '' : 's'} to ${customer?.name ?? 'the customer'}`);
    } catch (err) {
      setBusy(false);
      setError(errorText(err, 'Could not rent out. Try again.'));
    }
  };

  return (
    <>
      <div className="backdrop backdrop-dialog" onClick={rentOut.close}></div>
      <section className="dialog rent-out" role="dialog" aria-modal="true" aria-labelledby="rent-out-title">
        <h2 id="rent-out-title">Rent out</h2>
        <ul className="rent-items">
          {items.map((item) => (
            <li key={item.id}>
              <span>{item.title}</span>
              <span className="muted">{item.kind}</span>
            </li>
          ))}
        </ul>

        <label className="field">
          <span>Customer</span>
          <select className="input" name="customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Choose a customer…</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.phone}
              </option>
            ))}
          </select>
        </label>
        <p className="muted small">
          No card yet?{' '}
          <button className="link" type="button" onClick={customersState.openNewCard}>
            New customer card
          </button>
        </p>

        <label className="field">
          <span>Due back</span>
          <select className="input" name="nights" value={nights} onChange={(e) => setNights(Number(e.target.value))}>
            <option value={1}>Tomorrow (1 night)</option>
            <option value={3}>Monday (3 nights)</option>
            <option value={7}>Next Friday (7 nights)</option>
          </select>
        </label>
        <p className="rent-total">
          {items.length} × {usd.format(price(nights))} = <strong>{usd.format(items.length * price(nights))}</strong>
        </p>

        {error && <p className="error">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-ghost" type="button" onClick={rentOut.close}>
            Cancel
          </button>
          <button className="btn btn-primary" type="button" disabled={!customerId || busy} onClick={confirm}>
            Rent out
          </button>
        </div>
      </section>
    </>
  );
}
