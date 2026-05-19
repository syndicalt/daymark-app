import type { PageMemoryInput } from "@daymark/contracts";
import type { ExtractedPageMemory } from "../content/extractPageMemory";

interface Dependencies {
  submitPageMemory(input: PageMemoryInput): Promise<void>;
}

interface PendingVisit {
  url: string;
  visitStartedAt: string;
  extracted?: ExtractedPageMemory;
}

export function createTabMemoryTracker({ submitPageMemory }: Dependencies) {
  const visits = new Map<number, PendingVisit>();

  return {
    visitStarted(tabId: number, url: string, visitStartedAt: string) {
      visits.set(tabId, { url, visitStartedAt });
    },

    async pageExtracted(tabId: number, extracted: ExtractedPageMemory) {
      const visit = visits.get(tabId);
      if (!visit) return;
      visit.extracted = extracted;
    },

    async visitEnded(tabId: number, visitEndedAt: string) {
      const visit = visits.get(tabId);
      if (!visit?.extracted) return;

      await submitPageMemory({
        url: visit.extracted.url,
        title: visit.extracted.title,
        text: visit.extracted.text,
        visitStartedAt: visit.visitStartedAt,
        visitEndedAt,
        signals: {
          copiedText: false,
          downloaded: false,
          bookmarked: false,
          revisited: false,
        },
      });

      visits.delete(tabId);
    },
  };
}
