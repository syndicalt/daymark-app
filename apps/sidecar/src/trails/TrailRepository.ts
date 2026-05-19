import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";

export interface Trail {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  saved: boolean;
}

interface TrailRow {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  saved: number;
}

export class TrailRepository {
  constructor(private readonly db: Database.Database) {}

  createTrail(input: { name: string; pageId: string; createdAt: string }): Trail {
    const trail: Trail = {
      id: `trail_${randomUUID()}`,
      name: input.name,
      createdAt: input.createdAt,
      updatedAt: input.createdAt,
      saved: false,
    };

    this.db
      .prepare(
        "INSERT INTO trails (id, name, created_at, updated_at, saved) VALUES (?, ?, ?, ?, 0)",
      )
      .run(trail.id, trail.name, trail.createdAt, trail.updatedAt);
    this.addPage(trail.id, input.pageId);
    return trail;
  }

  findRecentTrail(visitStartedAt: Date, windowMs: number): Trail | null {
    const since = new Date(visitStartedAt.getTime() - windowMs).toISOString();
    const row = this.db
      .prepare("SELECT * FROM trails WHERE updated_at >= ? ORDER BY updated_at DESC LIMIT 1")
      .get(since) as TrailRow | undefined;
    return row ? mapTrailRow(row) : null;
  }

  addPage(trailId: string, pageId: string): void {
    const nextPosition =
      ((this.db
        .prepare("SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM trail_pages WHERE trail_id = ?")
        .get(trailId) as { next_position: number }).next_position ?? 0);

    this.db
      .prepare(
        "INSERT OR IGNORE INTO trail_pages (trail_id, page_id, position) VALUES (?, ?, ?)",
      )
      .run(trailId, pageId, nextPosition);
    this.db
      .prepare("UPDATE trails SET updated_at = ? WHERE id = ?")
      .run(new Date().toISOString(), trailId);
  }

  forgetTrail(trailId: string): void {
    this.db.prepare("DELETE FROM trails WHERE id = ?").run(trailId);
  }

  pageIdsForTrail(trailId: string): string[] {
    const rows = this.db
      .prepare("SELECT page_id FROM trail_pages WHERE trail_id = ? ORDER BY position")
      .all(trailId) as Array<{ page_id: string }>;
    return rows.map((row) => row.page_id);
  }
}

function mapTrailRow(row: TrailRow): Trail {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    saved: row.saved === 1,
  };
}
