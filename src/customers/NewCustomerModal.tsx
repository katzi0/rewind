import { useState, type FormEvent } from 'react';
import { errorText, sendJson } from '../core/api';
import { Customer } from '../core/models';
import { useToast } from '../core/toast';
import { useCustomers } from './customers';

export function NewCustomerModal() {
  const customers = useCustomers();
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!customers.newCardOpen) return null;

  const close = () => {
    setName('');
    setPhone('');
    setError(null);
    customers.closeNewCard();
  };

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const customer = await sendJson<Customer>('POST', '/api/customers', { name, phone });
      setBusy(false);
      customers.created(customer);
      toast.show(`Card created for ${customer.name}`);
      close();
    } catch (err) {
      setBusy(false);
      setError(errorText(err, 'Could not create the card.'));
    }
  };

  return (
    <>
      <div className="backdrop backdrop-modal" onClick={close}></div>
      <section className="dialog new-customer" role="dialog" aria-modal="true" aria-labelledby="new-customer-title">
        <h2 id="new-customer-title">New customer card</h2>
        <form onSubmit={create}>
          <label className="field">
            <span>Name</span>
            <input className="input" name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </label>
          <label className="field">
            <span>Phone</span>
            <input className="input" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="off" />
          </label>
          {error && <p className="error">{error}</p>}
          <div className="dialog-actions">
            <button className="btn btn-ghost" type="button" onClick={close}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Create card
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
