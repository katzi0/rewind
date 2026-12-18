import { Component, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, startWith, switchMap } from 'rxjs';
import { AgGridAngular } from 'ag-grid-angular';
import { ColumnMovedEvent, GetRowIdParams, GridReadyEvent, RowSelectionOptions, SelectionChangedEvent } from 'ag-grid-community';
import { ConfigService } from '../core/config.service';
import { StockItem } from '../core/models';
import { gridTheme } from '../core/theme';
import { RentOutService } from '../rentals/rent-out.service';
import { stockColumns } from './stock-columns';
import { loadColumnOrder, saveColumnOrder } from './column-order';

@Component({
  selector: 'app-stock-page',
  imports: [AgGridAngular, FormsModule],
  template: `
    <section class="page-head">
      <div>
        <h1>Stock</h1>
        <p class="muted">Tapes and records in the shop. Tick what the customer wants, then Rent out.</p>
      </div>
      <div class="head-actions">
        <input class="input" type="search" placeholder="Filter titles…" [(ngModel)]="filter" aria-label="Filter titles" />
        <button class="btn btn-primary" type="button" [disabled]="!selected().length" (click)="rentOut()">
          Rent out ({{ selected().length }})
        </button>
      </div>
    </section>

    <ag-grid-angular
      class="grid"
      style="height: 560px"
      [theme]="theme"
      [rowData]="rows()"
      [columnDefs]="columnDefs()"
      [rowSelection]="rowSelection"
      [getRowId]="getRowId"
      [maintainColumnOrder]="true"
      [quickFilterText]="filter()"
      (gridReady)="onGridReady($event)"
      (columnMoved)="onColumnMoved($event)"
      (selectionChanged)="onSelectionChanged($event)"
    />
  `,
})
export class StockPage {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ConfigService);
  private readonly rentOutService = inject(RentOutService);

  protected readonly theme = gridTheme;
  protected readonly rows = signal<StockItem[]>([]);
  protected readonly selected = signal<StockItem[]>([]);
  protected readonly filter = signal('');
  protected readonly columnDefs = signal(stockColumns(null));
  // FIX (ticket 2): give each row a stable id, so a new list from the server updates rows instead of replacing them
  protected readonly getRowId = (params: GetRowIdParams<StockItem>) => params.data.id;
  // FIX (ticket 6): [maintainColumnOrder] keeps the saved order when the config replaces the column definitions
  protected readonly rowSelection: RowSelectionOptions = {
    mode: 'multiRow',
    checkboxes: (p) => (p.data?.inStock ?? 0) > 0,
    isRowSelectable: (node) => (node.data?.inStock ?? 0) > 0,
    headerCheckbox: false,
    enableClickSelection: true,
  };

  constructor() {
    interval(5000)
      .pipe(
        startWith(0),
        switchMap(() => this.http.get<{ items: StockItem[] }>('/api/stock')),
        takeUntilDestroyed(),
      )
      .subscribe((res) => this.rows.set(res.items));

    effect(() => {
      const config = this.config.config();
      if (config) this.columnDefs.set(stockColumns(config));
    });
  }

  protected onGridReady(event: GridReadyEvent<StockItem>): void {
    const saved = loadColumnOrder();
    if (saved) event.api.applyColumnState({ state: saved, applyOrder: true });
  }

  protected onColumnMoved(event: ColumnMovedEvent<StockItem>): void {
    if (event.finished) saveColumnOrder(event.api.getColumnState());
  }

  protected onSelectionChanged(event: SelectionChangedEvent<StockItem>): void {
    this.selected.set(event.api.getSelectedRows());
  }

  protected rentOut(): void {
    this.rentOutService.open(this.selected());
  }
}
