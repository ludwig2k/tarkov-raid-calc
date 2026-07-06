import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "data");
mkdirSync(dataDir, { recursive: true });

const db = new Database(join(dataDir, "tarkov_routes.db"));

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS routes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    map_id TEXT NOT NULL,
    map_name TEXT NOT NULL,
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS route_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
    key_id TEXT NOT NULL,
    key_name TEXT NOT NULL,
    key_short_name TEXT DEFAULT '',
    key_icon_link TEXT DEFAULT '',
    sort_order INTEGER NOT NULL,
    UNIQUE(route_id, sort_order)
  );

  CREATE INDEX IF NOT EXISTS idx_routes_map_id ON routes(map_id);
  CREATE INDEX IF NOT EXISTS idx_route_keys_route_id ON route_keys(route_id);
`);

export default db;
