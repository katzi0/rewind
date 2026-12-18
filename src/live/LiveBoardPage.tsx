import { useEffect, useState } from 'react';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { getJson, ignoreAbort } from '../core/api';
import { useFeatures } from '../core/config';
import { LiveFeed, TonightStats, TopSellers } from '../core/models';
import { TONIGHT_CHART, TOP_SELLERS_CHART } from './charts';

export function LiveBoardPage() {
  const { topSellers } = useFeatures();
  const [feed, setFeed] = useState<LiveFeed | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  // FIX (ticket 3): the chart redraws only when it gets a new options object, so each load makes one
  const [options, setOptions] = useState<AgCartesianChartOptions>(() => ({ ...TONIGHT_CHART, data: [] }));
  const [topOptions, setTopOptions] = useState<AgCartesianChartOptions | null>(null);

  useEffect(() => {
    const load = () => getJson<LiveFeed>('/api/live/rentals').then(setFeed);
    load();
    const id = setInterval(load, 3000);
    return () => clearInterval(id); // FIX (ticket 1): stop polling when the page is left
  }, []);

  const loadTonight = (signal?: AbortSignal) =>
    getJson<TonightStats>('/api/stats/tonight', signal)
      .then((stats) => {
        setOptions((current) => ({ ...current, data: stats.hours })); // FIX (ticket 3)
        setTotal(stats.total);
      })
      .catch(ignoreAbort);

  useEffect(() => {
    const controller = new AbortController();
    loadTonight(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!topSellers) return;
    const controller = new AbortController();
    getJson<TopSellers>('/api/stats/top', controller.signal)
      .then((res) => {
        // FIX (ticket 7): join the two lists by id, not by position (they are sorted differently)
        const soldById = new Map(res.sales.map((s) => [s.stockId, s.sold]));
        const rows = res.albums
          .map((album) => ({ album: `${album.artist} – ${album.title}`, sold: soldById.get(album.id) ?? 0 }))
          .sort((a, b) => b.sold - a.sold);
        setTopOptions({ ...TOP_SELLERS_CHART, data: rows });
      })
      .catch(ignoreAbort);
    return () => controller.abort();
  }, [topSellers]);

  return (
    <>
      <title>Live board · Rewind</title>
      <section className="page-head">
        <div>
          <h1>Live board</h1>
          <p className="muted">Friday night at the counter.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" type="button" onClick={() => loadTonight()}>
            Refresh
          </button>
        </div>
      </section>

      <div className="board">
        <div className="panel">
          <div className="stat-row">
            <div className="stat">
              <span className="stat-label">Rentals tonight</span>
              <span className="stat-value">{total ?? '…'}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Tapes out now</span>
              <span className="stat-value">{feed?.tapesOut ?? '…'}</span>
            </div>
          </div>
          {total !== null && <AgCharts className="chart" options={options} />}
        </div>

        <div className="panel">
          <h2 className="panel-title">At the counter</h2>
          <ul className="feed">
            {feed?.events.length ? (
              feed.events.map((event) => (
                <li key={event.id}>
                  <span className="feed-time">{event.time}</span>
                  {event.text}
                </li>
              ))
            ) : (
              <li className="muted">Waiting for the first customer…</li>
            )}
          </ul>
        </div>

        {topOptions && (
          <div className="panel panel-wide">
            <AgCharts className="chart" options={topOptions} />
          </div>
        )}
      </div>
    </>
  );
}
