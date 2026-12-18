import { useEffect, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, RowClickedEvent } from 'ag-grid-community';
import { getJson, ignoreAbort } from '../core/api';
import { gridTheme } from '../core/theme';

const defaultColDef: ColDef = { sortable: true, resizable: true, flex: 1, minWidth: 90 };

interface DataGridProps<T> {
  url: string;
  columns: ColDef<T>[];
  height?: number;
  emptyText?: string;
  version?: number;
  // FIX (ticket 4): the caller passes the query params; the grid no longer reads the page URL
  params?: Record<string, string>;
  onRowClicked?: (row: T) => void;
}

/** A read-only grid that loads its rows from an API list endpoint ({ items: [...] }). */
export function DataGrid<T>({ url, columns, height = 400, emptyText = 'Nothing here yet', version = 0, params, onRowClicked }: DataGridProps<T>) {
  const [rows, setRows] = useState<T[] | null>(null);
  const query = new URLSearchParams(params).toString(); // FIX (ticket 4)

  useEffect(() => {
    const controller = new AbortController();
    getJson<{ items: T[] }>(query ? `${url}?${query}` : url, controller.signal)
      .then((res) => setRows(res.items))
      .catch(ignoreAbort);
    return () => controller.abort();
  }, [url, version, query]);

  if (rows === null) return <p className="empty">Loading…</p>;
  if (!rows.length) return <p className="empty">{emptyText}</p>;

  return (
    <AgGridReact<T>
      className="grid"
      containerStyle={{ height }}
      theme={gridTheme}
      rowData={rows}
      columnDefs={columns}
      defaultColDef={defaultColDef}
      onRowClicked={(event: RowClickedEvent<T>) => {
        if (event.data) onRowClicked?.(event.data);
      }}
    />
  );
}
