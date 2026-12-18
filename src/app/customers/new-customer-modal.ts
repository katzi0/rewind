import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Customer } from '../core/models';
import { ToastService } from '../core/toast.service';
import { CustomersService } from './customers.service';

@Component({
  selector: 'app-new-customer-modal',
  imports: [FormsModule],
  template: `
    @if (customers.newCardOpen()) {
      <div class="backdrop backdrop-modal" (click)="close()"></div>
      <section class="dialog new-customer" role="dialog" aria-modal="true" aria-labelledby="new-customer-title">
        <h2 id="new-customer-title">New customer card</h2>
        <form (ngSubmit)="create()">
          <label class="field">
            <span>Name</span>
            <input class="input" name="name" [(ngModel)]="name" autocomplete="off" />
          </label>
          <label class="field">
            <span>Phone</span>
            <input class="input" name="phone" [(ngModel)]="phone" autocomplete="off" />
          </label>
          @if (error()) {
            <p class="error">{{ error() }}</p>
          }
          <div class="dialog-actions">
            <button class="btn btn-ghost" type="button" (click)="close()">Cancel</button>
            <button class="btn btn-primary" type="submit" [disabled]="busy()">Create card</button>
          </div>
        </form>
      </section>
    }
  `,
})
export class NewCustomerModal {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  protected readonly customers = inject(CustomersService);

  protected readonly name = signal('');
  protected readonly phone = signal('');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected create(): void {
    this.busy.set(true);
    this.error.set(null);
    this.http.post<Customer>('/api/customers', { name: this.name(), phone: this.phone() }).subscribe({
      next: (customer) => {
        this.busy.set(false);
        this.customers.created(customer);
        this.toast.show(`Card created for ${customer.name}`);
        this.close();
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(err.error?.error ?? 'Could not create the card.');
      },
    });
  }

  protected close(): void {
    this.name.set('');
    this.phone.set('');
    this.error.set(null);
    this.customers.closeNewCard();
  }
}
