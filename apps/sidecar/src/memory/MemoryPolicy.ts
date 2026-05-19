import type { MemoryState } from "@daymark/contracts";

const SENSITIVE_HOST_KEYWORDS = [
  "1password",
  "bank",
  "bitwarden",
  "chase",
  "health",
  "mychart",
];

const SENSITIVE_PATH_KEYWORDS = ["/auth", "/login", "/oauth", "/password", "/signin"];

export class MemoryPolicy {
  defaultStateForUrl(rawUrl: string): MemoryState {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase();
    const path = url.pathname.toLowerCase();

    if (SENSITIVE_HOST_KEYWORDS.some((keyword) => host.includes(keyword))) {
      return "private";
    }

    if (SENSITIVE_PATH_KEYWORDS.some((keyword) => path.includes(keyword))) {
      return "private";
    }

    return "remembered";
  }
}
