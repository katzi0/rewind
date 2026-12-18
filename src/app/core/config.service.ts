import { Injectable, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { shareReplay } from 'rxjs';
import { ShopConfig } from './models';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly http = inject(HttpClient);

  readonly config$ = this.http.get<ShopConfig>('/api/config').pipe(shareReplay(1));
  readonly config = toSignal(this.config$, { initialValue: null });
  readonly features = computed(
    () => this.config()?.features ?? { stockColumnOrder: false, topSellers: false, lateFees: false },
  );
}
