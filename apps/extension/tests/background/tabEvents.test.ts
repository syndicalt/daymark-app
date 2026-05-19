import { describe, expect, it, vi } from "vitest";
import { createTabMemoryTracker } from "../../src/background/tabEvents";

describe("tab memory tracking", () => {
  it("submits page memory after a tab has readable content and a completed visit", async () => {
    const submitPageMemory = vi.fn().mockResolvedValue(undefined);
    const tracker = createTabMemoryTracker({ submitPageMemory });

    tracker.visitStarted(12, "https://example.com/article", "2026-05-19T12:00:00.000Z");
    await tracker.pageExtracted(12, {
      url: "https://example.com/article",
      title: "Article",
      text: "A useful article about browser memory.",
    });
    await tracker.visitEnded(12, "2026-05-19T12:04:00.000Z");

    expect(submitPageMemory).toHaveBeenCalledWith({
      url: "https://example.com/article",
      title: "Article",
      text: "A useful article about browser memory.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:04:00.000Z",
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });
  });

  it("reports page memory submission failures without throwing runtime errors", async () => {
    const submitError = new Error("sidecar rejected payload");
    const submitPageMemory = vi.fn().mockRejectedValue(submitError);
    const onCaptureError = vi.fn();
    const tracker = createTabMemoryTracker({ submitPageMemory, onCaptureError });

    tracker.visitStarted(12, "https://example.com/article", "2026-05-19T12:00:00.000Z");
    await tracker.pageExtracted(12, {
      url: "https://example.com/article",
      title: "Article",
      text: "A useful article about browser memory.",
    });

    await expect(tracker.visitEnded(12, "2026-05-19T12:04:00.000Z")).resolves.toBeUndefined();
    expect(onCaptureError).toHaveBeenCalledWith(submitError, {
      tabId: 12,
      url: "https://example.com/article",
    });
  });

  it("skips empty extracted page text before submitting to the sidecar", async () => {
    const submitPageMemory = vi.fn().mockResolvedValue(undefined);
    const tracker = createTabMemoryTracker({ submitPageMemory });

    tracker.visitStarted(12, "https://example.com/empty", "2026-05-19T12:00:00.000Z");
    await tracker.pageExtracted(12, {
      url: "https://example.com/empty",
      title: "Empty",
      text: "   ",
    });
    await tracker.visitEnded(12, "2026-05-19T12:04:00.000Z");

    expect(submitPageMemory).not.toHaveBeenCalled();
  });
});
