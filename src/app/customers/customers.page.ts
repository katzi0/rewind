import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ColDef } from 'ag-grid-community';
import { ConfigService } from '../core/config.service';
import { Customer } from '../core/models';
import { DataGrid } from '../shared/data-grid';
import { CustomerCard } from './customer-card';
import { CustomersService } from './customers.service';

@Component({
  selector: 'app-customers-page',
  imports: [DataGrid, CustomerCard],
  template: `
    <section class="page-head">
      <div>
        <h1>Customers</h1>
        <p class="muted">Members of the shop. Click a row to open the customer's card.</p>
      </div>
      <div class="head-actions">
        <input
          class="input"
          type="search"
          placeholder="Search name or phone…"
          aria-label="Search customers"
          [value]="query()"
          (input)="search($any($event.target).value)"
        />
        <button class="btn btn-primary" type="button" (click)="customers.openNewCard()">New customer card</button>
      </div>
    </section>

    <app-data-grid
      url="/api/customers"
      [params]="listParams()"
      [columns]="columns()"
      [height]="420"
      [version]="customers.version()"
      emptyText="No customers match."
      (rowClicked)="open.set($event)"
    />

    @if (open(); as customer) {
      <app-customer-card [customer]="customer" (closed)="open.set(null)" (saved)="onSaved($event)" />
    }
  `,
})
export class CustomersPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly config = inject(ConfigService);
  protected readonly customers = inject(CustomersService);

  protected readonly query = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('q') ?? '')), { initialValue: '' });
  protected readonly open = signal<Customer | null>(null);
  // FIX (ticket 4): only the customer list is filtered by the search
  protected readonly listParams = computed((): Record<string, string> => {
    const q = this.query();
    return q ? { q } : {};
  });
  protected readonly columns = computed<ColDef<Customer>[]>(() => {
    const columns: ColDef<Customer>[] = [
      { field: 'name', headerName: 'Name', flex: 2 },
      { field: 'phone', headerName: 'Phone' },
      { field: 'memberSince', headerName: 'Member since' },
    ];
    if (this.config.features().lateFees) {
      const currency = this.config.config()?.currency ?? '$';
      columns.push({ field: 'lateFee', headerName: 'Late fee', valueFormatter: (p) => (p.value ? `${currency}${p.value.toFixed(2)}` : '—') });
    }
    return columns;
  });

  protected search(value: string): void {
    this.router.navigate([], { queryParams: { q: value.trim() || null }, replaceUrl: true });
  }

  protected onSaved(customer: Customer): void {
    this.open.set(customer);
    this.customers.changed();
  }
}
