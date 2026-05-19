import { describe, expect, it } from "vitest";
import { TestEmbedder } from "../../src/embeddings/TestEmbedder";
import { MemoryRepository } from "../../src/memory/MemoryRepository";
import { RecallSearchService } from "../../src/search/RecallSearchService";
import { createTestDatabase } from "../support/createTestDatabase";

describe("RecallSearchService", () => {
  it("finds pages from natural memory fragments", async () => {
    const repository = new MemoryRepository(createTestDatabase());
    const embedder = new TestEmbedder();
    const search = new RecallSearchService(repository, embedder);

    repository.insertPageMemory({
      url: "https://example.com/pricing",
      title: "Pricing",
      text: "The Pro plan costs $19 per month.",
      visitStartedAt: "2026-05-16T12:00:00.000Z",
      visitEndedAt: "2026-05-16T12:03:00.000Z",
      memoryState: "remembered",
      embedding: await embedder.embed("Pricing\nThe Pro plan costs $19 per month."),
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    const results = await search.recall({ query: "the pricing page with the $19 plan", limit: 5 });

    expect(results[0]).toMatchObject({
      url: "https://example.com/pricing",
      title: "Pricing",
    });
  });
});
