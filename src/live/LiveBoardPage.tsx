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
  const [options, setOptions] = useState<AgCartesianChartOptions>(() => ({ ...TONIGHT_CHART, data: [] }));
  const [topOptions, setTopOptions] = useState<AgCartesianChartOptions | null>(null);

  useEffect(() => {
    const load = () => getJson<LiveFeed>('/api/live/rentals').then(setFeed);
    load();
    setInterval(load, 3000);
  }, []);

  const loadTonight = (signal?: AbortSignal) =>
    getJson<TonightStats>('/api/stats/tonight', signal)
      .then((stats) => {
        options.data = stats.hours;
        setOptions(options);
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
        const rows = res.albums.map((album, i) => ({
          album: `${album.artist} – ${album.title}`,
          sold: res.sales[i].sold,
        }));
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
