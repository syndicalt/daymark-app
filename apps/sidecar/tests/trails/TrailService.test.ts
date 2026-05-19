import { describe, expect, it } from "vitest";
import { TrailRepository } from "../../src/trails/TrailRepository";
import { TrailService } from "../../src/trails/TrailService";
import { createTestDatabase } from "../support/createTestDatabase";

describe("TrailService", () => {
  it("groups nearby related pages into the same automatic trail", () => {
    const repository = new TrailRepository(createTestDatabase());
    const service = new TrailService(repository);

    const firstTrail = service.assignTrail({
      pageId: "page_1",
      url: "https://example.com/desks/a",
      title: "Oak Standing Desk",
      text: "Standing desk with oak top.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
    });

    const secondTrail = service.assignTrail({
      pageId: "page_2",
      url: "https://example.com/desks/b",
      title: "Walnut Standing Desk",
      text: "Standing desk with walnut top.",
      visitStartedAt: "2026-05-19T12:12:00.000Z",
    });

    expect(secondTrail.id).toBe(firstTrail.id);
    expect(secondTrail.name).toBe("Standing desk");
  });
});
