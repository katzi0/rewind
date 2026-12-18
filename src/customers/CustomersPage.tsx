import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ColDef } from 'ag-grid-community';
import { useConfig } from '../core/config';
import { Customer } from '../core/models';
import { DataGrid } from '../shared/DataGrid';
import { CustomerCard } from './CustomerCard';
import { useCustomers } from './customers';

export function CustomersPage() {
  const config = useConfig();
  const customers = useCustomers();
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState<Customer | null>(null);
  const query = searchParams.get('q') ?? '';
  // FIX (ticket 4): only the customer list is filtered by the search
  const listParams = useMemo((): Record<string, string> => (query ? { q: query } : {}), [query]);

  const columns = useMemo<ColDef<Customer>[]>(() => {
    const columns: ColDef<Customer>[] = [
      { field: 'name', headerName: 'Name', flex: 2 },
      { field: 'phone', headerName: 'Phone' },
      { field: 'memberSince', headerName: 'Member since' },
    ];
    if (config?.features.lateFees) {
      const currency = config.currency;
      columns.push({ field: 'lateFee', headerName: 'Late fee', valueFormatter: (p) => (p.value ? `${currency}${p.value.toFixed(2)}` : '—') });
    }
    return columns;
  }, [config]);

  const search = (value: string) => {
    const q = value.trim();
    setSearchParams(q ? { q } : {}, { replace: true });
  };

  const onSaved = (customer: Customer) => {
    setOpen(customer);
    customers.changed();
  };

  return (
    <>
      <title>Customers · Rewind</title>
      <section className="page-head">
        <div>
          <h1>Customers</h1>
          <p className="muted">Members of the shop. Click a row to open the customer's card.</p>
        </div>
        <div className="head-actions">
          <input
            className="input"
            type="search"
            placeholder="Search name or phone…"
            aria-label="Search customers"
            defaultValue={query}
            onChange={(e) => search(e.target.value)}
          />
          <button className="btn btn-primary" type="button" onClick={customers.openNewCard}>
            New customer card
          </button>
        </div>
      </section>

      <DataGrid<Customer>
        url="/api/customers"
        params={listParams}
        columns={columns}
        height={420}
        version={customers.version}
        emptyText="No customers match."
        onRowClicked={setOpen}
      />

      {open && <CustomerCard customer={open} onClose={() => setOpen(null)} onSaved={onSaved} />}
    </>
  );
}
