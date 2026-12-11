import React, { useState } from 'react';

export default function DomainRadarChart({ domains = [], zoneLabel = 'Nagawara Ward 23' }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!domains.length) return null;

  const size = 320;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const maxR = 104;
  const levels = [25, 50, 75, 100];
  const n = domains.length;

  const getPoint = (idx, value) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      labelX: cx + (maxR + 24) * Math.cos(angle),
      labelY: cy + (maxR + 24) * Math.sin(angle),
    };
  };

  const makePolygonPoints = (values) =>
    values
      .map((val, idx) => {
        const pt = getPoint(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const actualPoints = makePolygonPoints(domains.map((d) => d.score));
  const benchPoints = makePolygonPoints(domains.map((d) => d.benchmark_bengaluru));

  const activeDom = hoveredIdx !== null ? domains[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[320px]">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full overflow-visible">
          {/* Concentric Rings */}
          {levels.map((lvl) => (
            <polygon
              key={lvl}
              points={makePolygonPoints(domains.map(() => lvl))}
              fill="none"
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="1"
              strokeDasharray={lvl === 100 ? undefined : '3 3'}
            />
          ))}

          {/* Spokes */}
          {domains.map((d, idx) => {
            const outer = getPoint(idx, 100);
            return (
              <line
                key={d.id}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="1"
              />
            );
          })}

          {/* Ring Labels */}
          {[50, 100].map((lvl) => (
            <text
              key={lvl}
              x={cx + 4}
              y={cy - (lvl / 100) * maxR + 10}
              className="fill-slate-400 text-[9px] font-medium"
            >
              {lvl}
            </text>
          ))}

          {/* Bengaluru Benchmark Polygon */}
          <polygon
            points={benchPoints}
            fill="rgba(99, 102, 241, 0.08)"
            stroke="#6366f1"
            strokeWidth="1.75"
            strokeDasharray="5 4"
          />

          {/* Active Ward/Zone Polygon */}
          <polygon
            points={actualPoints}
            fill="rgba(13, 148, 136, 0.22)"
            stroke="#0d9488"
            strokeWidth="2.5"
            strokeLinejoin="round"
            className="transition-all duration-500"
          />

          {/* Axis Labels & Interactive Vertex Nodes */}
          {domains.map((d, idx) => {
            const pt = getPoint(idx, d.score);
            const isHovered = hoveredIdx === idx;
            const anchor =
              Math.abs(pt.labelX - cx) < 12 ? 'middle' : pt.labelX > cx ? 'start' : 'end';

            return (
              <g
                key={d.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <text
                  x={pt.labelX}
                  y={pt.labelY + 3}
                  textAnchor={anchor}
                  className={`text-[11px] font-semibold transition-colors ${
                    isHovered
                      ? 'fill-teal-700 dark:fill-teal-300'
                      : 'fill-slate-700 dark:fill-slate-300'
                  }`}
                >
                  {d.short_name}
                </text>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6.5 : 4.5}
                  fill={d.color_hex}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & Hover Readout */}
      <div className="mt-1 flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
            {zoneLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
            <span className="h-0.5 w-3.5 border-t-2 border-dashed border-indigo-500" />
            BLR Avg
          </span>
        </div>

        {activeDom ? (
          <div className="tabular-nums font-semibold text-slate-800 dark:text-slate-100">
            {activeDom.short_name}: <span className="text-teal-600 dark:text-teal-400">{activeDom.score}</span>{' '}
            <span className="text-slate-400">vs {activeDom.benchmark_bengaluru}</span>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400">Hover any axis node</span>
        )}
      </div>
    </div>
  );
}
