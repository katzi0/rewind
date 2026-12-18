import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, interval, startWith, switchMap, take } from 'rxjs';
import { AgCharts } from 'ag-charts-angular';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ConfigService } from '../core/config.service';
import { LiveFeed, TonightStats, TopSellers } from '../core/models';
import { TONIGHT_CHART, TOP_SELLERS_CHART } from './charts';

@Component({
  selector: 'app-live-board-page',
  imports: [AgCharts],
  template: `
    <section class="page-head">
      <div>
        <h1>Live board</h1>
        <p class="muted">Friday night at the counter.</p>
      </div>
      <div class="head-actions">
        <button class="btn btn-primary" type="button" (click)="refresh()">Refresh</button>
      </div>
    </section>

    <div class="board">
      <div class="panel">
        <div class="stat-row">
          <div class="stat"><span class="stat-label">Rentals tonight</span><span class="stat-value">{{ total() ?? '…' }}</span></div>
          <div class="stat"><span class="stat-label">Tapes out now</span><span class="stat-value">{{ feed()?.tapesOut ?? '…' }}</span></div>
        </div>
        @if (total() !== null) {
          <ag-charts class="chart" [options]="chartOptions()" />
        }
      </div>

      <div class="panel">
        <h2 class="panel-title">At the counter</h2>
        <ul class="feed">
          @for (event of feed()?.events ?? []; track event.id) {
            <li><span class="feed-time">{{ event.time }}</span>{{ event.text }}</li>
          } @empty {
            <li class="muted">Waiting for the first customer…</li>
          }
        </ul>
      </div>

      @if (topOptions(); as options) {
        <div class="panel panel-wide">
          <ag-charts class="chart" [options]="options" />
        </div>
      }
    </div>
  `,
})
export class LiveBoardPage {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ConfigService);

  protected readonly feed = signal<LiveFeed | null>(null);
  protected readonly total = signal<number | null>(null);
  // FIX (ticket 3): a new options object on every load, so the chart sees the change
  protected readonly chartOptions = signal<AgCartesianChartOptions>({ ...TONIGHT_CHART, data: [] });
  protected readonly topOptions = signal<AgCartesianChartOptions | null>(null);

  constructor() {
    interval(3000)
      .pipe(
        startWith(0),
        switchMap(() => this.http.get<LiveFeed>('/api/live/rentals')),
        takeUntilDestroyed(), // FIX (ticket 1): stop polling when the page is left
      )
      .subscribe((feed) => this.feed.set(feed));

    this.loadTonight();

    this.config.config$
      .pipe(
        filter((config) => config.features.topSellers),
        take(1),
        switchMap(() => this.http.get<TopSellers>('/api/stats/top')),
        takeUntilDestroyed(),
      )
      .subscribe((res) => {
        // FIX (ticket 7): join the two lists by id, not by position (they are sorted differently)
        const soldById = new Map(res.sales.map((s) => [s.stockId, s.sold]));
        const rows = res.albums
          .map((album) => ({ album: `${album.artist} – ${album.title}`, sold: soldById.get(album.id) ?? 0 }))
          .sort((a, b) => b.sold - a.sold);
        this.topOptions.set({ ...TOP_SELLERS_CHART, data: rows });
      });
  }

  protected refresh(): void {
    this.loadTonight();
  }

  private loadTonight(): void {
    this.http.get<TonightStats>('/api/stats/tonight').subscribe((stats) => {
      this.chartOptions.update((options) => ({ ...options, data: stats.hours })); // FIX (ticket 3)
      this.total.set(stats.total);
    });
  }
}
