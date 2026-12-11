import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function getTierMeta(score) {
  if (score >= 80) {
    return {
      label: 'Optimal Civic Health',
      badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300',
      stroke: '#059669',
    };
  }
  if (score >= 68) {
    return {
      label: 'Moderate · Developing',
      badgeClass: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300',
      stroke: '#0284c7',
    };
  }
  return {
    label: 'Priority Attention',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300',
    stroke: '#d97706',
  };
}

export default function CompositeGauge({ score = 0, delta = 0, benchmark = 77.0, label = 'Ward 23 Composite' }) {
  const tier = getTierMeta(score);
  const clamped = Math.max(0, Math.min(100, score));

  const radius = 74;
  const circumference = Math.PI * radius; // Semi-circle arc length
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  // Benchmark tick angle on 180deg arc
  const benchAngleRad = Math.PI * (1 - benchmark / 100);
  const bx1 = 100 + (radius - 9) * Math.cos(benchAngleRad);
  const by1 = 96 - (radius - 9) * Math.sin(benchAngleRad);
  const bx2 = 100 + (radius + 9) * Math.cos(benchAngleRad);
  const by2 = 96 - (radius + 9) * Math.sin(benchAngleRad);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-52">
        <svg viewBox="0 0 200 116" className="w-full overflow-visible">
          {/* Background Track */}
          <path
            d={`M ${100 - radius} 96 A ${radius} ${radius} 0 0 1 ${100 + radius} 96`}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Progress Arc */}
          <path
            d={`M ${100 - radius} 96 A ${radius} ${radius} 0 0 1 ${100 + radius} 96`}
            fill="none"
            stroke={tier.stroke}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />

          {/* Bengaluru Benchmark Tick */}
          <line
            x1={bx1}
            y1={by1}
            x2={bx2}
            y2={by2}
            stroke="#64748b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <text x={bx2 + 3} y={by2 - 3} className="fill-slate-500 text-[9px] font-semibold dark:fill-slate-400">
            BLR {benchmark}
          </text>

          {/* Scale Ends */}
          <text x="20" y="112" className="fill-slate-400 text-[10px] font-medium">
            0
          </text>
          <text x="171" y="112" className="fill-slate-400 text-[10px] font-medium">
            100
          </text>
        </svg>

        <div className="absolute inset-x-0 bottom-2 flex flex-col items-center text-center">
          <div className="tabular-nums text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {score.toFixed(1)}
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${tier.badgeClass}`}>
          {tier.label}
        </span>
        <span
          className={`tabular-nums inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            delta >= 0
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
          }`}
        >
          {delta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {delta >= 0 ? '+' : ''}
          {delta.toFixed(1)} YoY
        </span>
      </div>
    </div>
  );
}
