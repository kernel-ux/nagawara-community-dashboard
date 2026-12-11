import React, { useState } from 'react';

export default function TrendLineChart({ trends = [], domains = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const [hiddenSeries, setHiddenSeries] = useState(new Set());

  if (!trends.length) return null;

  const series = [
    { id: 'composite', label: 'Composite Index', color: '#0f172a', darkColor: '#f8fafc', dashed: false, width: 3 },
    ...domains.map((d) => ({
      id: d.id,
      label: d.short_name,
      color: d.color_hex,
      dashed: false,
      width: 2,
    })),
  ];

  const toggleSeries = (id) => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < series.length - 1) next.add(id);
      return next;
    });
  };

  const W = 640;
  const H = 250;
  const pad = { top: 18, right: 20, bottom: 32, left: 40 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minY = 40;
  const maxY = 100;

  const xFor = (idx) =>
    trends.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (trends.length - 1)) * plotW;

  const yFor = (val) => pad.top + ((maxY - Math.max(minY, Math.min(maxY, val))) / (maxY - minY)) * plotH;

  const yTicks = [40, 55, 70, 85, 100];
  const hoveredRow = hoverIdx !== null ? trends[hoverIdx] : null;

  return (
    <div>
      {/* Interactive Series Pills */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {series.map((s) => {
          const isHidden = hiddenSeries.has(s.id);
          return (
            <button
              key={s.id}
              onClick={() => toggleSeries(s.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                isHidden
                  ? 'border-slate-200 bg-slate-50 text-slate-400 opacity-60 dark:border-slate-800 dark:bg-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: s.id === 'composite' ? '#0f766e' : s.color }}
              />
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="relative w-full">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible">
          {/* Horizontal Grid */}
          {yTicks.map((t) => {
            const y = yFor(t);
            return (
              <g key={t}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={W - pad.right}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200/80 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="tabular-nums fill-slate-400 text-[10px] font-medium"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* Year X Labels */}
          {trends.map((row, idx) => (
            <text
              key={row.year}
              x={xFor(idx)}
              y={H - 8}
              textAnchor="middle"
              className={`tabular-nums text-[11px] font-semibold ${
                hoverIdx === idx
                  ? 'fill-teal-700 dark:fill-teal-300'
                  : 'fill-slate-500 dark:fill-slate-400'
              }`}
            >
              {row.year}
            </text>
          ))}

          {/* Lines */}
          {series.map((s) => {
            if (hiddenSeries.has(s.id)) return null;
            const pathD = trends
              .map((row, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx).toFixed(1)} ${yFor(row[s.id]).toFixed(1)}`)
              .join(' ');

            return (
              <g key={s.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={s.id === 'composite' ? '#0f766e' : s.color}
                  strokeWidth={s.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={s.id === 'composite' ? 1 : 0.85}
                />
                {trends.map((row, idx) => (
                  <circle
                    key={row.year}
                    cx={xFor(idx)}
                    cy={yFor(row[s.id])}
                    r={hoverIdx === idx ? 4.5 : 2.8}
                    fill={s.id === 'composite' ? '#0f766e' : s.color}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                ))}
              </g>
            );
          })}

          {/* Hover Vertical Crosshair + Hit Areas */}
          {hoverIdx !== null && (
            <line
              x1={xFor(hoverIdx)}
              y1={pad.top}
              x2={xFor(hoverIdx)}
              y2={H - pad.bottom}
              stroke="#0f766e"
              strokeWidth="1"
              strokeDasharray="4 3"
              opacity="0.6"
            />
          )}

          {trends.map((row, idx) => {
            const sliceW = plotW / Math.max(1, trends.length - 1);
            return (
              <rect
                key={row.year}
                x={Math.max(pad.left, xFor(idx) - sliceW / 2)}
                y={pad.top}
                width={sliceW}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })}
        </svg>

        {/* Floating Tooltip Readout */}
        {hoveredRow && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-slate-200 bg-slate-50/95 px-3 py-2 text-xs shadow-xs dark:border-slate-700 dark:bg-slate-800/95">
            <span className="tabular-nums font-bold text-slate-900 dark:text-white">
              {hoveredRow.year} Snapshot:
            </span>
            {series
              .filter((s) => !hiddenSeries.has(s.id))
              .map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: s.id === 'composite' ? '#0f766e' : s.color }}
                  />
                  <span className="text-slate-600 dark:text-slate-300">{s.label}:</span>
                  <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                    {hoveredRow[s.id]?.toFixed(1)}
                  </span>
                </span>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
