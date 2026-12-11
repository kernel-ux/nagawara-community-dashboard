import { standaloneEngine } from './standaloneEngine.js';

const API_BASE = '/api';

// Automatically detect whether a live Node+SQLite backend is serving /api,
// or if we are running as a portable HTML file / static host (file:// or GitHub Pages / Netlify).
const isStaticHost =
  window.location.protocol === 'file:' ||
  window.location.hostname.endsWith('.github.io') ||
  window.location.hostname.endsWith('.netlify.app');

let runtimeMode = isStaticHost ? 'portable' : null;

export function getRuntimeMode() {
  return runtimeMode || 'sqlite';
}

async function ensureMode() {
  if (runtimeMode) return runtimeMode;
  try {
    const res = await fetch(`${API_BASE}/health`, { method: 'GET' });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      runtimeMode = 'sqlite';
      return runtimeMode;
    }
  } catch {
    // Network / static fallback
  }
  runtimeMode = 'portable';
  return runtimeMode;
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function fetchDashboard(year = 2026, zone = 'ALL') {
  const mode = await ensureMode();
  if (mode === 'portable') {
    return standaloneEngine.getDashboard(year, zone);
  }
  const params = new URLSearchParams({ year: String(year), zone });
  const res = await fetch(`${API_BASE}/dashboard?${params.toString()}`);
  return handleResponse(res);
}

export async function updateObservation(payload) {
  const mode = await ensureMode();
  if (mode === 'portable') {
    return standaloneEngine.updateObservation(payload);
  }
  const res = await fetch(`${API_BASE}/observations`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function createReport(payload) {
  const mode = await ensureMode();
  if (mode === 'portable') {
    return standaloneEngine.createReport(payload);
  }
  const res = await fetch(`${API_BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updateReportStatus(id, status) {
  const mode = await ensureMode();
  if (mode === 'portable') {
    return standaloneEngine.updateReportStatus(id, status);
  }
  const res = await fetch(`${API_BASE}/reports/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
}

export async function deleteReport(id) {
  const mode = await ensureMode();
  if (mode === 'portable') {
    return standaloneEngine.deleteReport(id);
  }
  const res = await fetch(`${API_BASE}/reports/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export async function resetDemoData() {
  const mode = await ensureMode();
  if (mode === 'portable') {
    return standaloneEngine.reset();
  }
  const res = await fetch(`${API_BASE}/reset`, {
    method: 'POST',
  });
  return handleResponse(res);
}

export async function downloadCsvReport(year = 2026, zone = 'ALL') {
  const mode = await ensureMode();
  const filename = `nagawara_ward23_${zone}_${year}.csv`;

  if (mode === 'sqlite') {
    const params = new URLSearchParams({ year: String(year), zone });
    const link = document.createElement('a');
    link.href = `${API_BASE}/export.csv?${params.toString()}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  const csvText = standaloneEngine.generateCsv(year, zone);
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
