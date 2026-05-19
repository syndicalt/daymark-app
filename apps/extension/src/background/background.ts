import { submitPageMemory } from "./daymarkClient";
import { createTabMemoryTracker } from "./tabEvents";
import type { ExtractedPageMemory } from "../content/extractPageMemory";

const tracker = createTabMemoryTracker({ submitPageMemory });

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!tab.url || changeInfo.status !== "complete") return;

  tracker.visitStarted(tabId, tab.url, new Date().toISOString());
  chrome.tabs.sendMessage(
    tabId,
    { type: "daymark.extractPageMemory" },
    (extracted: ExtractedPageMemory | undefined) => {
      if (chrome.runtime.lastError || !extracted) return;
      void tracker.pageExtracted(tabId, extracted).then(() => {
        void tracker.visitEnded(tabId, new Date().toISOString());
      });
    },
  );
});
