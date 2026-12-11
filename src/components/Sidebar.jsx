import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  Layers,
  SlidersHorizontal,
  ClipboardList,
  BookOpenCheck,
  GraduationCap,
  Recycle,
  Route,
  Droplets,
  Building2,
  Database,
  X,
} from 'lucide-react';

export const DOMAIN_ICONS = {
  education: GraduationCap,
  sanitation: Recycle,
  roads: Route,
  water: Droplets,
  facilities: Building2,
};

const NAV_ITEMS = [
  { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard, desc: 'Ward 23 KPIs & trends' },
  { id: 'map', label: 'Nagawara GIS Map', icon: MapPin, desc: 'Zones & civic facilities' },
  { id: 'domains', label: 'Domain Explorer', icon: Layers, desc: 'All 5 indicator sectors' },
  { id: 'comparison', label: 'Zone Equity & Policy Sim', icon: SlidersHorizontal, desc: 'Compare & weight zones' },
  { id: 'survey', label: 'Field Survey & Issues', icon: ClipboardList, desc: 'Live citizen reporting' },
  { id: 'methodology', label: 'Methodology & Stack', icon: BookOpenCheck, desc: 'Formulas & architecture' },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  activeDomain,
  onSelectDomain,
  domains = [],
  openIssuesCount = 0,
  runtimeMode = 'sqlite',
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200/90 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-sky-600 text-white shadow-sm shadow-teal-600/20">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M3 17l5-6 4 4 8-10" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="20" cy="5" r="2" fill="currentColor" />
                <path d="M3 21h18" strokeLinecap="round" opacity="0.5" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  CivicPulse
                </span>
                <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-700 ring-1 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300">
                  Ward 23
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Nagawara · Bengaluru
              </p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Analytics Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile?.();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                  isActive
                    ? 'bg-teal-50/90 text-teal-900 ring-1 ring-teal-600/20 dark:bg-teal-950/50 dark:text-teal-100 dark:ring-teal-500/30'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold leading-tight">{item.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</div>
                  </div>
                </div>
                {item.id === 'survey' && openIssuesCount > 0 && (
                  <span className="tabular-nums rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                    {openIssuesCount}
                  </span>
                )}
              </button>
            );
          })}

          {/* Quick Jump to 5 Core Community Domains */}
          <div className="px-3 pt-5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            5 Core Indicator Sectors
          </div>
          <div className="space-y-1">
            {domains.map((dom) => {
              const Icon = DOMAIN_ICONS[dom.id] || Layers;
              const isSelected = activeTab === 'domains' && activeDomain === dom.id;
              return (
                <button
                  key={dom.id}
                  onClick={() => {
                    onSelectDomain(dom.id);
                    onSelectTab('domains');
                    onCloseMobile?.();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-slate-100 text-slate-900 font-semibold dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
                      style={{ backgroundColor: dom.color_hex }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">{dom.short_name}</span>
                  </span>
                  <span className="tabular-nums font-bold text-slate-700 dark:text-slate-300">
                    {dom.score.toFixed(1)}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Ward Profile & Live DB Badge */}
        <div className="border-t border-slate-200/80 p-3.5 dark:border-slate-800">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-slate-700/80 dark:bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                BBMP Ward 23 Profile
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {runtimeMode === 'portable' ? 'Portable Local' : 'Live SQLite'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Area</div>
                <div className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">2.06 sq km</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Zone / MLA</div>
                <div className="truncate font-semibold text-slate-800 dark:text-slate-200">Sarvagnanagar</div>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Database className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>30 Indicators · 6 Micro-Zones</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
