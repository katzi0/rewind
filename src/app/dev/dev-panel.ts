import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface DevState {
  liveCallsLast10s: number;
  tapesOut: number;
  customers: { name: string; lateFee: number }[];
  extras: Record<'6' | '7' | '8', boolean>;
}

/** Interviewer tools: what the server has, and the extra tickets. Not part of the exercise — leave this file alone. */
@Component({
  selector: 'app-dev-panel',
  template: `
    <aside class="dev">
      <button class="dev-toggle" type="button" (click)="toggle()">Interviewer tools {{ open() ? '▾' : '▴' }}</button>
      @if (open()) {
        <div class="dev-body">
          @if (state(); as s) {
            <h3>Live board calls, last 10 s</h3>
            <p>{{ s.liveCallsLast10s }}</p>
            <h3>Tapes out (server)</h3>
            <p>{{ s.tapesOut }}</p>
            <h3>Late fees (server)</h3>
            <p>{{ feesText(s) }}</p>
            <h3>Extra tickets</h3>
            @for (key of extraKeys; track key) {
              <label class="dev-switch">
                <input type="checkbox" [checked]="s.extras[key]" (change)="setExtra(key, $any($event.target).checked)" />
                Extra ticket {{ key }}
              </label>
            }
            @if (reloadNeeded()) {
              <p class="dev-note">Reload the app to apply.</p>
            }
          } @else {
            <p>Loading…</p>
          }
          <div class="dev-buttons">
            <button class="btn btn-ghost" type="button" (click)="refresh()">Refresh</button>
            <button class="btn btn-ghost" type="button" (click)="reset()">Reset demo data</button>
          </div>
        </div>
      }
    </aside>
  `,
})
export class DevPanel {
  private readonly http = inject(HttpClient);
  protected readonly open = signal(false);
  protected readonly state = signal<DevState | null>(null);
  protected readonly reloadNeeded = signal(false);
  protected readonly extraKeys = ['6', '7', '8'] as const;

  protected toggle(): void {
    this.open.update((v) => !v);
    if (this.open()) this.refresh();
  }

  protected refresh(): void {
    this.http.get<DevState>('/api/dev/state').subscribe((s) => this.state.set(s));
  }

  protected setExtra(key: '6' | '7' | '8', on: boolean): void {
    this.http.put<{ extras: DevState['extras'] }>('/api/dev/extras', { [key]: on }).subscribe(() => {
      this.reloadNeeded.set(true);
      this.refresh();
    });
  }

  protected reset(): void {
    this.http.post('/api/dev/reset', {}).subscribe(() => {
      try {
        localStorage.removeItem('rewind.stockColumns');
      } catch {
        // ignore
      }
      location.reload();
    });
  }

  protected feesText(s: DevState): string {
    const owing = s.customers.filter((c) => c.lateFee > 0);
    return owing.length ? owing.map((c) => `${c.name} $${c.lateFee}`).join(', ') : 'none';
  }
}
