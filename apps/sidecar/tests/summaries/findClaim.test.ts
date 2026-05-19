import { describe, expect, it } from "vitest";
import { findClaim } from "../../src/summaries/findClaim";

describe("findClaim", () => {
  it("finds the sentence where a claim appears", () => {
    expect(
      findClaim(
        "Daymark stores memory locally. Users can forget a trail at any time.",
        "forget a trail",
      ),
    ).toBe("Users can forget a trail at any time.");
  });
});
