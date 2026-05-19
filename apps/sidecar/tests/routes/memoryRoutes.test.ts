import { describe, expect, it } from "vitest";
import { buildApp } from "../../src/app";

describe("memory routes", () => {
  it("stores remembered page memory", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    const response = await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://example.com/pricing",
        title: "Pricing",
        text: "The Pro plan costs $19 per month.",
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

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      memoryState: "remembered",
      title: "Pricing",
    });

    await app.close();
  });
});
