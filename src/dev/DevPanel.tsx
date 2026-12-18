import { useState } from 'react';
import { getJson, sendJson } from '../core/api';

interface DevState {
  liveCallsLast10s: number;
  tapesOut: number;
  customers: { name: string; lateFee: number }[];
  extras: Record<'6' | '7' | '8', boolean>;
}

const EXTRA_KEYS = ['6', '7', '8'] as const;

function feesText(s: DevState): string {
  const owing = s.customers.filter((c) => c.lateFee > 0);
  return owing.length ? owing.map((c) => `${c.name} $${c.lateFee}`).join(', ') : 'none';
}

/** Interviewer tools: what the server has, and the extra tickets. Not part of the exercise — leave this file alone. */
export function DevPanel() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<DevState | null>(null);
  const [reloadNeeded, setReloadNeeded] = useState(false);

  const refresh = () => {
    getJson<DevState>('/api/dev/state').then(setState);
  };

  const toggle = () => {
    if (!open) refresh();
    setOpen(!open);
  };

  const setExtra = (key: '6' | '7' | '8', on: boolean) => {
    sendJson('PUT', '/api/dev/extras', { [key]: on }).then(() => {
      setReloadNeeded(true);
      refresh();
    });
  };

  const reset = () => {
    sendJson('POST', '/api/dev/reset', {}).then(() => {
      try {
        localStorage.removeItem('rewind.stockColumns');
      } catch {
        // ignore
      }
      location.reload();
    });
  };

  return (
    <aside className="dev">
      <button className="dev-toggle" type="button" onClick={toggle}>
        Interviewer tools {open ? '▾' : '▴'}
      </button>
      {open && (
        <div className="dev-body">
          {state ? (
            <>
              <h3>Live board calls, last 10 s</h3>
              <p>{state.liveCallsLast10s}</p>
              <h3>Tapes out (server)</h3>
              <p>{state.tapesOut}</p>
              <h3>Late fees (server)</h3>
              <p>{feesText(state)}</p>
              <h3>Extra tickets</h3>
              {EXTRA_KEYS.map((key) => (
                <label className="dev-switch" key={key}>
                  <input type="checkbox" checked={state.extras[key]} onChange={(e) => setExtra(key, e.target.checked)} />
                  Extra ticket {key}
                </label>
              ))}
              {reloadNeeded && <p className="dev-note">Reload the app to apply.</p>}
            </>
          ) : (
            <p>Loading…</p>
          )}
          <div className="dev-buttons">
            <button className="btn btn-ghost" type="button" onClick={refresh}>
              Refresh
            </button>
            <button className="btn btn-ghost" type="button" onClick={reset}>
              Reset demo data
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
