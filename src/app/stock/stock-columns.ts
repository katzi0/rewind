import { ColDef } from 'ag-grid-community';
import { ShopConfig, StockItem } from '../core/models';

const DEFAULT_LABELS: ShopConfig['stockColumns'] = {
  title: 'Title', kind: 'Format', by: 'By', year: 'Year', inStock: 'In', out: 'Out', overdue: 'Overdue',
};

export function stockColumns(config: ShopConfig | null): ColDef<StockItem>[] {
  const labels = config?.stockColumns ?? DEFAULT_LABELS;
  const suppressMovable = !config?.features.stockColumnOrder;
  return [
    { colId: 'title', field: 'title', headerName: labels.title, flex: 2, minWidth: 220, suppressMovable },
    { colId: 'kind', field: 'kind', headerName: labels.kind, width: 130, suppressMovable },
    { colId: 'by', field: 'by', headerName: labels.by, flex: 1.4, minWidth: 170, suppressMovable },
    { colId: 'year', field: 'year', headerName: labels.year, width: 90, suppressMovable },
    { colId: 'inStock', field: 'inStock', headerName: labels.inStock, width: 80, suppressMovable },
    { colId: 'out', field: 'out', headerName: labels.out, width: 80, suppressMovable },
    {
      colId: 'overdue',
      field: 'overdue',
      headerName: labels.overdue,
      width: 105,
      suppressMovable,
      cellClass: (p) => (p.value > 0 ? 'cell-overdue' : ''),
    },
  ];
}
