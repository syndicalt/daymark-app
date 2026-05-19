import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import type { MemoryState, PageSignals } from "@daymark/contracts";

export interface StoredPageMemoryInput {
  url: string;
  title: string;
  text: string;
  visitStartedAt: string;
  visitEndedAt: string;
  memoryState: MemoryState;
  embedding: number[];
  signals: PageSignals;
}

export interface StoredPageMemory extends StoredPageMemoryInput {
  id: string;
  createdAt: string;
}

interface PageRow {
  id: string;
  url: string;
  title: string;
  text: string;
  visit_started_at: string;
  visit_ended_at: string;
  memory_state: MemoryState;
  embedding_json: string;
  copied_text: number;
  downloaded: number;
  bookmarked: number;
  revisited: number;
  created_at: string;
}

export class MemoryRepository {
  constructor(private readonly db: Database.Database) {}

  insertPageMemory(input: StoredPageMemoryInput): StoredPageMemory {
    const row: StoredPageMemory = {
      id: `page_${randomUUID()}`,
      createdAt: new Date().toISOString(),
      ...input,
    };

    this.db
      .prepare(
        `INSERT INTO pages (
          id, url, title, text, visit_started_at, visit_ended_at, memory_state,
          embedding_json, copied_text, downloaded, bookmarked, revisited, created_at
        ) VALUES (
          @id, @url, @title, @text, @visitStartedAt, @visitEndedAt, @memoryState,
          @embeddingJson, @copiedText, @downloaded, @bookmarked, @revisited, @createdAt
        )`,
      )
      .run({
        id: row.id,
        url: row.url,
        title: row.title,
        text: row.text,
        visitStartedAt: row.visitStartedAt,
        visitEndedAt: row.visitEndedAt,
        memoryState: row.memoryState,
        embeddingJson: JSON.stringify(row.embedding),
        copiedText: row.signals.copiedText ? 1 : 0,
        downloaded: row.signals.downloaded ? 1 : 0,
        bookmarked: row.signals.bookmarked ? 1 : 0,
        revisited: row.signals.revisited ? 1 : 0,
        createdAt: row.createdAt,
      });

    return row;
  }

  findPageByUrl(url: string): StoredPageMemory | null {
    const row = this.db
      .prepare("SELECT * FROM pages WHERE url = ? ORDER BY visit_started_at DESC LIMIT 1")
      .get(url) as PageRow | undefined;
    return row ? mapPageRow(row) : null;
  }

  listRememberedPages(): StoredPageMemory[] {
    const rows = this.db
      .prepare("SELECT * FROM pages WHERE memory_state = 'remembered' ORDER BY visit_started_at DESC")
      .all() as PageRow[];
    return rows.map(mapPageRow);
  }

  forgetPage(pageId: string): void {
    this.db
      .prepare("UPDATE pages SET memory_state = 'forgotten', text = '', embedding_json = '[]' WHERE id = ?")
      .run(pageId);
  }

  forgetPages(pageIds: string[]): void {
    const forgetPage = this.db.prepare(
      "UPDATE pages SET memory_state = 'forgotten', text = '', embedding_json = '[]' WHERE id = ?",
    );
    const transaction = this.db.transaction((ids: string[]) => {
      for (const pageId of ids) {
        forgetPage.run(pageId);
      }
    });
    transaction(pageIds);
  }

  forgetSince(isoTimestamp: string): void {
    this.db
      .prepare(
        "UPDATE pages SET memory_state = 'forgotten', text = '', embedding_json = '[]' WHERE visit_started_at >= ?",
      )
      .run(isoTimestamp);
  }
}

function mapPageRow(row: PageRow): StoredPageMemory {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    text: row.text,
    visitStartedAt: row.visit_started_at,
    visitEndedAt: row.visit_ended_at,
    memoryState: row.memory_state,
    embedding: JSON.parse(row.embedding_json) as number[],
    signals: {
      copiedText: row.copied_text === 1,
      downloaded: row.downloaded === 1,
      bookmarked: row.bookmarked === 1,
      revisited: row.revisited === 1,
    },
    createdAt: row.created_at,
  };
}
