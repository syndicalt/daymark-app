import { describe, expect, it } from "vitest";
import { buildApp } from "../../src/app";

describe("forget controls", () => {
  it("forgets a page and removes it from recall results", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    const created = await app.inject({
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

    await app.inject({ method: "DELETE", url: `/memory/pages/${created.json().id}` });
    const recall = await app.inject({
      method: "POST",
      url: "/recall",
      payload: { query: "browser memory" },
    });

    expect(recall.json().results).toEqual([]);

    await app.close();
  });

  it("forgets a trail and removes its pages from recall results", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    const created = await app.inject({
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

    await app.inject({ method: "DELETE", url: `/trails/${created.json().trail.id}` });
    const recall = await app.inject({
      method: "POST",
      url: "/recall",
      payload: { query: "standing desk" },
    });

    expect(recall.json().results).toEqual([]);

    await app.close();
  });
});
