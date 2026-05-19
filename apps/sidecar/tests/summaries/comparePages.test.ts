import { describe, expect, it } from "vitest";
import { comparePages } from "../../src/summaries/comparePages";

describe("comparePages", () => {
  it("returns distinguishing lines for each page", () => {
    expect(
      comparePages([
        { title: "Desk A", text: "Oak top.\n$499.\nShips in June." },
        { title: "Desk B", text: "Walnut top.\n$599.\nShips in July." },
      ]),
    ).toEqual([
      { title: "Desk A", distinguishingLines: ["Oak top.", "$499.", "Ships in June."] },
      { title: "Desk B", distinguishingLines: ["Walnut top.", "$599.", "Ships in July."] },
    ]);
  });
});
