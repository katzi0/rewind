import { Injectable, signal } from '@angular/core';
import { Customer } from '../core/models';

@Injectable({ providedIn: 'root' })
export class CustomersService {
  readonly newCardOpen = signal(false);
  /** Bumped whenever a customer is created or changed, so lists can reload. */
  readonly version = signal(0);
  readonly lastCreated = signal<Customer | null>(null);

  openNewCard(): void {
    this.newCardOpen.set(true);
  }

  closeNewCard(): void {
    this.newCardOpen.set(false);
  }

  created(customer: Customer): void {
    this.lastCreated.set(customer);
    this.changed();
  }

  changed(): void {
    this.version.update((v) => v + 1);
  }
}
