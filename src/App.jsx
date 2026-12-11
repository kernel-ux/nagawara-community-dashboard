import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Search, X } from 'lucide-react';
import {
  fetchDashboard,
  updateObservation,
  createReport,
  updateReportStatus,
  deleteReport,
  resetDemoData,
  downloadCsvReport,
  getRuntimeMode,
} from './api/client.js';
import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import ReportModal from './components/ReportModal.jsx';
import OverviewView from './components/views/OverviewView.jsx';
import NagawaraMapView from './components/views/NagawaraMapView.jsx';
import DomainExplorerView from './components/views/DomainExplorerView.jsx';
import ZoneComparisonView from './components/views/ZoneComparisonView.jsx';
import FieldSurveyView from './components/views/FieldSurveyView.jsx';
import MethodologyView from './components/views/MethodologyView.jsx';

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('overview');
  const [activeDomain, setActiveDomain] = useState('education');
  const [selectedZone, setSelectedZone] = useState('ALL');
  const [activeYear, setActiveYear] = useState(2026);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportModalPreset, setReportModalPreset] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3200);
  }, []);

  const loadData = useCallback(async (yr = activeYear, zn = selectedZone) => {
    try {
      const payload = await fetchDashboard(yr, zn);
      setData(payload);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to connect to Nagawara Civic API');
    } finally {
      setLoading(false);
    }
  }, [activeYear, selectedZone]);

  useEffect(() => {
    loadData(activeYear, selectedZone);
  }, [activeYear, selectedZone, loadData]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleSaveObservation = async (payload) => {
    await updateObservation(payload);
    await loadData(activeYear, selectedZone);
    showToast(`Updated ${payload.zone_id} reading & recalculated Ward 23 indices.`);
  };

  const handleCreateReport = async (payload) => {
    const res = await createReport(payload);
    await loadData(activeYear, selectedZone);
    showToast(`Logged ${res.report.ticket_code} into SQLite database.`);
  };

  const handleUpdateStatus = async (id, status) => {
    const res = await updateReportStatus(id, status);
    await loadData(activeYear, selectedZone);
    showToast(`Updated ${res.report.ticket_code} status to "${status}".`);
  };

  const handleDeleteReport = async (id) => {
    await deleteReport(id);
    await loadData(activeYear, selectedZone);
    showToast('Removed survey submission.', 'info');
  };

  const handleResetDemo = async () => {
    await resetDemoData();
    await loadData(activeYear, selectedZone);
    showToast('Database restored cleanly to Ward 23 baseline.');
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !data) return null;
    return {
      indicators: data.indicators.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.code.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      ),
      facilities: data.facilities.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q)
      ),
      reports: data.reports.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.location_detail.toLowerCase().includes(q) ||
          r.ticket_code.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery, data]);

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
          <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
            Loading BBMP Ward 23 — Nagawara Telemetry...
          </p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm dark:border-rose-900 dark:bg-slate-900">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            Backend Server Offline
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{error}</p>
          <button
            onClick={() => loadData()}
            className="mt-4 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const openIssuesCount = data.reportSummary.reported + data.reportSummary.underReview;

  return (
    <div className="flex min-h-screen bg-[#f4f7fa] text-slate-900 dark:bg-[#090e1a] dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeDomain={activeDomain}
        onSelectDomain={setActiveDomain}
        domains={data.domains}
        openIssuesCount={openIssuesCount}
        runtimeMode={getRuntimeMode()}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeTab={activeTab}
          zones={data.zones}
          selectedZone={selectedZone}
          onZoneChange={setSelectedZone}
          years={data.meta.availableYears}
          activeYear={activeYear}
          onYearChange={setActiveYear}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenReportModal={() => {
            setReportModalPreset({ zone_id: selectedZone });
            setReportModalOpen(true);
          }}
          onExportCsv={() => downloadCsvReport(activeYear, selectedZone)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {/* Print Header (Hidden on screen, visible on Print/PDF export) */}
          <div className="print-only-header mb-6 hidden border-b border-slate-300 pb-3">
            <h1 className="text-xl font-bold">
              CivicPulse Bengaluru — BBMP Ward 23 (Nagawara) Community Indicators Report
            </h1>
            <p className="text-xs text-slate-600">
              Active Zone: {selectedZone} · Assessment Year: {activeYear} · Generated {new Date().toLocaleDateString('en-IN')}
            </p>
          </div>

          {/* Global Instant Search Drawer */}
          {searchResults && (
            <div className="mb-6 rounded-2xl border border-teal-500/40 bg-white p-4 shadow-sm dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Search className="h-3.5 w-3.5 text-teal-600" />
                  Quick Matches for “{searchQuery}”
                </div>
                <button
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Clear <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Indicators ({searchResults.indicators.length})
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {searchResults.indicators.slice(0, 4).map((ind) => (
                      <button
                        key={ind.id}
                        onClick={() => {
                          setActiveDomain(ind.domain_id);
                          setActiveTab('domains');
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-left text-xs hover:bg-teal-50 dark:bg-slate-800"
                      >
                        <span className="truncate font-medium">{ind.name}</span>
                        <span className="tabular-nums ml-2 font-bold text-teal-700 dark:text-teal-400">
                          {ind.raw_value} {ind.unit}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Mapped Assets ({searchResults.facilities.length})
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {searchResults.facilities.slice(0, 4).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          setActiveTab('map');
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-left text-xs hover:bg-teal-50 dark:bg-slate-800"
                      >
                        <span className="truncate font-medium">{f.name}</span>
                        <span className="ml-2 shrink-0 text-[10px] font-semibold text-slate-500">
                          {f.zone_id}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Field Reports ({searchResults.reports.length})
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {searchResults.reports.slice(0, 4).map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          setActiveTab('survey');
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-left text-xs hover:bg-teal-50 dark:bg-slate-800"
                      >
                        <span className="truncate font-medium">{r.title}</span>
                        <span className="ml-2 shrink-0 text-[10px] font-semibold text-amber-600">
                          {r.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active View Router */}
          {activeTab === 'overview' && (
            <OverviewView
              data={data}
              onSelectDomain={setActiveDomain}
              onSelectZone={setSelectedZone}
              onNavigateTab={setActiveTab}
              onOpenReportFor={(preset) => {
                setReportModalPreset(preset);
                setReportModalOpen(true);
              }}
            />
          )}

          {activeTab === 'map' && (
            <NagawaraMapView
              data={data}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onNavigateTab={setActiveTab}
              onOpenReportFor={(preset) => {
                setReportModalPreset(preset);
                setReportModalOpen(true);
              }}
            />
          )}

          {activeTab === 'domains' && (
            <DomainExplorerView
              data={data}
              activeDomain={activeDomain}
              onSelectDomain={setActiveDomain}
              onSaveObservation={handleSaveObservation}
            />
          )}

          {activeTab === 'comparison' && (
            <ZoneComparisonView
              data={data}
              onSelectZone={setSelectedZone}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'survey' && (
            <FieldSurveyView
              data={data}
              onCreateReport={handleCreateReport}
              onUpdateStatus={handleUpdateStatus}
              onDeleteReport={handleDeleteReport}
            />
          )}

          {activeTab === 'methodology' && (
            <MethodologyView meta={data.meta} onResetDemo={handleResetDemo} />
          )}
        </main>
      </div>

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        zones={data.zones}
        domains={data.domains}
        preset={reportModalPreset}
        onSubmit={handleCreateReport}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-teal-500/30 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg dark:bg-teal-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
