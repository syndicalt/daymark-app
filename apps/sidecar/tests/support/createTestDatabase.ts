import Database from "better-sqlite3";
import { runMigrations } from "../../src/db/migrations";

export function createTestDatabase(): Database.Database {
  const db = new Database(":memory:");
  runMigrations(db);
  return db;
}
