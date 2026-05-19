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

  it("assigns related remembered pages to the same automatic trail", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    const first = await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://example.com/desks/a",
        title: "Oak Standing Desk",
        text: "Standing desk with oak top.",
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

    const second = await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://example.com/desks/b",
        title: "Walnut Standing Desk",
        text: "Standing desk with walnut top.",
        visitStartedAt: "2026-05-19T12:12:00.000Z",
        visitEndedAt: "2026-05-19T12:15:00.000Z",
        signals: {
          copiedText: false,
          downloaded: false,
          bookmarked: false,
          revisited: false,
        },
      },
    });

    expect(second.json().trail.id).toBe(first.json().trail.id);
    expect(second.json().trail.name).toBe("Standing desk");

    await app.close();
  });

  it("reports when the user has seen a page before", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://example.com/article",
        title: "Article",
        text: "A useful page about browser memory.",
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
      method: "GET",
      url: "/memory/prior-visit?url=https%3A%2F%2Fexample.com%2Farticle",
    });

    expect(response.json()).toEqual({ seen: true });

    await app.close();
  });
});
