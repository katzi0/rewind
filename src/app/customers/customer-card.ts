import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ColDef } from 'ag-grid-community';
import { ConfigService } from '../core/config.service';
import { Customer, Rental } from '../core/models';
import { ToastService } from '../core/toast.service';
import { compact } from '../shared/compact';
import { DataGrid } from '../shared/data-grid';

@Component({
  selector: 'app-customer-card',
  imports: [FormsModule, DataGrid],
  template: `
    <div class="backdrop backdrop-modal" (click)="closed.emit()"></div>
    <section class="dialog customer-card" role="dialog" aria-modal="true" aria-labelledby="card-title">
      <header class="card-head">
        <div>
          <h2 id="card-title">{{ customer().name }}</h2>
          <p class="muted small">Member since {{ customer().memberSince }} · card {{ customer().id }}</p>
        </div>
        <button class="btn btn-ghost" type="button" (click)="closed.emit()" aria-label="Close">✕</button>
      </header>

      <div class="card-fields">
        <label class="field">
          <span>Phone</span>
          <input class="input" name="phone" [(ngModel)]="phone" />
        </label>
        @if (features().lateFees) {
          <label class="field">
            <span>Late fee ({{ currency() }})</span>
            <input class="input" name="lateFee" type="number" min="0" step="0.5" [(ngModel)]="lateFee" />
          </label>
        }
        <button class="btn btn-primary" type="button" [disabled]="busy()" (click)="save()">Save</button>
      </div>
      @if (error()) {
        <p class="error">{{ error() }}</p>
      }

      <h3>Rental history</h3>
      <app-data-grid
        [url]="historyUrl()"
        [columns]="historyColumns"
        [height]="230"
        emptyText="No rentals yet."
      />
    </section>
  `,
})
export class CustomerCard {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly config = inject(ConfigService);

  readonly customer = input.required<Customer>();
  readonly closed = output<void>();
  readonly saved = output<Customer>();

  protected readonly features = this.config.features;
  protected readonly currency = computed(() => this.config.config()?.currency ?? '$');
  protected readonly phone = linkedSignal(() => this.customer().phone);
  protected readonly lateFee = linkedSignal<number | null>(() => this.customer().lateFee);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly historyUrl = computed(() => `/api/customers/${this.customer().id}/rentals`);
  protected readonly historyColumns: ColDef<Rental>[] = [
    { field: 'date', headerName: 'Date', maxWidth: 130 },
    { field: 'title', headerName: 'Title', flex: 2 },
    { field: 'kind', headerName: 'Format', maxWidth: 140 },
  ];

  protected save(): void {
    const current = this.customer();
    const changes = compact({
      phone: this.phone() !== current.phone ? this.phone() : undefined,
      lateFee: this.lateFee() !== current.lateFee ? this.lateFee() : undefined,
    });
    if (Object.keys(changes).length === 0) {
      this.toast.show('Saved');
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    this.http.patch<Customer>(`/api/customers/${current.id}`, changes).subscribe({
      next: (customer) => {
        this.busy.set(false);
        this.toast.show('Saved');
        this.saved.emit(customer);
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(err.error?.error ?? 'Could not save.');
      },
    });
  }
}
