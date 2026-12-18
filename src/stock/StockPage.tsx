import { useEffect, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColumnMovedEvent, GetRowIdParams, GridReadyEvent, RowSelectionOptions, SelectionChangedEvent } from 'ag-grid-community';
import { getJson, ignoreAbort } from '../core/api';
import { useConfig } from '../core/config';
import { StockItem } from '../core/models';
import { gridTheme } from '../core/theme';
import { useRentOut } from '../rentals/rent-out';
import { stockColumns } from './stock-columns';
import { loadColumnOrder, saveColumnOrder } from './column-order';

const rowSelection: RowSelectionOptions<StockItem> = {
  mode: 'multiRow',
  checkboxes: (p) => (p.data?.inStock ?? 0) > 0,
  isRowSelectable: (node) => (node.data?.inStock ?? 0) > 0,
  headerCheckbox: false,
  enableClickSelection: true,
};

// FIX (ticket 2): give each row a stable id, so a new list from the server updates rows instead of replacing them
const getRowId = (params: GetRowIdParams<StockItem>) => params.data.id;

export function StockPage() {
  const config = useConfig();
  const rentOut = useRentOut();
  const [rows, setRows] = useState<StockItem[]>([]);
  const [selected, setSelected] = useState<StockItem[]>([]);
  const [filter, setFilter] = useState('');
  const [columnDefs, setColumnDefs] = useState(() => stockColumns(null));

  useEffect(() => {
    const controller = new AbortController();
    const load = () =>
      getJson<{ items: StockItem[] }>('/api/stock', controller.signal)
        .then((res) => setRows(res.items))
        .catch(ignoreAbort);
    load();
    const id = setInterval(load, 5000);
    return () => {
      clearInterval(id);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (config) setColumnDefs(stockColumns(config));
  }, [config]);

  const onGridReady = (event: GridReadyEvent<StockItem>) => {
    const saved = loadColumnOrder();
    if (saved) event.api.applyColumnState({ state: saved, applyOrder: true });
  };

  const onColumnMoved = (event: ColumnMovedEvent<StockItem>) => {
    if (event.finished) saveColumnOrder(event.api.getColumnState());
  };

  const onSelectionChanged = (event: SelectionChangedEvent<StockItem>) => {
    setSelected(event.api.getSelectedRows());
  };

  return (
    <>
      <title>Stock · Rewind</title>
      <section className="page-head">
        <div>
          <h1>Stock</h1>
          <p className="muted">Tapes and records in the shop. Tick what the customer wants, then Rent out.</p>
        </div>
        <div className="head-actions">
          <input
            className="input"
            type="search"
            placeholder="Filter titles…"
            aria-label="Filter titles"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button className="btn btn-primary" type="button" disabled={!selected.length} onClick={() => rentOut.open(selected)}>
            Rent out ({selected.length})
          </button>
        </div>
      </section>

      {/* FIX (ticket 2): getRowId. FIX (ticket 6): maintainColumnOrder keeps the saved order when the config replaces the column definitions */}
      <AgGridReact<StockItem>
        className="grid"
        containerStyle={{ height: 560 }}
        theme={gridTheme}
        rowData={rows}
        columnDefs={columnDefs}
        rowSelection={rowSelection}
        getRowId={getRowId}
        maintainColumnOrder
        quickFilterText={filter}
        onGridReady={onGridReady}
        onColumnMoved={onColumnMoved}
        onSelectionChanged={onSelectionChanged}
      />
    </>
  );
}
