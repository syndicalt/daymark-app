import { describe, expect, it } from "vitest";
import { extractEntities } from "../../src/summaries/extractEntities";

describe("extractEntities", () => {
  it("extracts prices, dates, and links", () => {
    expect(extractEntities("The Pro plan is $19. Visit https://example.com on June 12.")).toEqual({
      prices: ["$19"],
      dates: ["June 12"],
      links: ["https://example.com"],
    });
  });
});
