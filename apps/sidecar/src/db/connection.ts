import Database from "better-sqlite3";
import { runMigrations } from "./migrations";

export function openDatabase(databasePath: string): Database.Database {
  const db = new Database(databasePath);
  runMigrations(db);
  return db;
}
