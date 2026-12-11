import React, { useState } from 'react';
import {
  BookOpenCheck,
  Database,
  Server,
  Calculator,
  RotateCcw,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';

export default function MethodologyView({ meta, onResetDemo }) {
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetDemo();
      setConfirming(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Problem Statement Banner */}
      <div className="rounded-2xl border border-teal-500/30 bg-gradient-to-br from-teal-700 to-sky-800 p-6 text-white shadow-sm">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
          <BookOpenCheck className="h-3.5 w-3.5" />
          Academic Problem Statement & Scope
        </div>
        <h2 className="mt-3 text-xl font-bold sm:text-2xl">
          “Develop a dashboard presenting selected community indicators such as education, sanitation, roads, water and public facilities.”
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-teal-50/90">
          Implemented as a full-stack civic intelligence application anchored to <strong>BBMP Ward No. 23 — Nagavara (Nagawara), Bengaluru</strong> (Byatarayanapura Zone, Sarvagnanagar Constituency), covering 6 micro-zones, 30 normalized indicators across 2022–2026, 18 geo-referenced assets, and persistent field survey operations.
        </p>
      </div>

      {/* Mathematical Normalization & Composite Index */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Indicator Normalization & Composite Math
            </h3>
          </div>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
            Because community indicators use heterogeneous physical units (%, student-teacher ratio, defects/km, min/km, sq m/capita), every observation is normalized onto a unified <strong>0–100 Civic Achievement Scale</strong>:
          </p>

          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                1. Benefit Indicators (Higher is Better)
              </div>
              <div className="mt-1 font-mono text-[11px] text-teal-700 dark:text-teal-300">
                Score = clamp( ((x - W) / (T - W)) * 100, 0, 100 )
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Examples: Literacy %, Cauvery Water Coverage %, LED Uptime %, Source Waste Segregation %.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                2. Cost / Stress Indicators (Lower is Better)
              </div>
              <div className="mt-1 font-mono text-[11px] text-sky-700 dark:text-sky-300">
                Score = clamp( ((W_max - x) / (W_max - T)) * 100, 0, 100 )
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Examples: Potholes/km, Student-Teacher Ratio, Peak Travel Time (min/km), Summer Tanker Reliance %.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                3. Ward & Zone Composite Index (CHI)
              </div>
              <div className="mt-1 font-mono text-[11px] text-indigo-700 dark:text-indigo-300">
                CHI = Sum( w_d * DomainScore_d ) / Sum( w_d )
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Equal weights (w = 1.0) on Executive Overview; adjustable interactively in Zone Equity & Policy Simulator. Ward totals weight micro-zones by 2026 population.
              </p>
            </div>
          </div>
        </div>

        {/* Full-Stack Architecture & Data Provenance */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-sky-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                System Architecture & Data Provenance
              </h3>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    Frontend Presentation Tier
                  </div>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    React 19 + Vite + Tailwind CSS + Lucide Icons + custom interactive SVG GIS Ward Map, Radar Polygon, Multi-Year Crosshair Spline Chart, and Radial Gauge.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    REST API & Persistent Relational Storage
                  </div>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    Node.js HTTP Server (<code className="rounded bg-slate-100 px-1 dark:bg-slate-800">server/index.js</code>) backed by built-in SQLite WAL (<code className="rounded bg-slate-100 px-1 dark:bg-slate-800">node:sqlite</code>) storing 900 indicator observations, 18 mapped facilities, and live field reports.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    Nagawara Data Calibration Notice
                  </div>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    Ward profile metrics (Ward 23, 2.06 sq km, Census 2011 population 35,264, sub-localities Govindapura, Irshad Nagar, Byrappa Layout, Nagavara Lake, Manyata/ORR, Metro Pink/Blue interchange) reflect real municipal boundaries. Micro-zone 2022–2026 statistical series represent a calibrated academic field-survey dataset modeled on BBMP/BWSSB urban assessments.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Demo Reset Utility for Live Presentations */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/30">
            <div>
              <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                Presentation Demo Reset
              </div>
              <div className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                Restore baseline SQLite readings & default 8 field reports before evaluation.
              </div>
            </div>

            {!confirming ? (
              <button
                onClick={() => setConfirming(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Baseline Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  disabled={resetting}
                  onClick={handleReset}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {resetting ? 'Resetting...' : 'Confirm Reset'}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
