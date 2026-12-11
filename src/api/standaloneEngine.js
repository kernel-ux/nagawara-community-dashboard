import {
  ZONES,
  DOMAINS,
  INDICATORS,
  FACILITIES,
  INITIAL_REPORTS,
  buildInitialObservations,
} from '../../shared/nagawaraData.js';
import { computeNormalizedScore, round1 } from '../../shared/metrics.js';
import { computeDashboardFromData, generateCsvFromPayload } from '../../shared/aggregator.js';

const STORAGE_KEY = 'civicpulse_nagawara_ward23_v1';

let memoryState = null;

function buildDefaultState() {
  return {
    observations: buildInitialObservations(),
    reports: INITIAL_REPORTS.map((r) => ({ ...r })),
    nextReportId: INITIAL_REPORTS.length + 1,
  };
}

function loadState() {
  if (memoryState) return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.observations) && Array.isArray(parsed.reports)) {
        memoryState = parsed;
        return memoryState;
      }
    }
  } catch {
    // Ignore storage access errors in restricted viewers
  }
  memoryState = buildDefaultState();
  return memoryState;
}

function saveState(state) {
  memoryState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fallback gracefully to in-memory state
  }
}

export const standaloneEngine = {
  getDashboard(year = 2026, zone = 'ALL') {
    const state = loadState();
    return computeDashboardFromData({
      zones: ZONES,
      domains: DOMAINS,
      indicators: INDICATORS,
      observations: state.observations,
      facilities: FACILITIES,
      reports: [...state.reports].sort((a, b) => b.id - a.id),
      yearParam: year,
      zoneParam: zone,
    });
  },

  updateObservation({ indicator_id, zone_id, year, raw_value }) {
    const state = loadState();
    const ind = INDICATORS.find((i) => i.id === indicator_id);
    if (!ind) throw new Error('Indicator not found');

    const numVal = round1(Number(raw_value));
    const norm = computeNormalizedScore(numVal, ind.target_value, ind.direction, ind.worst_bound);
    const yr = Number(year);

    const existing = state.observations.find(
      (o) => o.indicator_id === indicator_id && o.zone_id === zone_id && o.year === yr
    );
    if (existing) {
      existing.raw_value = numVal;
      existing.normalized_score = norm;
      existing.updated_at = new Date().toISOString();
    } else {
      state.observations.push({
        indicator_id,
        zone_id,
        year: yr,
        raw_value: numVal,
        normalized_score: norm,
        updated_at: new Date().toISOString(),
      });
    }
    saveState(state);
    return { ok: true, indicator_id, zone_id, year: yr, raw_value: numVal, normalized_score: norm };
  },

  createReport(payload) {
    const state = loadState();
    const id = state.nextReportId || state.reports.length + 1;
    state.nextReportId = id + 1;
    const ticket_code = `NGR-2026-${100 + id}`;
    const severity = ['High', 'Medium', 'Low'].includes(payload.severity) ? payload.severity : 'Medium';
    const impact_delta = severity === 'High' ? -2.0 : severity === 'Medium' ? -1.2 : -0.5;

    const created = {
      id,
      ticket_code,
      zone_id: payload.zone_id,
      domain_id: payload.domain_id,
      location_detail: String(payload.location_detail).trim(),
      title: String(payload.title).trim(),
      description: String(payload.description).trim(),
      severity,
      status: 'Reported',
      reported_by: String(payload.reported_by || 'Field Survey User').trim(),
      impact_delta,
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
    state.reports.unshift(created);
    saveState(state);
    return { report: created };
  },

  updateReportStatus(id, status) {
    const state = loadState();
    const target = state.reports.find((r) => r.id === Number(id));
    if (!target) throw new Error('Report not found');
    target.status = status;
    saveState(state);
    return { report: target };
  },

  deleteReport(id) {
    const state = loadState();
    state.reports = state.reports.filter((r) => r.id !== Number(id));
    saveState(state);
    return { ok: true, deletedId: id };
  },

  reset() {
    const fresh = buildDefaultState();
    saveState(fresh);
    return { ok: true, seeded: true };
  },

  generateCsv(year = 2026, zone = 'ALL') {
    const payload = this.getDashboard(year, zone);
    return generateCsvFromPayload(payload);
  },
};
