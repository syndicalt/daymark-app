import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecallSearch } from "../../src/popup/RecallSearch";

describe("RecallSearch", () => {
  it("shows likely pages for a memory fragment", async () => {
    const recall = vi.fn().mockResolvedValue([
      {
        id: "page_1",
        title: "Pricing",
        url: "https://example.com/pricing",
        score: 0.91,
        visitStartedAt: "2026-05-19T12:00:00.000Z",
      },
    ]);

    render(<RecallSearch recall={recall} />);
    await userEvent.type(
      screen.getByRole("searchbox", { name: "Find from memory" }),
      "pricing page with $19 plan",
    );
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => expect(screen.getByText("Pricing")).toBeInTheDocument());
    expect(screen.getByText("example.com")).toBeInTheDocument();
    expect(screen.queryByText("The Pro plan costs $19 per month.")).not.toBeInTheDocument();
  });
});
