import { useState } from 'react';
import { Segmented } from '@/components/ui';

/** Lightweight SVG bar chart for the 30-day daily counts from /admin/dashboard. */
export function TrendChart({ series }) {
  const keys = Object.keys(series);
  const [active, setActive] = useState(keys[0]);
  const data = series[active] || [];
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  const W = 600;
  const H = 160;
  const bw = W / Math.max(data.length, 1);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          options={keys.map((k) => ({ value: k, label: k.replace(/_created|_completed/, (m) => (m === '_completed' ? ' done' : '')).replace(/_/g, ' ') }))}
          value={active}
          onChange={setActive}
        />
        <p className="text-sm text-slate-500">
          <span className="text-lg font-bold text-slate-900">{total}</span> in the last 30 days
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 20}`} className="h-48 w-full" role="img" aria-label={`${active} per day`}>
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <line key={t} x1="0" x2={W} y1={H - H * t} y2={H - H * t} stroke="#e2e8f0" strokeDasharray="3 4" />
        ))}
        {data.map((d, i) => {
          const h = (d.count / max) * (H - 8);
          return (
            <g key={d.date}>
              <rect x={i * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={Math.max(h, d.count ? 2 : 0)} rx="3" fill="#6366f1">
                <title>
                  {d.date}: {d.count}
                </title>
              </rect>
              {i % 5 === 0 && (
                <text x={i * bw + bw / 2} y={H + 15} textAnchor="middle" fontSize="10" fill="#94a3b8">
                  {d.date.slice(5)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
