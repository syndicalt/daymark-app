import { extractPageMemory } from "./extractPageMemory";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "daymark.extractPageMemory") {
    return false;
  }

  sendResponse(extractPageMemory(window.location.href));
  return true;
});
