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
          <ag-charts class="chart" [options]="chartOptions" />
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
  protected readonly chartOptions: AgCartesianChartOptions = { ...TONIGHT_CHART, data: [] };
  protected readonly topOptions = signal<AgCartesianChartOptions | null>(null);

  constructor() {
    interval(3000)
      .pipe(
        startWith(0),
        switchMap(() => this.http.get<LiveFeed>('/api/live/rentals')),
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
        const rows = res.albums.map((album, i) => ({
          album: `${album.artist} – ${album.title}`,
          sold: res.sales[i].sold,
        }));
        this.topOptions.set({ ...TOP_SELLERS_CHART, data: rows });
      });
  }

  protected refresh(): void {
    this.loadTonight();
  }

  private loadTonight(): void {
    this.http.get<TonightStats>('/api/stats/tonight').subscribe((stats) => {
      this.chartOptions.data = stats.hours;
      this.total.set(stats.total);
    });
  }
}
