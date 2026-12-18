import { useEffect, useState } from 'react';
import { ColDef } from 'ag-grid-community';
import { errorText, sendJson } from '../core/api';
import { useConfig } from '../core/config';
import { Customer, Rental } from '../core/models';
import { useToast } from '../core/toast';
import { compact } from '../shared/compact';
import { DataGrid } from '../shared/DataGrid';

const historyColumns: ColDef<Rental>[] = [
  { field: 'date', headerName: 'Date', maxWidth: 130 },
  { field: 'title', headerName: 'Title', flex: 2 },
  { field: 'kind', headerName: 'Format', maxWidth: 140 },
];

interface CustomerCardProps {
  customer: Customer;
  onClose: () => void;
  onSaved: (customer: Customer) => void;
}

export function CustomerCard({ customer, onClose, onSaved }: CustomerCardProps) {
  const config = useConfig();
  const toast = useToast();
  const [phone, setPhone] = useState(customer.phone);
  const [lateFee, setLateFee] = useState<number | null>(customer.lateFee);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPhone(customer.phone);
    setLateFee(customer.lateFee);
  }, [customer]);

  const save = async () => {
    const changes = compact({
      phone: phone !== customer.phone ? phone : undefined,
      lateFee: lateFee !== customer.lateFee ? lateFee : undefined,
    });
    if (Object.keys(changes).length === 0) {
      toast.show('Saved');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const saved = await sendJson<Customer>('PATCH', `/api/customers/${customer.id}`, changes);
      setBusy(false);
      toast.show('Saved');
      onSaved(saved);
    } catch (err) {
      setBusy(false);
      setError(errorText(err, 'Could not save.'));
    }
  };

  return (
    <>
      <div className="backdrop backdrop-modal" onClick={onClose}></div>
      <section className="dialog customer-card" role="dialog" aria-modal="true" aria-labelledby="card-title">
        <header className="card-head">
          <div>
            <h2 id="card-title">{customer.name}</h2>
            <p className="muted small">
              Member since {customer.memberSince} · card {customer.id}
            </p>
          </div>
          <button className="btn btn-ghost" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="card-fields">
          <label className="field">
            <span>Phone</span>
            <input className="input" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          {config?.features.lateFees && (
            <label className="field">
              <span>Late fee ({config.currency})</span>
              <input
                className="input"
                name="lateFee"
                type="number"
                min="0"
                step="0.5"
                value={lateFee ?? ''}
                onChange={(e) => setLateFee(e.target.value === '' ? null : Number(e.target.value))}
              />
            </label>
          )}
          <button className="btn btn-primary" type="button" disabled={busy} onClick={save}>
            Save
          </button>
        </div>
        {error && <p className="error">{error}</p>}

        <h3>Rental history</h3>
        <DataGrid<Rental> url={`/api/customers/${customer.id}/rentals`} columns={historyColumns} height={230} emptyText="No rentals yet." />
      </section>
    </>
  );
}
