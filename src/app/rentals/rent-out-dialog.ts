import { Component, effect, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Customer } from '../core/models';
import { ToastService } from '../core/toast.service';
import { CustomersService } from '../customers/customers.service';
import { RentOutService } from './rent-out.service';

@Component({
  selector: 'app-rent-out-dialog',
  imports: [FormsModule, CurrencyPipe],
  template: `
    @if (rentOut.isOpen()) {
      <div class="backdrop backdrop-dialog" (click)="rentOut.close()"></div>
      <section class="dialog rent-out" role="dialog" aria-modal="true" aria-labelledby="rent-out-title">
        <h2 id="rent-out-title">Rent out</h2>
        <ul class="rent-items">
          @for (item of rentOut.items(); track item.id) {
            <li><span>{{ item.title }}</span><span class="muted">{{ item.kind }}</span></li>
          }
        </ul>

        <label class="field">
          <span>Customer</span>
          <select class="input" [(ngModel)]="customerId" name="customer">
            <option value="">Choose a customer…</option>
            @for (c of customers(); track c.id) {
              <option [value]="c.id">{{ c.name }} · {{ c.phone }}</option>
            }
          </select>
        </label>
        <p class="muted small">No card yet? <button class="link" type="button" (click)="customersService.openNewCard()">New customer card</button></p>

        <label class="field">
          <span>Due back</span>
          <select class="input" [(ngModel)]="nights" name="nights">
            <option [ngValue]="1">Tomorrow (1 night)</option>
            <option [ngValue]="3">Monday (3 nights)</option>
            <option [ngValue]="7">Next Friday (7 nights)</option>
          </select>
        </label>
        <p class="rent-total">
          {{ rentOut.items().length }} × {{ price(nights()) | currency: 'USD' }} =
          <strong>{{ rentOut.items().length * price(nights()) | currency: 'USD' }}</strong>
        </p>

        @if (error()) {
          <p class="error">{{ error() }}</p>
        }
        <div class="dialog-actions">
          <button class="btn btn-ghost" type="button" (click)="rentOut.close()">Cancel</button>
          <button class="btn btn-primary" type="button" [disabled]="!customerId() || busy()" (click)="confirm()">Rent out</button>
        </div>
      </section>
    }
  `,
})
export class RentOutDialog {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  protected readonly rentOut = inject(RentOutService);
  protected readonly customersService = inject(CustomersService);

  protected readonly customers = signal<Customer[]>([]);
  protected readonly customerId = signal('');
  protected readonly nights = signal(1);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (!this.rentOut.isOpen()) return;
      this.customersService.version();
      this.error.set(null);
      this.http.get<{ items: Customer[] }>('/api/customers').subscribe((res) => {
        this.customers.set(res.items);
        const created = this.customersService.lastCreated();
        if (created) {
          this.customerId.set(created.id);
          this.customersService.lastCreated.set(null);
        }
      });
    });
  }

  protected price(nights: number): number {
    return nights === 1 ? 3 : nights === 3 ? 5 : 8;
  }

  protected confirm(): void {
    const items = this.rentOut.items();
    const customer = this.customers().find((c) => c.id === this.customerId());
    this.busy.set(true);
    this.http.post('/api/rentals', { customerId: this.customerId(), stockIds: items.map((i) => i.id) }).subscribe({
      next: () => {
        this.busy.set(false);
        this.rentOut.close();
        this.customerId.set('');
        this.toast.show(`Rented ${items.length} item${items.length === 1 ? '' : 's'} to ${customer?.name ?? 'the customer'}`);
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(err.error?.error ?? 'Could not rent out. Try again.');
      },
    });
  }
}
