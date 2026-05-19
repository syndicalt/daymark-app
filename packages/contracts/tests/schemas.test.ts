import { describe, expect, it } from "vitest";
import { PageMemoryInputSchema, RecallQuerySchema } from "../src/schemas";

describe("Daymark API contracts", () => {
  it("accepts valid page memory input", () => {
    const parsed = PageMemoryInputSchema.parse({
      url: "https://example.com/pricing",
      title: "Pricing",
      text: "The Pro plan costs $19 per month.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:02:00.000Z",
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    expect(parsed.url).toBe("https://example.com/pricing");
  });

  it("rejects empty recall queries", () => {
    expect(() => RecallQuerySchema.parse({ query: "   " })).toThrow();
  });
});
