import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getDb, getDbPath } from './db.js';
import { seedDatabase } from './seed.js';
import { computeNormalizedScore, round1 } from '../shared/metrics.js';
import { computeDashboardFromData, generateCsvFromPayload } from '../shared/aggregator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 3000);
const IS_DEV = process.argv.includes('--dev');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function buildDashboardPayload(yearParam, zoneParam) {
  const db = getDb();
  const zones = db.prepare('SELECT * FROM zones ORDER BY id ASC').all();
  const domains = db.prepare('SELECT * FROM domains ORDER BY display_order ASC').all();
  const indicators = db.prepare('SELECT * FROM indicators ORDER BY domain_id, code ASC').all();
  const observations = db.prepare('SELECT * FROM indicator_observations').all();
  const facilities = db.prepare('SELECT * FROM facilities ORDER BY domain_id, id ASC').all();
  const reports = db.prepare('SELECT * FROM field_reports ORDER BY id DESC').all();

  return computeDashboardFromData({
    zones,
    domains,
    indicators,
    observations,
    facilities,
    reports,
    yearParam,
    zoneParam,
  });
}

function serveStaticFile(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <html><body style="font-family:system-ui;padding:40px;max-width:620px;margin:auto;">
        <h2>Nagawara Ward 23 API Server Running</h2>
        <p>Production frontend build (<code>dist/</code>) was not found yet.</p>
        <p>Run <code>npm run build</code> or start dev mode via <code>npm run dev</code>.</p>
      </body></html>
    `);
    return;
  }

  let safePath = reqPath === '/' ? '/index.html' : reqPath;
  safePath = path.normalize(safePath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  fs.createReadStream(filePath).pipe(res);
}

export function createAppServer() {
  getDb();
  seedDatabase({ reset: false });

  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    const pathname = reqUrl.pathname;

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    try {
      if (pathname === '/api/health' && req.method === 'GET') {
        const db = getDb();
        const counts = {
          zones: db.prepare('SELECT COUNT(*) AS c FROM zones').get().c,
          domains: db.prepare('SELECT COUNT(*) AS c FROM domains').get().c,
          indicators: db.prepare('SELECT COUNT(*) AS c FROM indicators').get().c,
          observations: db.prepare('SELECT COUNT(*) AS c FROM indicator_observations').get().c,
          facilities: db.prepare('SELECT COUNT(*) AS c FROM facilities').get().c,
          reports: db.prepare('SELECT COUNT(*) AS c FROM field_reports').get().c,
        };
        return sendJson(res, 200, {
          ok: true,
          ward: 'BBMP Ward 23 — Nagavara, Bengaluru',
          dbPath: getDbPath(),
          counts,
        });
      }

      if (pathname === '/api/dashboard' && req.method === 'GET') {
        const year = reqUrl.searchParams.get('year') || '2026';
        const zone = reqUrl.searchParams.get('zone') || 'ALL';
        return sendJson(res, 200, buildDashboardPayload(year, zone));
      }

      if (pathname === '/api/export.csv' && req.method === 'GET') {
        const year = reqUrl.searchParams.get('year') || '2026';
        const zone = reqUrl.searchParams.get('zone') || 'ALL';
        const csv = generateCsvFromPayload(buildDashboardPayload(year, zone));
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="nagawara_ward23_${zone}_${year}.csv"`,
          'Access-Control-Allow-Origin': '*',
        });
        res.end(csv);
        return;
      }

      if (pathname === '/api/observations' && req.method === 'PATCH') {
        const body = await readRequestBody(req);
        const { indicator_id, zone_id, year, raw_value } = body;
        const numVal = Number(raw_value);
        if (!indicator_id || !zone_id || !year || Number.isNaN(numVal) || numVal < 0) {
          return sendJson(res, 400, { error: 'Valid indicator_id, zone_id, year, and non-negative raw_value are required.' });
        }

        const db = getDb();
        const ind = db.prepare('SELECT * FROM indicators WHERE id = ?').get(indicator_id);
        if (!ind) return sendJson(res, 404, { error: 'Indicator not found' });

        const zone = db.prepare('SELECT id FROM zones WHERE id = ?').get(zone_id);
        if (!zone) return sendJson(res, 404, { error: 'Zone not found' });

        const norm = computeNormalizedScore(numVal, ind.target_value, ind.direction, ind.worst_bound);
        db.prepare(`
          INSERT INTO indicator_observations (indicator_id, zone_id, year, raw_value, normalized_score, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(indicator_id, zone_id, year)
          DO UPDATE SET raw_value = excluded.raw_value, normalized_score = excluded.normalized_score, updated_at = datetime('now')
        `).run(indicator_id, zone_id, Number(year), round1(numVal), norm);

        return sendJson(res, 200, {
          ok: true,
          indicator_id,
          zone_id,
          year: Number(year),
          raw_value: round1(numVal),
          normalized_score: norm,
        });
      }

      if (pathname === '/api/reports' && req.method === 'GET') {
        const db = getDb();
        const rows = db.prepare('SELECT * FROM field_reports ORDER BY id DESC').all();
        return sendJson(res, 200, { reports: rows });
      }

      if (pathname === '/api/reports' && req.method === 'POST') {
        const body = await readRequestBody(req);
        const {
          zone_id,
          domain_id,
          location_detail,
          title,
          description,
          severity = 'Medium',
          reported_by = 'Field Survey User',
        } = body;

        if (!zone_id || !domain_id || !title || !location_detail || !description) {
          return sendJson(res, 400, {
            error: 'zone_id, domain_id, location_detail, title, and description are required.',
          });
        }

        const db = getDb();
        const validZone = db.prepare('SELECT id FROM zones WHERE id = ?').get(zone_id);
        const validDomain = db.prepare('SELECT id FROM domains WHERE id = ?').get(domain_id);
        if (!validZone || !validDomain) {
          return sendJson(res, 400, { error: 'Invalid zone_id or domain_id.' });
        }

        const countRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM field_reports').get();
        const ticketCode = `NGR-2026-${101 + Number(countRow.maxId)}`;
        const impactDelta = severity === 'High' ? -2.0 : severity === 'Medium' ? -1.2 : -0.5;

        const result = db
          .prepare(`
            INSERT INTO field_reports (ticket_code, zone_id, domain_id, location_detail, title, description, severity, status, reported_by, impact_delta)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Reported', ?, ?)
          `)
          .run(
            ticketCode,
            zone_id,
            domain_id,
            String(location_detail).trim(),
            String(title).trim(),
            String(description).trim(),
            ['High', 'Medium', 'Low'].includes(severity) ? severity : 'Medium',
            String(reported_by || 'Field Survey User').trim(),
            impactDelta
          );

        const created = db
          .prepare('SELECT * FROM field_reports WHERE id = ?')
          .get(result.lastInsertRowid);
        return sendJson(res, 201, { report: created });
      }

      const reportMatch = pathname.match(/^\/api\/reports\/(\d+)$/);
      if (reportMatch && req.method === 'PATCH') {
        const id = Number(reportMatch[1]);
        const body = await readRequestBody(req);
        const allowed = ['Reported', 'Under Review', 'Resolved'];
        if (!allowed.includes(body.status)) {
          return sendJson(res, 400, { error: 'Status must be Reported, Under Review, or Resolved.' });
        }

        const db = getDb();
        const existing = db.prepare('SELECT * FROM field_reports WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'Report not found' });

        db.prepare(`UPDATE field_reports SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(
          body.status,
          id
        );
        const updated = db.prepare('SELECT * FROM field_reports WHERE id = ?').get(id);
        return sendJson(res, 200, { report: updated });
      }

      if (reportMatch && req.method === 'DELETE') {
        const id = Number(reportMatch[1]);
        const db = getDb();
        const info = db.prepare('DELETE FROM field_reports WHERE id = ?').run(id);
        if (info.changes === 0) return sendJson(res, 404, { error: 'Report not found' });
        return sendJson(res, 200, { ok: true, deletedId: id });
      }

      if (pathname === '/api/reset' && req.method === 'POST') {
        const resSeed = seedDatabase({ reset: true });
        return sendJson(res, 200, { ok: true, ...resSeed });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API endpoint not found' });
      }

      return serveStaticFile(pathname, res);
    } catch (err) {
      console.error('Server error:', err);
      return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
    }
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const server = createAppServer();
  let activePort = PORT;

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && activePort < PORT + 10) {
      activePort += 1;
      console.log(`  Port ${activePort - 1} in use, trying http://localhost:${activePort}...`);
      server.listen(activePort);
    } else {
      console.error('Failed to start server:', err);
      process.exit(1);
    }
  });

  server.listen(activePort, () => {
    console.log(`\n  CivicPulse Nagawara (Ward 23) Server listening on http://localhost:${activePort}`);
    console.log(`  SQLite Database: ${getDbPath()}\n`);
  });

  if (IS_DEV) {
    const viteProc = spawn('npx', ['vite', '--port', '5173'], {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '..'),
    });
    const shutdown = () => {
      viteProc.kill('SIGTERM');
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }
}
