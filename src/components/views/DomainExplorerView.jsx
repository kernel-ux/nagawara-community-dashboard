import React, { useState } from 'react';
import {
  Pencil,
  Check,
  X,
  TrendingUp,
  TrendingDown,
  Building2,
  Info,
} from 'lucide-react';
import { DOMAIN_ICONS } from '../Sidebar.jsx';

function getHeatmapCellStyle(score) {
  if (score >= 85) return 'bg-emerald-100/90 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200';
  if (score >= 72) return 'bg-sky-100/80 text-sky-900 dark:bg-sky-950/70 dark:text-sky-200';
  if (score >= 60) return 'bg-amber-100/80 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200';
  return 'bg-rose-100/90 text-rose-900 dark:bg-rose-950/70 dark:text-rose-200';
}

export default function DomainExplorerView({
  data,
  activeDomain,
  onSelectDomain,
  onSaveObservation,
}) {
  const { domains, indicators, zones, facilities, meta } = data;
  const currentDomain = domains.find((d) => d.id === activeDomain) || domains[0];
  const domainIndicators = indicators.filter((i) => i.domain_id === currentDomain.id);
  const domainFacilities = facilities.filter(
    (f) => f.domain_id === currentDomain.id && (meta.selectedZone === 'ALL' || f.zone_id === meta.selectedZone)
  );

  // Live Observation Edit Modal/Inline State
  const [editingIndId, setEditingIndId] = useState(null);
  const [editZoneId, setEditZoneId] = useState('Z1');
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (ind) => {
    const zId = meta.selectedZone === 'ALL' ? 'Z2' : meta.selectedZone;
    setEditingIndId(ind.id);
    setEditZoneId(zId);
    setEditValue(String(ind.byZone[zId]?.raw_value ?? ind.raw_value));
  };

  const handleZoneEditSwitch = (ind, newZoneId) => {
    setEditZoneId(newZoneId);
    setEditValue(String(ind.byZone[newZoneId]?.raw_value ?? ''));
  };

  const commitEdit = async (ind) => {
    const num = Number(editValue);
    if (Number.isNaN(num) || num < 0) return;
    setSaving(true);
    try {
      await onSaveObservation({
        indicator_id: ind.id,
        zone_id: editZoneId,
        year: meta.activeYear,
        raw_value: num,
      });
      setEditingIndId(null);
    } finally {
      setSaving(false);
    }
  };

  const Icon = DOMAIN_ICONS[currentDomain.id] || Building2;

  return (
    <div className="space-y-6">
      {/* 5-Domain Switcher Strip */}
      <div className="flex flex-wrap gap-2">
        {domains.map((dom) => {
          const DIcon = DOMAIN_ICONS[dom.id] || Building2;
          const active = dom.id === currentDomain.id;
          return (
            <button
              key={dom.id}
              onClick={() => {
                onSelectDomain(dom.id);
                setEditingIndId(null);
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                active
                  ? 'border-transparent text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
              style={active ? { backgroundColor: dom.color_hex } : undefined}
            >
              <DIcon className="h-4 w-4" />
              <span className="text-xs font-bold">{dom.short_name}</span>
              <span
                className={`tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-extrabold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {dom.score.toFixed(1)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Domain Header Summary */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: currentDomain.color_hex }}
            >
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {currentDomain.name}
                </h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Lead Agency: {currentDomain.agency}
                </span>
              </div>
              <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
                {currentDomain.description}
              </p>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="text-center">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">Current</div>
              <div className="tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
                {currentDomain.score.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-200 px-3 text-center dark:border-slate-700">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">BLR Avg</div>
              <div className="tabular-nums text-xl font-bold text-slate-700 dark:text-slate-300">
                {currentDomain.benchmark_bengaluru.toFixed(1)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">2028 Target</div>
              <div className="tabular-nums text-xl font-bold text-teal-600 dark:text-teal-400">
                {currentDomain.target_2028.toFixed(1)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Granular Indicator Cards with Live SQLite Audit Editor */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sub-Indicators & Live Field Reading Editor ({meta.activeYear})
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Info className="h-3.5 w-3.5 text-teal-600" />
            Click <strong>Update Reading</strong> on any metric to test real-time SQLite recalculation
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {domainIndicators.map((ind) => {
            const isEditing = editingIndId === ind.id;
            return (
              <div
                key={ind.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {ind.code}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {ind.direction === 'lower_is_better' ? 'Lower is better' : 'Higher is better'}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                        {ind.name}
                      </h4>
                    </div>

                    <div className="text-right">
                      <span
                        className={`tabular-nums inline-block rounded-lg px-2 py-0.5 text-sm font-extrabold ${getHeatmapCellStyle(
                          ind.normalized_score
                        )}`}
                      >
                        {ind.normalized_score.toFixed(1)}
                      </span>
                      <div
                        className={`tabular-nums mt-0.5 flex items-center justify-end gap-0.5 text-[10px] font-bold ${
                          ind.delta_score >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {ind.delta_score >= 0 ? (
                          <TrendingUp className="h-2.5 w-2.5" />
                        ) : (
                          <TrendingDown className="h-2.5 w-2.5" />
                        )}
                        {ind.delta_score >= 0 ? '+' : ''}
                        {ind.delta_score.toFixed(1)} YoY
                      </div>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {ind.description}
                  </p>
                </div>

                <div className="mt-3">
                  {/* Raw Value vs Target & BLR Avg */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Observed: </span>
                      <span className="tabular-nums text-base font-extrabold text-slate-900 dark:text-white">
                        {ind.raw_value}
                      </span>{' '}
                      <span className="text-slate-500">{ind.unit}</span>
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      Target: <strong className="text-slate-700 dark:text-slate-200">{ind.target_value}</strong> · BLR Avg: <strong>{ind.bengaluru_avg}</strong>
                    </div>
                  </div>

                  {/* Score Progress Bar */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, ind.normalized_score)}%`,
                        backgroundColor: currentDomain.color_hex,
                      }}
                    />
                  </div>

                  {/* Inline Live Audit Editor */}
                  {isEditing ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-50/50 p-2.5 dark:bg-teal-950/30">
                      <select
                        value={editZoneId}
                        onChange={(e) => handleZoneEditSwitch(ind, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {zones.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.id}: {z.short_name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="tabular-nums w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <span className="text-[11px] text-slate-500">{ind.unit}</span>

                      <div className="ml-auto flex items-center gap-1">
                        <button
                          disabled={saving}
                          onClick={() => commitEdit(ind)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" /> Save
                        </button>
                        <button
                          onClick={() => setEditingIndId(null)}
                          className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      <span className="truncate text-[10px] text-slate-400" title={ind.source_note}>
                        Source: {ind.source_note}
                      </span>
                      <button
                        onClick={() => startEdit(ind)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3 w-3" /> Update Reading
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Zone-by-Indicator Heatmap Matrix */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Micro-Zone Disparity Matrix — {currentDomain.short_name} ({meta.activeYear})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Raw metric values shown atop normalized 0–100 index score across all 6 Nagawara zones
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-3 font-bold">Indicator</th>
                {zones.map((z) => (
                  <th key={z.id} className="px-2 py-2.5 text-center font-bold">
                    <div>{z.id}</div>
                    <div className="text-[10px] font-medium normal-case text-slate-400">
                      {z.short_name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {domainIndicators.map((ind) => (
                <tr key={ind.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-100">{ind.name}</div>
                    <div className="text-[10px] text-slate-400">
                      Target: {ind.target_value} {ind.unit}
                    </div>
                  </td>
                  {zones.map((z) => {
                    const cell = ind.byZone[z.id];
                    if (!cell) return <td key={z.id} className="px-2 py-2 text-center">—</td>;
                    return (
                      <td key={z.id} className="px-1.5 py-2 text-center">
                        <div
                          className={`tabular-nums rounded-lg px-2 py-1.5 ${getHeatmapCellStyle(
                            cell.normalized_score
                          )}`}
                        >
                          <div className="text-xs font-extrabold">{cell.raw_value}</div>
                          <div className="text-[10px] opacity-80">
                            Score {cell.normalized_score.toFixed(0)}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Domain Facilities Directory */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Mapped {currentDomain.short_name} Infrastructure in Nagawara ({domainFacilities.length})
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {domainFacilities.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                  {f.zone_id} · {f.category}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    f.status === 'Operational'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {f.status}
                </span>
              </div>
              <div className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{f.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{f.address}</div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <span>{f.capacity_label}</span>
                <span className="tabular-nums">{f.utilization_pct}% load</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">{f.notes}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
