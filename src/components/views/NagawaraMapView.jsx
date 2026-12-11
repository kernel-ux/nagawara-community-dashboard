import React, { useState } from 'react';
import {
  Layers,
  TrainFront,
  Waves,
  MapPin,
  Building,
  CheckCircle2,
  AlertCircle,
  Filter,
  Users,
} from 'lucide-react';
import { DOMAIN_ICONS } from '../Sidebar.jsx';

function getZoneFillColor(score) {
  if (score >= 82) return { fill: 'rgba(16, 185, 129, 0.28)', stroke: '#059669', badge: 'bg-emerald-600' };
  if (score >= 74) return { fill: 'rgba(14, 165, 233, 0.25)', stroke: '#0284c7', badge: 'bg-sky-600' };
  if (score >= 66) return { fill: 'rgba(245, 158, 11, 0.26)', stroke: '#d97706', badge: 'bg-amber-600' };
  return { fill: 'rgba(244, 63, 94, 0.26)', stroke: '#e11d48', badge: 'bg-rose-600' };
}

export default function NagawaraMapView({
  data,
  selectedZone,
  onSelectZone,
  onNavigateTab,
  onOpenReportFor,
}) {
  const { zones, domains, facilities, reports } = data;

  const [layerMode, setLayerMode] = useState('composite');
  const [showFacilities, setShowFacilities] = useState(true);
  const [showTransit, setShowTransit] = useState(true);
  const [facilityFilter, setFacilityFilter] = useState('ALL');
  const [focusedZoneId, setFocusedZoneId] = useState(
    selectedZone !== 'ALL' ? selectedZone : 'Z1'
  );
  const [selectedFacilityId, setSelectedFacilityId] = useState(null);
  const [hoveredFacility, setHoveredFacility] = useState(null);

  const domainMap = Object.fromEntries(domains.map((d) => [d.id, d]));

  const activeZone = zones.find((z) => z.id === focusedZoneId) || zones[0];
  const activeFacility = facilities.find((f) => f.id === selectedFacilityId) || null;

  const visibleFacilities = facilities.filter(
    (f) => facilityFilter === 'ALL' || f.domain_id === facilityFilter
  );

  const getScoreForZone = (z) =>
    layerMode === 'composite' ? z.compositeScore : z.domainScores[layerMode] ?? 0;

  const zoneFacilities = facilities.filter((f) => f.zone_id === activeZone?.id);
  const zoneReports = reports.filter(
    (r) => r.zone_id === activeZone?.id && r.status !== 'Resolved'
  );

  return (
    <div className="space-y-5">
      {/* Top Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            <Layers className="h-3.5 w-3.5 text-teal-600" />
            Choropleth Layer:
          </span>
          <button
            onClick={() => setLayerMode('composite')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
              layerMode === 'composite'
                ? 'bg-slate-900 text-white dark:bg-teal-600'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Composite CHI
          </button>
          {domains.map((d) => (
            <button
              key={d.id}
              onClick={() => setLayerMode(d.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                layerMode === d.id
                  ? 'text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
              style={layerMode === d.id ? { backgroundColor: d.color_hex } : undefined}
            >
              {d.short_name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowTransit((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              showTransit
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-200 text-slate-500 dark:border-slate-700'
            }`}
          >
            <TrainFront className="h-3.5 w-3.5" />
            ORR & Metro Lines
          </button>

          <button
            onClick={() => setShowFacilities((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              showFacilities
                ? 'border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                : 'border-slate-200 text-slate-500 dark:border-slate-700'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            Civic Pins ({visibleFacilities.length})
          </button>

          <div className="flex items-center gap-1">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Asset Sectors</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.short_name} Assets
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive SVG Map + Inspector Drawer */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Spatial Map Canvas */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              BBMP Ward 23 Spatial Boundaries · Click any zone polygon or civic pin to inspect
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/50 ring-1 ring-emerald-600" /> ≥82 Optimal
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/45 ring-1 ring-sky-600" /> 74–81
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/45 ring-1 ring-amber-600" /> 66–73
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/45 ring-1 ring-rose-600" /> &lt;66 Priority
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
            {/* Subtle Map Grid Pattern */}
            <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
              <defs>
                <pattern id="wardGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-200/70 dark:text-slate-800/70"
                    strokeWidth="0.7"
                  />
                </pattern>
                <linearGradient id="lakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.8" />
                </linearGradient>
              </defs>

              <rect width="800" height="560" fill="url(#wardGrid)" />

              {/* Compass Rose Top Right */}
              <g transform="translate(748, 44)">
                <circle r="18" fill="rgba(255,255,255,0.8)" stroke="#94a3b8" strokeWidth="1" />
                <path d="M 0 -13 L 4 0 L 0 -3 L -4 0 Z" fill="#0f766e" />
                <path d="M 0 13 L 4 0 L 0 3 L -4 0 Z" fill="#94a3b8" />
                <text y="-19" textAnchor="middle" className="fill-slate-600 text-[9px] font-bold">
                  N
                </text>
              </g>

              {/* Surrounding Locality Context Labels */}
              <text x="64" y="34" className="fill-slate-400 text-[10px] font-semibold tracking-wider uppercase">
                ← Towards Hebbal Flyover
              </text>
              <text x="530" y="36" className="fill-slate-400 text-[10px] font-semibold tracking-wider uppercase">
                Manyata & Thanisandra North ↑
              </text>
              <text x="60" y="544" className="fill-slate-400 text-[10px] font-semibold tracking-wider uppercase">
                HBR Layout Border ↙
              </text>
              <text x="560" y="544" className="fill-slate-400 text-[10px] font-semibold tracking-wider uppercase">
                Shampura / Tannery Rd ↘
              </text>

              {/* Zone Choropleth Polygons */}
              {zones.map((z) => {
                const score = getScoreForZone(z);
                const palette = getZoneFillColor(score);
                const isFocused = focusedZoneId === z.id;
                const isGlobalFilter = selectedZone === z.id;

                return (
                  <g
                    key={z.id}
                    className="cursor-pointer transition-opacity"
                    onClick={() => {
                      setFocusedZoneId(z.id);
                      setSelectedFacilityId(null);
                    }}
                  >
                    <path
                      d={z.map_path}
                      fill={palette.fill}
                      stroke={isFocused || isGlobalFilter ? '#0f172a' : palette.stroke}
                      strokeWidth={isFocused ? 3 : 1.75}
                      className="transition-all duration-300 hover:brightness-95 dark:stroke-slate-200"
                      style={{
                        stroke: isFocused ? '#0f766e' : palette.stroke,
                      }}
                    />
                  </g>
                );
              })}

              {/* Nagavara Lake Water Body inside Z5 */}
              <g pointerEvents="none">
                <path
                  d="M 76,110 Q 128,66 212,92 Q 236,126 196,154 Q 134,166 86,142 Z"
                  fill="url(#lakeGrad)"
                  stroke="#0369a1"
                  strokeWidth="1.5"
                />
                <path d="M 110,115 Q 140,108 175,118" stroke="#e0f2fe" strokeWidth="1.3" fill="none" strokeLinecap="round" />
                <path d="M 102,130 Q 145,126 184,134" stroke="#e0f2fe" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.8" />
                <text x="148" y="106" textAnchor="middle" className="fill-white text-[10px] font-bold drop-shadow">
                  Nagavara Lake
                </text>
                <text x="148" y="146" textAnchor="middle" className="fill-sky-50 text-[8px] font-semibold">
                  Lumbini Gardens
                </text>
              </g>

              {/* Embassy Manyata Tech Park Boundary Badge */}
              <g pointerEvents="none">
                <rect
                  x="275"
                  y="64"
                  width="150"
                  height="46"
                  rx="8"
                  fill="rgba(15, 23, 42, 0.08)"
                  stroke="#475569"
                  strokeDasharray="4 3"
                  strokeWidth="1.2"
                />
                <text x="350" y="84" textAnchor="middle" className="fill-slate-700 text-[9.5px] font-bold dark:fill-slate-200">
                  EMBASSY MANYATA
                </text>
                <text x="350" y="98" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-medium dark:fill-slate-400">
                  Business Park Corridor
                </text>
              </g>

              {/* Arterial Roads & Namma Metro Lines */}
              {showTransit && (
                <g pointerEvents="none">
                  {/* Outer Ring Road (ORR) */}
                  <path
                    d="M 28,184 Q 240,198 470,188 T 772,172"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="9"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                  <path
                    d="M 28,184 Q 240,198 470,188 T 772,172"
                    fill="none"
                    stroke="#f8fafc"
                    strokeWidth="1.5"
                    strokeDasharray="8 6"
                  />
                  <rect x="234" y="176" width="128" height="16" rx="4" fill="#1e293b" opacity="0.88" />
                  <text x="298" y="187" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                    OUTER RING ROAD (ORR)
                  </text>

                  {/* Thanisandra Main Road */}
                  <path d="M 442,188 L 622,52" stroke="#64748b" strokeWidth="4.5" opacity="0.7" />
                  <text
                    x="536"
                    y="108"
                    transform="rotate(-38 536 108)"
                    textAnchor="middle"
                    className="fill-slate-700 text-[8.5px] font-bold dark:fill-slate-300"
                  >
                    Thanisandra Main Rd
                  </text>

                  {/* Nagavara Main Road */}
                  <path d="M 398,192 L 346,356 L 382,520" stroke="#64748b" strokeWidth="4" fill="none" opacity="0.65" />
                  <text
                    x="336"
                    y="330"
                    transform="rotate(-76 336 330)"
                    textAnchor="middle"
                    className="fill-slate-700 text-[8px] font-bold dark:fill-slate-300"
                  >
                    Nagavara Main Rd
                  </text>

                  {/* Shampura Main Road */}
                  <path d="M 520,285 L 625,508" stroke="#64748b" strokeWidth="3.5" opacity="0.6" />

                  {/* Namma Metro Blue Line (ORR Elevated) */}
                  <path
                    d="M 32,193 Q 240,206 470,196 T 770,180"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.8"
                    strokeDasharray="5 3"
                  />

                  {/* Namma Metro Pink Line (Underground to Nagavara) */}
                  <path
                    d="M 416,535 L 416,188"
                    fill="none"
                    stroke="#db2777"
                    strokeWidth="2.8"
                    strokeDasharray="5 3"
                  />

                  {/* Nagavara Interchange Station Badge */}
                  <g transform="translate(416, 188)">
                    <circle r="10" fill="#ffffff" stroke="#db2777" strokeWidth="2.5" />
                    <circle r="4.5" fill="#2563eb" />
                    <rect x="13" y="-11" width="114" height="22" rx="5" fill="#0f172a" opacity="0.92" />
                    <text x="70" y="3" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                      Nagavara Metro (Pink/Blue)
                    </text>
                  </g>
                </g>
              )}

              {/* Zone Labels & Live Score Pills */}
              {zones.map((z) => {
                const score = getScoreForZone(z);
                const palette = getZoneFillColor(score);
                const isFocused = focusedZoneId === z.id;
                return (
                  <g
                    key={`lbl-${z.id}`}
                    transform={`translate(${z.label_x}, ${z.label_y})`}
                    className="cursor-pointer"
                    onClick={() => {
                      setFocusedZoneId(z.id);
                      setSelectedFacilityId(null);
                    }}
                  >
                    <rect
                      x="-58"
                      y="-18"
                      width="116"
                      height="36"
                      rx="8"
                      fill={isFocused ? '#0f172a' : 'rgba(255,255,255,0.92)'}
                      stroke={palette.stroke}
                      strokeWidth={isFocused ? 2 : 1.2}
                    />
                    <text
                      y="-2"
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        isFocused ? 'fill-white' : 'fill-slate-800'
                      }`}
                    >
                      {z.id}: {z.short_name}
                    </text>
                    <text
                      y="12"
                      textAnchor="middle"
                      className={`tabular-nums text-[10px] font-extrabold ${
                        isFocused ? 'fill-teal-300' : 'fill-teal-700'
                      }`}
                    >
                      Score {score.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* 18 Civic Facility Pins */}
              {showFacilities &&
                visibleFacilities.map((fac) => {
                  const dom = domainMap[fac.domain_id];
                  const isSelected = selectedFacilityId === fac.id;
                  const isHovered = hoveredFacility?.id === fac.id;
                  return (
                    <g
                      key={fac.id}
                      transform={`translate(${fac.map_x}, ${fac.map_y})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredFacility(fac)}
                      onMouseLeave={() => setHoveredFacility(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFacilityId(fac.id);
                        setFocusedZoneId(fac.zone_id);
                      }}
                    >
                      {isSelected && (
                        <circle
                          r="14"
                          fill={dom?.color_hex || '#0f766e'}
                          opacity="0.28"
                          className="animate-ping"
                        />
                      )}
                      <circle
                        r={isSelected || isHovered ? 9 : 6.8}
                        fill={dom?.color_hex || '#0f766e'}
                        stroke="#ffffff"
                        strokeWidth="2.2"
                      />
                    </g>
                  );
                })}
            </svg>

            {/* Map Hover Pin Floating Tooltip */}
            {hoveredFacility && (
              <div className="pointer-events-none absolute bottom-3 left-3 max-w-xs rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95">
                <div className="font-bold text-slate-900 dark:text-white">
                  {hoveredFacility.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {hoveredFacility.category} · {hoveredFacility.status}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Telemetry Inspector Panel */}
        <div className="flex flex-col gap-4 xl:col-span-4">
          {/* Selected Facility Card (if pin clicked) */}
          {activeFacility ? (
            <div className="rounded-2xl border border-teal-500/40 bg-white p-5 shadow-2xs dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                    style={{ backgroundColor: domainMap[activeFacility.domain_id]?.color_hex }}
                  >
                    {activeFacility.category}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                    {activeFacility.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeFacility.address}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedFacilityId(null)}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  Back to Zone
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                  <div className="text-[10px] text-slate-500">Status</div>
                  <div className="mt-0.5 flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100">
                    {activeFacility.status === 'Operational' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    {activeFacility.status}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                  <div className="text-[10px] text-slate-500">Utilization</div>
                  <div className="tabular-nums mt-0.5 font-bold text-slate-800 dark:text-slate-100">
                    {activeFacility.utilization_pct}% capacity
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  Capacity: {activeFacility.capacity_label}
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{activeFacility.notes}</p>
              </div>
            </div>
          ) : null}

          {/* Focused Zone Inspector */}
          {activeZone && (
            <div className="flex-1 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-teal-600 px-2 py-0.5 text-xs font-extrabold text-white">
                      {activeZone.id}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {activeZone.density_tier}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                    {activeZone.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="tabular-nums text-2xl font-extrabold text-teal-700 dark:text-teal-400">
                    {activeZone.compositeScore.toFixed(1)}
                  </div>
                  <div className="text-[10px] font-medium text-slate-400">Zone CHI</div>
                </div>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {activeZone.description}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs dark:bg-slate-800/60">
                <div>
                  <div className="text-[10px] text-slate-500">Est. Pop</div>
                  <div className="tabular-nums font-bold text-slate-800 dark:text-slate-100">
                    {activeZone.population_2026.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Households</div>
                  <div className="tabular-nums font-bold text-slate-800 dark:text-slate-100">
                    {activeZone.households.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Area</div>
                  <div className="tabular-nums font-bold text-slate-800 dark:text-slate-100">
                    {activeZone.area_sq_km} km²
                  </div>
                </div>
              </div>

              {/* 5 Domain Scores Breakdown */}
              <div className="mt-4 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sector Scores in {activeZone.short_name}
                </div>
                {domains.map((d) => {
                  const Icon = DOMAIN_ICONS[d.id] || Building;
                  const val = activeZone.domainScores[d.id] ?? 0;
                  return (
                    <div key={d.id}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                          <Icon className="h-3.5 w-3.5" style={{ color: d.color_hex }} />
                          {d.short_name}
                        </span>
                        <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                          {val.toFixed(1)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${val}%`, backgroundColor: d.color_hex }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mapped Facilities in this Zone */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Mapped Assets ({zoneFacilities.length})</span>
                  <span>{zoneReports.length} Open Tickets</span>
                </div>
                <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {zoneFacilities.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFacilityId(f.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-200/80 px-2.5 py-1.5 text-left text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                    >
                      <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                        {f.name}
                      </span>
                      <span className="ml-2 shrink-0 text-[10px] font-semibold text-teal-700 dark:text-teal-400">
                        {f.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    onSelectZone(activeZone.id);
                    onNavigateTab('overview');
                  }}
                  className="flex-1 rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Filter Dashboard to {activeZone.id}
                </button>
                <button
                  onClick={() =>
                    onOpenReportFor({
                      zone_id: activeZone.id,
                      domain_id: layerMode === 'composite' ? 'roads' : layerMode,
                    })
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Log Survey Here
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
