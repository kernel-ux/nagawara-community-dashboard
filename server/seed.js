import { getDb } from './db.js';
import {
  ZONES,
  DOMAINS,
  INDICATORS,
  FACILITIES,
  INITIAL_REPORTS,
  buildInitialObservations,
} from '../shared/nagawaraData.js';

export function seedDatabase({ reset = false } = {}) {
  const db = getDb();

  const existingZones = db.prepare('SELECT COUNT(*) AS cnt FROM zones').get().cnt;
  if (!reset && existingZones > 0) {
    return { seeded: false, reason: 'Database already populated' };
  }

  db.exec('BEGIN TRANSACTION;');
  try {
    if (reset) {
      db.exec(`
        DELETE FROM field_reports;
        DELETE FROM facilities;
        DELETE FROM indicator_observations;
        DELETE FROM indicators;
        DELETE FROM domains;
        DELETE FROM zones;
      `);
    }

    const insertZone = db.prepare(`
      INSERT INTO zones (id, code, name, short_name, description, area_sq_km, population_2011, population_2026, households, density_tier, key_landmarks, map_path, label_x, label_y)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const z of ZONES) {
      insertZone.run(
        z.id, z.code, z.name, z.short_name, z.description,
        z.area_sq_km, z.population_2011, z.population_2026, z.households,
        z.density_tier, z.key_landmarks, z.map_path, z.label_x, z.label_y
      );
    }

    const insertDomain = db.prepare(`
      INSERT INTO domains (id, name, short_name, agency, color_hex, icon_name, description, benchmark_bengaluru, target_2028, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const d of DOMAINS) {
      insertDomain.run(
        d.id, d.name, d.short_name, d.agency, d.color_hex, d.icon_name,
        d.description, d.benchmark_bengaluru, d.target_2028, d.display_order
      );
    }

    const insertIndicator = db.prepare(`
      INSERT INTO indicators (id, domain_id, code, name, unit, direction, target_value, worst_bound, bengaluru_avg, description, source_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const ind of INDICATORS) {
      insertIndicator.run(
        ind.id, ind.domain_id, ind.code, ind.name, ind.unit,
        ind.direction, ind.target_value, ind.worst_bound, ind.bengaluru_avg,
        ind.description, ind.source_note
      );
    }

    const observations = buildInitialObservations();
    const insertObs = db.prepare(`
      INSERT INTO indicator_observations (indicator_id, zone_id, year, raw_value, normalized_score)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const obs of observations) {
      insertObs.run(obs.indicator_id, obs.zone_id, obs.year, obs.raw_value, obs.normalized_score);
    }

    const insertFacility = db.prepare(`
      INSERT INTO facilities (id, zone_id, domain_id, name, category, address, status, capacity_label, utilization_pct, map_x, map_y, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const f of FACILITIES) {
      insertFacility.run(
        f.id, f.zone_id, f.domain_id, f.name, f.category,
        f.address, f.status, f.capacity_label, f.utilization_pct,
        f.map_x, f.map_y, f.notes
      );
    }

    const insertReport = db.prepare(`
      INSERT INTO field_reports (ticket_code, zone_id, domain_id, location_detail, title, description, severity, status, reported_by, impact_delta)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of INITIAL_REPORTS) {
      insertReport.run(
        r.ticket_code, r.zone_id, r.domain_id, r.location_detail,
        r.title, r.description, r.severity, r.status, r.reported_by, r.impact_delta
      );
    }

    db.exec('COMMIT;');
    return {
      seeded: true,
      counts: {
        zones: ZONES.length,
        domains: DOMAINS.length,
        indicators: INDICATORS.length,
        observations: observations.length,
        facilities: FACILITIES.length,
        reports: INITIAL_REPORTS.length,
      },
    };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const forceReset = process.argv.includes('--reset');
  const res = seedDatabase({ reset: forceReset });
  console.log('Seed result:', res);
}
