import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";

export interface ArchiveTabInput {
  pageId: string;
  url: string;
  title: string;
  scrollY: number;
  archivedAt: string;
}

export interface ArchivedTab extends ArchiveTabInput {
  id: string;
}

interface ArchivedTabRow {
  id: string;
  page_id: string;
  url: string;
  title: string;
  scroll_y: number;
  archived_at: string;
}

export class TabArchiveService {
  constructor(private readonly db: Database.Database) {}

  archiveTab(input: ArchiveTabInput): ArchivedTab {
    const archived = { id: `tab_${randomUUID()}`, ...input };
    this.db
      .prepare(
        "INSERT INTO archived_tabs (id, page_id, url, title, scroll_y, archived_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(
        archived.id,
        archived.pageId,
        archived.url,
        archived.title,
        archived.scrollY,
        archived.archivedAt,
      );
    return archived;
  }

  findArchivedTab(id: string): ArchivedTab | null {
    const row = this.db
      .prepare("SELECT * FROM archived_tabs WHERE id = ?")
      .get(id) as ArchivedTabRow | undefined;
    return row
      ? {
          id: row.id,
          pageId: row.page_id,
          url: row.url,
          title: row.title,
          scrollY: row.scroll_y,
          archivedAt: row.archived_at,
        }
      : null;
  }
}
