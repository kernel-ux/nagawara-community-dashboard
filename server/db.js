import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_PATH = path.join(DATA_DIR, 'nagawara_civic.db');

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  dbInstance = new DatabaseSync(DB_PATH);
  dbInstance.exec('PRAGMA journal_mode = WAL;');
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  initializeSchema(dbInstance);
  return dbInstance;
}

export function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS zones (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT NOT NULL,
      area_sq_km REAL NOT NULL,
      population_2011 INTEGER NOT NULL,
      population_2026 INTEGER NOT NULL,
      households INTEGER NOT NULL,
      density_tier TEXT NOT NULL,
      key_landmarks TEXT NOT NULL,
      map_path TEXT NOT NULL,
      label_x REAL NOT NULL,
      label_y REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS domains (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      agency TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      description TEXT NOT NULL,
      benchmark_bengaluru REAL NOT NULL,
      target_2028 REAL NOT NULL,
      display_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS indicators (
      id TEXT PRIMARY KEY,
      domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      unit TEXT NOT NULL,
      direction TEXT NOT NULL DEFAULT 'higher_is_better',
      target_value REAL NOT NULL,
      worst_bound REAL NOT NULL DEFAULT 0,
      bengaluru_avg REAL NOT NULL,
      description TEXT NOT NULL,
      source_note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS indicator_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      indicator_id TEXT NOT NULL REFERENCES indicators(id) ON DELETE CASCADE,
      zone_id TEXT NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
      year INTEGER NOT NULL,
      raw_value REAL NOT NULL,
      normalized_score REAL NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(indicator_id, zone_id, year)
    );

    CREATE TABLE IF NOT EXISTS facilities (
      id TEXT PRIMARY KEY,
      zone_id TEXT NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
      domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      address TEXT NOT NULL,
      status TEXT NOT NULL,
      capacity_label TEXT NOT NULL,
      utilization_pct INTEGER NOT NULL,
      map_x REAL NOT NULL,
      map_y REAL NOT NULL,
      notes TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS field_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_code TEXT NOT NULL UNIQUE,
      zone_id TEXT NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
      domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      location_detail TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Reported',
      reported_by TEXT NOT NULL,
      impact_delta REAL NOT NULL DEFAULT -1.5,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function getDbPath() {
  return DB_PATH;
}
