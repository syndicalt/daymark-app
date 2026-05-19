import { describe, expect, it } from "vitest";
import { buildApp } from "../../src/app";

describe("recall routes", () => {
  it("returns compact result cards without scraped page text or embeddings", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://stripe.com",
        title: "Stripe",
        text: "Payments infrastructure for the internet. This scraped text should stay private.",
        visitStartedAt: "2026-05-19T12:00:00.000Z",
        visitEndedAt: "2026-05-19T12:03:00.000Z",
        signals: {
          copiedText: false,
          downloaded: false,
          bookmarked: false,
          revisited: false,
        },
      },
    });

    const response = await app.inject({
      method: "POST",
      url: "/recall",
      payload: { query: "payment site today", limit: 5 },
    });

    const [result] = response.json().results;
    expect(result).toMatchObject({
      title: "Stripe",
      url: "https://stripe.com",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
    });
    expect(result).not.toHaveProperty("text");
    expect(result).not.toHaveProperty("embedding");
    expect(result).not.toHaveProperty("signals");
    expect(result).not.toHaveProperty("snippet");

    await app.close();
  });
});
