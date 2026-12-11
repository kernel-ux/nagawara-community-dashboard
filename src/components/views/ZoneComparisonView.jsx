import React, { useState } from 'react';
import { SlidersHorizontal, RotateCcw, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const DEFAULT_WEIGHTS = {
  education: 1.0,
  sanitation: 1.0,
  roads: 1.0,
  water: 1.0,
  facilities: 1.0,
};

const PRESETS = [
  {
    label: 'Equal Priority (1.0x)',
    weights: { education: 1, sanitation: 1, roads: 1, water: 1, facilities: 1 },
  },
  {
    label: 'Water & Sanitation Emergency',
    weights: { education: 0.8, sanitation: 2.5, roads: 1.0, water: 2.5, facilities: 0.9 },
  },
  {
    label: 'Roads & Metro Commuter Focus',
    weights: { education: 0.9, sanitation: 1.1, roads: 2.6, water: 1.0, facilities: 1.4 },
  },
  {
    label: 'Human Capital (Edu + Care)',
    weights: { education: 2.5, sanitation: 1.2, roads: 0.8, water: 1.2, facilities: 2.0 },
  },
];

export default function ZoneComparisonView({ data, onSelectZone, onNavigateTab }) {
  const { zones, domains } = data;
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);

  const computeWeighted = (z) => {
    let sum = 0;
    let totalW = 0;
    for (const d of domains) {
      const w = weights[d.id] ?? 1;
      sum += (z.domainScores[d.id] || 0) * w;
      totalW += w;
    }
    return totalW > 0 ? Math.round((sum / totalW) * 10) / 10 : 0;
  };

  const rankedZones = [...zones]
    .map((z) => {
      const simulatedScore = computeWeighted(z);
      return {
        ...z,
        simulatedScore,
        shiftFromEqual: Math.round((simulatedScore - z.compositeScore) * 10) / 10,
      };
    })
    .sort((a, b) => b.simulatedScore - a.simulatedScore);

  const totalWeightSum = Object.values(weights).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* Interactive Policy Weight Simulator */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Interactive Multi-Criteria Policy Simulator
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
              Adjust Sector Policy Weights to Re-Rank Nagawara Zones
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulate BBMP ward budget priorities live — watch how weighting Water, Sanitation, or Roads shifts micro-zone priority rankings.
            </p>
          </div>

          <button
            onClick={() => setWeights(DEFAULT_WEIGHTS)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Equal Weights
          </button>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => setWeights(p.weights)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:bg-teal-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* 5 Sliders */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {domains.map((d) => {
            const val = weights[d.id] ?? 1;
            const sharePct = totalWeightSum > 0 ? Math.round((val / totalWeightSum) * 100) : 20;
            return (
              <div
                key={d.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: d.color_hex }}>{d.short_name}</span>
                  <span className="tabular-nums text-slate-800 dark:text-slate-100">
                    {val.toFixed(1)}x ({sharePct}%)
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="3.0"
                  step="0.1"
                  value={val}
                  onChange={(e) =>
                    setWeights((prev) => ({ ...prev, [d.id]: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-teal-600 cursor-pointer"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                  <span>0.5x</span>
                  <span>1.0x</span>
                  <span>3.0x</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulated Ranking & Comparison Table */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Comprehensive 6-Zone Equity & Sector Comparison Matrix
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ranked by simulated policy score; click any zone to isolate it across the platform
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-3 pr-3 font-bold">Rank & Zone</th>
                <th className="px-2 py-3 text-right font-bold">Pop (2026)</th>
                {domains.map((d) => (
                  <th key={d.id} className="px-2 py-3 text-center font-bold" style={{ color: d.color_hex }}>
                    {d.short_name}
                  </th>
                ))}
                <th className="px-2 py-3 text-right font-bold">Equal CHI</th>
                <th className="pl-2 py-3 text-right font-bold text-teal-700 dark:text-teal-400">
                  Weighted Score
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rankedZones.map((z, idx) => (
                <tr
                  key={z.id}
                  onClick={() => {
                    onSelectZone(z.id);
                    onNavigateTab('overview');
                  }}
                  className="cursor-pointer transition-colors hover:bg-teal-50/50 dark:hover:bg-slate-800/60"
                >
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold ${
                          idx === 0
                            ? 'bg-emerald-600 text-white'
                            : idx >= rankedZones.length - 2
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {z.id}: {z.name}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {z.density_tier} · {z.area_sq_km} km² · {z.openIssues} open issues
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="tabular-nums px-2 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">
                    {z.population_2026.toLocaleString('en-IN')}
                  </td>

                  {domains.map((d) => {
                    const s = z.domainScores[d.id] ?? 0;
                    return (
                      <td key={d.id} className="px-2 py-3 text-center">
                        <div className="tabular-nums font-bold text-slate-800 dark:text-slate-200">
                          {s.toFixed(1)}
                        </div>
                        <div className="mx-auto mt-1 h-1.5 w-14 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${s}%`, backgroundColor: d.color_hex }}
                          />
                        </div>
                      </td>
                    );
                  })}

                  <td className="tabular-nums px-2 py-3 text-right font-semibold text-slate-500">
                    {z.compositeScore.toFixed(1)}
                  </td>

                  <td className="pl-2 py-3 text-right">
                    <div className="tabular-nums text-sm font-extrabold text-slate-900 dark:text-white">
                      {z.simulatedScore.toFixed(1)}
                    </div>
                    {z.shiftFromEqual !== 0 && (
                      <div
                        className={`tabular-nums inline-flex items-center gap-0.5 text-[10px] font-bold ${
                          z.shiftFromEqual > 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {z.shiftFromEqual > 0 ? (
                          <ArrowUpRight className="h-2.5 w-2.5" />
                        ) : (
                          <ArrowDownRight className="h-2.5 w-2.5" />
                        )}
                        {z.shiftFromEqual > 0 ? '+' : ''}
                        {z.shiftFromEqual.toFixed(1)}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual Equity Spread Bars */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {domains.map((d) => {
          const sortedForDom = [...zones].sort(
            (a, b) => (b.domainScores[d.id] || 0) - (a.domainScores[d.id] || 0)
          );
          const topZ = sortedForDom[0];
          const botZ = sortedForDom[sortedForDom.length - 1];
          const spread = (topZ.domainScores[d.id] - botZ.domainScores[d.id]).toFixed(1);

          return (
            <div
              key={d.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {d.short_name} Equity Gap
                </span>
                <span className="tabular-nums rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Spread: {spread} pts
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {sortedForDom.map((z) => {
                  const val = z.domainScores[d.id] || 0;
                  return (
                    <div key={z.id} className="flex items-center gap-2 text-xs">
                      <span className="w-24 truncate font-medium text-slate-600 dark:text-slate-300">
                        {z.id} {z.short_name}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${val}%`, backgroundColor: d.color_hex }}
                        />
                      </div>
                      <span className="tabular-nums w-9 text-right font-bold text-slate-800 dark:text-slate-100">
                        {val.toFixed(1)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
