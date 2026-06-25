import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedDatabase, seedDepartmentsIfEmpty, seedSongPreviewUrlsIfMissing, seedUnknownDepartmentIfMissing } from "./seed.js";
import { runMigrations } from "./migrate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "../../data");
const dbPath = path.join(dataDir, "pulse.db");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
db.exec(schema);
runMigrations(db);
seedDepartmentsIfEmpty(db);
seedUnknownDepartmentIfMissing(db);
seedSongPreviewUrlsIfMissing(db);

const schoolCount = db.prepare("SELECT COUNT(*) as count FROM schools").get() as { count: number };
if (schoolCount.count === 0) {
  seedDatabase(db);
}

export function resetDatabase() {
  db.exec(`
    DELETE FROM letter_saves;
    DELETE FROM reports;
    DELETE FROM blocks;
    DELETE FROM letters;
    DELETE FROM sessions;
    DELETE FROM departments;
    DELETE FROM students;
    DELETE FROM songs;
    DELETE FROM schools;
  `);
  seedDatabase(db);
}
