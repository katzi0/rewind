import { Injectable, signal } from '@angular/core';
import { StockItem } from '../core/models';

@Injectable({ providedIn: 'root' })
export class RentOutService {
  readonly isOpen = signal(false);
  readonly items = signal<StockItem[]>([]);

  open(items: StockItem[]): void {
    this.items.set(items);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }
}
