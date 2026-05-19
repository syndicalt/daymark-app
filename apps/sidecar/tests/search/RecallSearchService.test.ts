import { describe, expect, it } from "vitest";
import { TestEmbedder } from "../../src/embeddings/TestEmbedder";
import type { Embedder } from "../../src/embeddings/Embedder";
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

  it("does not return weak matches just to fill the result list", async () => {
    const repository = new MemoryRepository(createTestDatabase());
    const embedder: Embedder = {
      async embed() {
        return [1, 0];
      },
    };
    const search = new RecallSearchService(repository, embedder);

    repository.insertPageMemory({
      url: "https://stripe.com",
      title: "Stripe",
      text: "Payments infrastructure for the internet.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:03:00.000Z",
      memoryState: "remembered",
      embedding: [1, 0],
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    repository.insertPageMemory({
      url: "https://example.com/recipe",
      title: "Recipe",
      text: "Tomato soup with basil.",
      visitStartedAt: "2026-05-19T13:00:00.000Z",
      visitEndedAt: "2026-05-19T13:03:00.000Z",
      memoryState: "remembered",
      embedding: [0, 1],
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    const results = await search.recall({ query: "payment site today", limit: 10 });

    expect(results).toHaveLength(1);
    expect(results[0]?.url).toBe("https://stripe.com");
  });
});
