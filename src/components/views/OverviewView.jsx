import React from 'react';
import {
  Users,
  Map as MapIcon,
  Home,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import CompositeGauge from '../charts/CompositeGauge.jsx';
import DomainRadarChart from '../charts/DomainRadarChart.jsx';
import TrendLineChart from '../charts/TrendLineChart.jsx';
import { DOMAIN_ICONS } from '../Sidebar.jsx';

export default function OverviewView({
  data,
  onSelectDomain,
  onSelectZone,
  onNavigateTab,
  onOpenReportFor,
}) {
  const { meta, domains, zones, trends, priorities, reportSummary } = data;

  const activeZoneObj =
    meta.selectedZone === 'ALL'
      ? null
      : zones.find((z) => z.id === meta.selectedZone);

  const areaSqKm = activeZoneObj ? activeZoneObj.area_sq_km : meta.areaSqKm;
  const households = activeZoneObj
    ? activeZoneObj.households
    : zones.reduce((acc, z) => acc + z.households, 0);
  const openCount = activeZoneObj
    ? activeZoneObj.openIssues
    : reportSummary.reported + reportSummary.underReview;

  const sortedZones = [...zones].sort((a, b) => b.compositeScore - a.compositeScore);
  const domainMap = Object.fromEntries(domains.map((d) => [d.id, d]));

  return (
    <div className="space-y-6">
      {/* Hero Summary Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Ward Context & Demographics */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-950/60 dark:text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                {activeZoneObj
                  ? `Focused Micro-Zone: ${activeZoneObj.id} · ${activeZoneObj.name}`
                  : 'BBMP Ward No. 23 · Nagavara (Nagawara), Bengaluru'}
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Assessment Year: <strong className="tabular-nums text-slate-800 dark:text-slate-200">{meta.activeYear}</strong>
              </span>
            </div>

            <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {activeZoneObj
                ? `${activeZoneObj.name} Community Profile`
                : 'Nagawara Community Infrastructure & Civic Indicators'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeZoneObj
                ? activeZoneObj.description
                : 'Unified ward-level decision support presenting Education, Sanitation, Roads, Water Supply, and Public Facilities across 6 Nagawara micro-zones, grounded on BBMP Ward 23 and Census 2011 baselines.'}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Users className="h-3.5 w-3.5 text-sky-600" />
                Est. Population (2026)
              </div>
              <div className="tabular-nums mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                {meta.estimated2026Population.toLocaleString('en-IN')}
              </div>
              <div className="tabular-nums text-[10px] text-slate-500 dark:text-slate-400">
                Census 2011: {(activeZoneObj ? activeZoneObj.population_2011 : meta.census2011Population).toLocaleString('en-IN')}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Home className="h-3.5 w-3.5 text-teal-600" />
                Households
              </div>
              <div className="tabular-nums mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                {households.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {activeZoneObj ? activeZoneObj.density_tier : '6 Micro-Zones'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <MapIcon className="h-3.5 w-3.5 text-violet-600" />
                Jurisdiction Area
              </div>
              <div className="tabular-nums mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                {areaSqKm.toFixed(2)} km²
              </div>
              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                {meta.zoneOffice}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Active Field Tickets
              </div>
              <div className="tabular-nums mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                {openCount}
              </div>
              <button
                onClick={() => onNavigateTab('survey')}
                className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                Open console <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Composite Gauge */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Composite Civic Health
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Equal-weight mean across 5 sectors
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('comparison')}
              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Adjust Weights
            </button>
          </div>

          <div className="my-2">
            <CompositeGauge
              score={meta.compositeScore}
              delta={meta.compositeDelta}
              benchmark={77.0}
              label={activeZoneObj ? `${activeZoneObj.short_name} Index` : 'Nagawara Ward 23 Index'}
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>Target 2028: <strong className="tabular-nums text-slate-700 dark:text-slate-200">88.8</strong></span>
            <span>Bengaluru Avg: <strong className="tabular-nums text-slate-700 dark:text-slate-200">77.0</strong></span>
          </div>
        </div>
      </div>

      {/* 5 Core Community Domain Cards */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            5 Core Community Indicators (Click to Inspect Sector)
          </h3>
          {activeZoneObj && (
            <button
              onClick={() => onSelectZone('ALL')}
              className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
            >
              Reset to All Nagawara
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {domains.map((dom) => {
            const Icon = DOMAIN_ICONS[dom.id] || CheckCircle2;
            const gapToBench = dom.score - dom.benchmark_bengaluru;
            return (
              <button
                key={dom.id}
                onClick={() => {
                  onSelectDomain(dom.id);
                  onNavigateTab('domains');
                }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-teal-400/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500/50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs"
                      style={{ backgroundColor: dom.color_hex }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300">
                      Explore <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>

                  <div className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                    {dom.short_name}
                  </div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {dom.agency}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="tabular-nums text-2xl font-extrabold text-slate-900 dark:text-white">
                      {dom.score.toFixed(1)}
                      <span className="text-xs font-medium text-slate-400">/100</span>
                    </span>
                    <span
                      className={`tabular-nums inline-flex items-center gap-0.5 text-[11px] font-bold ${
                        dom.yoyDelta >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {dom.yoyDelta >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {dom.yoyDelta >= 0 ? '+' : ''}
                      {dom.yoyDelta.toFixed(1)}
                    </span>
                  </div>

                  {/* Progress Track with Bengaluru Benchmark Tick */}
                  <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, dom.score)}%`, backgroundColor: dom.color_hex }}
                    />
                    <div
                      title={`Bengaluru Avg: ${dom.benchmark_bengaluru}`}
                      className="absolute inset-y-0 w-0.5 bg-slate-700 dark:bg-white"
                      style={{ left: `${dom.benchmark_bengaluru}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">
                      vs BLR:{' '}
                      <strong
                        className={
                          gapToBench >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }
                      >
                        {gapToBench >= 0 ? '+' : ''}
                        {gapToBench.toFixed(1)}
                      </strong>
                    </span>
                    <span className="tabular-nums">
                      {dom.openReports} open {dom.openReports === 1 ? 'issue' : 'issues'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Charts Row: Multi-Year Trend & 5-Axis Radar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                5-Year Indicator Trajectory (2022–2026)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toggle sectors or hover any year to inspect progress in{' '}
                {activeZoneObj ? activeZoneObj.short_name : 'Nagawara Ward 23'}
              </p>
            </div>
          </div>
          <TrendLineChart trends={trends} domains={domains} />
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-5">
          <div className="mb-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5-Pillar Balance vs Bengaluru Benchmark
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Identifies structural sector gaps across community pillars
            </p>
          </div>
          <DomainRadarChart
            domains={domains}
            zoneLabel={activeZoneObj ? activeZoneObj.short_name : 'Nagawara Ward 23'}
          />
        </div>
      </div>

      {/* Bottom Row: Priority Bottlenecks & Zone Leaderboard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Priority Action Alerts */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Priority Bottlenecks & Intervention Alerts
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lowest-scoring micro-zone indicators automatically flagged for BBMP/BWSSB action
              </p>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              Top 6 Gaps
            </span>
          </div>

          <div className="space-y-2.5">
            {priorities.map((item) => {
              const dom = domainMap[item.domain_id];
              return (
                <div
                  key={`${item.zone_id}-${item.indicator_id}`}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                        style={{ backgroundColor: dom?.color_hex || '#0f766e' }}
                      >
                        {dom?.short_name}
                      </span>
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        {item.zone_id}: {item.zone_short_name}
                      </span>
                      <span className="tabular-nums text-[10px] font-semibold text-slate-400">
                        {item.code}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {item.indicator_name}
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      Observed: <strong className="text-slate-700 dark:text-slate-200">{item.raw_value} {item.unit}</strong> · Target: {item.target_value} {item.unit}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="tabular-nums rounded-lg bg-rose-100/90 px-2.5 py-1 text-xs font-extrabold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                      {item.normalized_score.toFixed(1)}
                    </span>
                    <button
                      onClick={() =>
                        onOpenReportFor({
                          zone_id: item.zone_id,
                          domain_id: item.domain_id,
                          title: `Follow-up on ${item.indicator_name}`,
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Log Action
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Nagawara 6-Zone Leaderboard */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Nagawara Micro-Zone Performance Ranking
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any neighborhood pocket to isolate its metrics across the dashboard
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('map')}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
            >
              View GIS Map <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {sortedZones.map((z, idx) => {
              const isSelected = meta.selectedZone === z.id;
              return (
                <button
                  key={z.id}
                  onClick={() => onSelectZone(isSelected ? 'ALL' : z.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500/30 dark:border-teal-500 dark:bg-teal-950/40'
                      : 'border-slate-200/80 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        idx === 0
                          ? 'bg-emerald-600 text-white'
                          : idx >= sortedZones.length - 2
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {z.name}
                        </span>
                        <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                          {z.id}
                        </span>
                      </div>
                      <div className="tabular-nums mt-0.5 flex flex-wrap gap-x-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Pop: {z.population_2026.toLocaleString('en-IN')}</span>
                        <span>{z.density_tier}</span>
                        <span>{z.openIssues} active issues</span>
                      </div>
                    </div>
                  </div>

                  <div className="ml-3 flex shrink-0 flex-col items-end">
                    <span className="tabular-nums text-base font-extrabold text-slate-900 dark:text-white">
                      {z.compositeScore.toFixed(1)}
                    </span>
                    <div className="mt-1 flex gap-1">
                      {domains.map((d) => (
                        <span
                          key={d.id}
                          title={`${d.short_name}: ${z.domainScores[d.id]?.toFixed(1)}`}
                          className="h-1.5 w-3.5 rounded-full"
                          style={{
                            backgroundColor: d.color_hex,
                            opacity: Math.max(0.28, (z.domainScores[d.id] || 50) / 100),
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
