import { Component, inject, input, output, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { combineLatest, switchMap } from 'rxjs';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, RowClickedEvent } from 'ag-grid-community';
import { gridTheme } from '../core/theme';

/** A read-only grid that loads its rows from an API list endpoint ({ items: [...] }). */
@Component({
  selector: 'app-data-grid',
  imports: [AgGridAngular],
  template: `
    @if (rows(); as rows) {
      @if (rows.length) {
        <ag-grid-angular
          class="grid"
          [style.height.px]="height()"
          [theme]="theme"
          [rowData]="rows"
          [columnDefs]="columns()"
          [defaultColDef]="defaultColDef"
          (rowClicked)="onRowClicked($event)"
        />
      } @else {
        <p class="empty">{{ emptyText() }}</p>
      }
    } @else {
      <p class="empty">Loading…</p>
    }
  `,
})
export class DataGrid<T> {
  private readonly http = inject(HttpClient);

  readonly url = input.required<string>();
  readonly columns = input.required<ColDef<T>[]>();
  readonly height = input(400);
  readonly emptyText = input('Nothing here yet');
  readonly version = input(0);
  // FIX (ticket 4): the caller passes the query params; the grid no longer reads the page URL
  readonly params = input<Record<string, string>>({});
  readonly rowClicked = output<T>();

  protected readonly theme = gridTheme;
  protected readonly defaultColDef: ColDef = { sortable: true, resizable: true, flex: 1, minWidth: 90 };
  protected readonly rows = signal<T[] | null>(null);

  constructor() {
    combineLatest([toObservable(this.url), toObservable(this.version), toObservable(this.params)])
      .pipe(
        switchMap(([url, , params]) => this.http.get<{ items: T[] }>(url, { params })),
        takeUntilDestroyed(),
      )
      .subscribe((res) => this.rows.set(res.items));
  }

  protected onRowClicked(event: RowClickedEvent<T>): void {
    if (event.data) this.rowClicked.emit(event.data);
  }
}
