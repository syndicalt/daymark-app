export type MemoryState = "remembered" | "session_only" | "private" | "forgotten";

export interface PageSignals {
  copiedText: boolean;
  downloaded: boolean;
  bookmarked: boolean;
  revisited: boolean;
}

export interface PageMemoryInput {
  url: string;
  title: string;
  text: string;
  visitStartedAt: string;
  visitEndedAt: string;
  signals: PageSignals;
}

export interface RecallQuery {
  query: string;
  limit?: number | undefined;
}
