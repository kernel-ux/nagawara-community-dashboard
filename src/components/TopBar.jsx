import React from 'react';
import {
  Menu,
  Search,
  Download,
  Printer,
  Sun,
  Moon,
  PlusCircle,
  MapPin,
  Calendar,
} from 'lucide-react';

const TAB_TITLES = {
  overview: {
    title: 'Executive Ward Intelligence',
    subtitle: 'Nagawara (BBMP Ward 23) composite civic health across 5 core community pillars',
  },
  map: {
    title: 'Nagawara Ward 23 Spatial GIS Map',
    subtitle: 'Interactive micro-zone choropleth, ORR/Metro corridors, and 18 mapped public assets',
  },
  domains: {
    title: 'Sectoral Indicator Deep Dive',
    subtitle: 'Granular metrics, BBMP/BWSSB targets, and live observation auditing',
  },
  comparison: {
    title: 'Zone Equity & Policy Weight Simulator',
    subtitle: 'Micro-zone disparity matrix and interactive priority-weighting engine',
  },
  survey: {
    title: 'Citizen Survey & Field Issue Console',
    subtitle: 'Real-time community grievance tracking backed by persistent SQLite storage',
  },
  methodology: {
    title: 'Methodology, Data & Architecture',
    subtitle: 'Normalization mathematics, Census/BBMP baselines, and full-stack REST overview',
  },
};

export default function TopBar({
  activeTab,
  zones,
  selectedZone,
  onZoneChange,
  years,
  activeYear,
  onYearChange,
  searchQuery,
  onSearchChange,
  darkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  onOpenReportModal,
  onExportCsv,
}) {
  const headerInfo = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Left Title & Mobile Toggle */}
        <div className="flex items-start gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="mt-0.5 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              {headerInfo.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {headerInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Global Search */}
          <div className="relative flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search indicators, roads..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-teal-400"
            />
          </div>

          {/* Zone Selector */}
          <div className="relative flex items-center">
            <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <select
              value={selectedZone}
              onChange={(e) => onZoneChange(e.target.value)}
              aria-label="Select Nagawara micro-zone"
              className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-7 pl-8 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Nagawara (Ward 23)</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.id}: {z.short_name}
                </option>
              ))}
            </select>
          </div>

          {/* Year Segmented Pill */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <Calendar className="mx-1.5 h-3.5 w-3.5 text-slate-400 hidden sm:block" />
            {years.map((yr) => (
              <button
                key={yr}
                onClick={() => onYearChange(yr)}
                className={`tabular-nums rounded-md px-2 py-1 text-xs font-semibold transition-all ${
                  activeYear === yr
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          {/* Quick Actions */}
          <button
            onClick={onExportCsv}
            title="Download Nagawara Indicators CSV"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden md:inline">CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            title="Print or Save PDF Ward Report"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden md:inline">Print</span>
          </button>

          <button
            onClick={onToggleDarkMode}
            title={darkMode ? 'Switch to Daylight Projector Mode' : 'Switch to Dark Mode'}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            onClick={onOpenReportModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-teal-700 active:scale-[0.99]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Log Survey</span>
          </button>
        </div>
      </div>
    </header>
  );
}
