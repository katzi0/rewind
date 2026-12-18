import { ColumnState } from 'ag-grid-community';

const KEY = 'rewind.stockColumns';

export function loadColumnOrder(): ColumnState[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ColumnState[]) : null;
  } catch {
    return null;
  }
}

export function saveColumnOrder(state: ColumnState[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state.map(({ colId }) => ({ colId }))));
  } catch {
    // storage full or blocked: the order just isn't remembered
  }
}
