import { afterEach, describe, expect, it } from "vitest";
import { MemoryRepository } from "../../src/memory/MemoryRepository";
import { createTestDatabase } from "../support/createTestDatabase";

describe("MemoryRepository", () => {
  const databases: Array<{ close: () => void }> = [];

  afterEach(() => {
    for (const db of databases) db.close();
    databases.length = 0;
  });

  it("persists page memory with visit metadata and embedding", () => {
    const db = createTestDatabase();
    databases.push(db);
    const repository = new MemoryRepository(db);

    const page = repository.insertPageMemory({
      url: "https://example.com/pricing",
      title: "Pricing",
      text: "The Pro plan costs $19 per month.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:03:00.000Z",
      memoryState: "remembered",
      embedding: [0.1, 0.2, 0.3],
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    expect(page.id).toMatch(/^page_/);
    expect(repository.findPageByUrl("https://example.com/pricing")?.title).toBe("Pricing");
  });
});
