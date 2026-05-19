import { describe, expect, it } from "vitest";
import { TabArchiveService } from "../../src/memory/TabArchiveService";
import { createTestDatabase } from "../support/createTestDatabase";

describe("TabArchiveService", () => {
  it("archives tab state so closed tabs can be recovered from memory", () => {
    const service = new TabArchiveService(createTestDatabase());

    const archived = service.archiveTab({
      pageId: "page_1",
      url: "https://example.com/article",
      title: "Article",
      scrollY: 420,
      archivedAt: "2026-05-19T12:30:00.000Z",
    });

    expect(service.findArchivedTab(archived.id)).toMatchObject({
      url: "https://example.com/article",
      scrollY: 420,
    });
  });
});
