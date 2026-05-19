import fs from "node:fs";
import path from "node:path";
import type Database from "better-sqlite3";

export function runMigrations(db: Database.Database): void {
  db.exec(fs.readFileSync(findSchemaPath(), "utf8"));
}

function findSchemaPath(): string {
  const candidates = [
    path.resolve(process.cwd(), "src/db/schema.sql"),
    path.resolve(process.cwd(), "apps/sidecar/src/db/schema.sql"),
  ];

  const schemaPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!schemaPath) {
    throw new Error(`Unable to find Daymark schema.sql. Checked: ${candidates.join(", ")}`);
  }

  return schemaPath;
}
