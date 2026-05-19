import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type Database from "better-sqlite3";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(currentDirectory, "schema.sql");

export function runMigrations(db: Database.Database): void {
  db.exec(fs.readFileSync(schemaPath, "utf8"));
}
