import React, { useState } from 'react';
import {
  PlusCircle,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Trash2,
  MapPin,
  ArrowRight,
  Send,
} from 'lucide-react';

const STATUS_STYLES = {
  Reported: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300',
  'Under Review': 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300',
};

const SEVERITY_STYLES = {
  High: 'bg-rose-600 text-white',
  Medium: 'bg-amber-500 text-white',
  Low: 'bg-slate-500 text-white',
};

export default function FieldSurveyView({
  data,
  onCreateReport,
  onUpdateStatus,
  onDeleteReport,
}) {
  const { reports, reportSummary, zones, domains, meta } = data;
  const zoneMap = Object.fromEntries(zones.map((z) => [z.id, z]));
  const domainMap = Object.fromEntries(domains.map((d) => [d.id, d]));

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [form, setForm] = useState({
    zone_id: meta.selectedZone === 'ALL' ? 'Z1' : meta.selectedZone,
    domain_id: 'roads',
    location_detail: '',
    title: '',
    description: '',
    severity: 'Medium',
    reported_by: 'Nagawara Field Survey Team',
  });
  const [submitting, setSubmitting] = useState(false);

  const filteredReports = reports.filter((r) => {
    if (meta.selectedZone !== 'ALL' && r.zone_id !== meta.selectedZone) return false;
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (domainFilter !== 'ALL' && r.domain_id !== domainFilter) return false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.location_detail.trim() || !form.description.trim()) return;
    setSubmitting(true);
    try {
      await onCreateReport(form);
      setForm((prev) => ({
        ...prev,
        location_detail: '',
        title: '',
        description: '',
      }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Pipeline Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Total Submissions</div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {reportSummary.total}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
            <AlertOctagon className="h-3.5 w-3.5" /> Reported
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {reportSummary.reported}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
            <Clock className="h-3.5 w-3.5" /> Under Review
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {reportSummary.underReview}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {reportSummary.resolved}
          </div>
        </div>
      </div>

      {/* Main Split: Live Submit Form + Persistent Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live Survey Submission Form */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Submit Nagawara Field Observation
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Persists immediately to SQLite via <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">POST /api/reports</code>.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Micro-Zone
                </label>
                <select
                  value={form.zone_id}
                  onChange={(e) => setForm({ ...form, zone_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.id}: {z.short_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Community Sector
                </label>
                <select
                  value={form.domain_id}
                  onChange={(e) => setForm({ ...form, domain_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {domains.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.short_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Street / Landmark in Nagawara
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Govindapura 2nd Cross / Near Lumbini Gardens"
                value={form.location_detail}
                onChange={(e) => setForm({ ...form, location_detail: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Observation / Issue Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Broken storm drain cover outside Primary School"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Field Survey Details
              </label>
              <textarea
                rows={3}
                required
                placeholder="Describe severity, household impact, or recommended BBMP/BWSSB intervention..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Severity
                </label>
                <select
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low / Routine</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Surveyor / Resident Name
                </label>
                <input
                  type="text"
                  value={form.reported_by}
                  onChange={(e) => setForm({ ...form, reported_by: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-teal-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Saving to SQLite...' : 'Submit Survey Entry'}
            </button>
          </form>
        </div>

        {/* Right: Ticket Feed & Workflow Actions */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Community Grievance & Verification Queue ({filteredReports.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Sectors</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.short_name}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                <option value="Reported">Reported</option>
                <option value="Under Review">Under Review</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredReports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500 dark:border-slate-700">
                No field survey tickets match the active filter.
              </div>
            ) : (
              filteredReports.map((rep) => {
                const z = zoneMap[rep.zone_id];
                const d = domainMap[rep.domain_id];
                const nextStatus =
                  rep.status === 'Reported'
                    ? 'Under Review'
                    : rep.status === 'Under Review'
                    ? 'Resolved'
                    : null;

                return (
                  <div
                    key={rep.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="tabular-nums rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          {rep.ticket_code}
                        </span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: d?.color_hex || '#0f766e' }}
                        >
                          {d?.short_name}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                          {rep.zone_id}: {z?.short_name}
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${SEVERITY_STYLES[rep.severity] || ''}`}>
                          {rep.severity}
                        </span>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                          STATUS_STYLES[rep.status] || ''
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>

                    <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      {rep.title}
                    </h4>
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3 text-teal-600" />
                      {rep.location_detail}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {rep.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-[11px] dark:border-slate-700/80">
                      <span className="text-slate-400">
                        Submitted by <strong className="text-slate-600 dark:text-slate-300">{rep.reported_by}</strong>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {nextStatus && (
                          <button
                            onClick={() => onUpdateStatus(rep.id, nextStatus)}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
                          >
                            Move to {nextStatus} <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        {rep.status === 'Resolved' && (
                          <button
                            onClick={() => onUpdateStatus(rep.id, 'Under Review')}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          >
                            Reopen
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteReport(rep.id)}
                          title="Delete submission"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
