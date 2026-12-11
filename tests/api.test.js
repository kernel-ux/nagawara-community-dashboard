import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppServer } from '../server/index.js';
import { seedDatabase } from '../server/seed.js';
import { standaloneEngine } from '../src/api/standaloneEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let server;
let baseUrl;

describe('Nagawara Ward 23 Dashboard Full-Stack API', () => {
  before(async () => {
    seedDatabase({ reset: true });
    server = createAppServer();
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    seedDatabase({ reset: true });
    await new Promise((resolve) => server.close(resolve));
  });

  it('serves health metadata and expected entity counts', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.counts.zones, 6);
    assert.equal(body.counts.domains, 5);
    assert.equal(body.counts.indicators, 30);
    assert.equal(body.counts.observations, 900);
    assert.equal(body.counts.facilities, 18);
  });

  it('returns complete dashboard payload for Ward 23 and single micro-zones', async () => {
    const resAll = await fetch(`${baseUrl}/api/dashboard?year=2026&zone=ALL`);
    assert.equal(resAll.status, 200);
    const allData = await resAll.json();
    assert.equal(allData.domains.length, 5);
    assert.equal(allData.zones.length, 6);
    assert.equal(allData.indicators.length, 30);
    assert.equal(allData.trends.length, 5);
    assert.ok(allData.meta.compositeScore > 50 && allData.meta.compositeScore <= 100);

    const resGov = await fetch(`${baseUrl}/api/dashboard?year=2026&zone=Z2`);
    assert.equal(resGov.status, 200);
    const govData = await resGov.json();
    assert.equal(govData.meta.selectedZone, 'Z2');
    assert.notEqual(govData.meta.compositeScore, allData.meta.compositeScore);
  });

  it('recalculates normalized score & zone score when updating an observation', async () => {
    const patchRes = await fetch(`${baseUrl}/api/observations`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        indicator_id: 'san_ugd',
        zone_id: 'Z2',
        year: 2026,
        raw_value: 95,
      }),
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json();
    assert.equal(updated.normalized_score, 100);

    const dashRes = await fetch(`${baseUrl}/api/dashboard?year=2026&zone=Z2`);
    const dash = await dashRes.json();
    const ugd = dash.indicators.find((i) => i.id === 'san_ugd');
    assert.equal(ugd.raw_value, 95);
    assert.equal(ugd.normalized_score, 100);
  });

  it('supports full report creation, workflow update, and deletion', async () => {
    const createRes = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        zone_id: 'Z5',
        domain_id: 'water',
        location_detail: 'Nagavara Lake Eastern Bund',
        title: 'Test silt trap inspection log',
        description: 'Automated verification entry for SQLite persistence.',
        severity: 'Medium',
        reported_by: 'Test Runner',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.report.status, 'Reported');

    const patchRes = await fetch(`${baseUrl}/api/reports/${created.report.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Resolved' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.report.status, 'Resolved');

    const delRes = await fetch(`${baseUrl}/api/reports/${created.report.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);
  });

  it('exports valid CSV and resets cleanly to baseline', async () => {
    const csvRes = await fetch(`${baseUrl}/api/export.csv?year=2026&zone=ALL`);
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.match(csvText, /EDU-01/);
    assert.match(csvText, /SAN-03/);

    const resetRes = await fetch(`${baseUrl}/api/reset`, { method: 'POST' });
    assert.equal(resetRes.status, 200);
    const resetBody = await resetRes.json();
    assert.equal(resetBody.ok, true);
    assert.equal(resetBody.counts.reports, 8);
  });

  it('serves built frontend index.html at root', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /CivicPulse Bengaluru/);
  });

  it('maintains exact mathematical parity in standaloneEngine & valid portable HTML', async () => {
    const serverRes = await fetch(`${baseUrl}/api/dashboard?year=2026&zone=ALL`);
    const serverDash = await serverRes.json();

    // Provide minimal browser localStorage shim in Node
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v)),
      },
    };
    standaloneEngine.reset();
    const localDash = standaloneEngine.getDashboard(2026, 'ALL');
    assert.equal(localDash.meta.compositeScore, serverDash.meta.compositeScore);
    assert.equal(localDash.indicators.length, 30);

    const created = standaloneEngine.createReport({
      zone_id: 'Z1',
      domain_id: 'roads',
      location_detail: 'Nagavara Main Circle',
      title: 'Portable mode test',
      description: 'Verifies offline local engine write & delete.',
      severity: 'Low',
    });
    assert.equal(created.report.status, 'Reported');
    standaloneEngine.deleteReport(created.report.id);

    const portablePath = path.resolve(__dirname, '../nagawara-ward23-portable.html');
    assert.ok(fs.existsSync(portablePath), 'Portable HTML file should exist');
    const html = fs.readFileSync(portablePath, 'utf8');
    assert.match(html, /<style>.*<\/style>/s);
    assert.match(html, /<script>.*<\/script>/s);
    assert.ok(!html.includes('/assets/'), 'Portable HTML must not reference external /assets/');
  });
});
