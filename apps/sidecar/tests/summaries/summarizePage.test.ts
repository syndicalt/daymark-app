import { describe, expect, it } from "vitest";
import { summarizePage } from "../../src/summaries/summarizePage";

describe("summarizePage", () => {
  it("returns a few grounded bullets from page text", () => {
    expect(
      summarizePage(
        "Daymark is a browser with local memory. It groups pages into trails. It avoids noisy AI surfaces.",
      ),
    ).toEqual([
      "Daymark is a browser with local memory.",
      "It groups pages into trails.",
      "It avoids noisy AI surfaces.",
    ]);
  });
});
