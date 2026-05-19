import { describe, expect, it } from "vitest";
import { MemoryPolicy } from "../../src/memory/MemoryPolicy";

describe("MemoryPolicy", () => {
  const policy = new MemoryPolicy();

  it.each([
    "https://bankofamerica.com/accounts",
    "https://www.chase.com/",
    "https://mychart.example.org/appointments",
    "https://1password.com/signin",
    "https://accounts.google.com/o/oauth2/v2/auth",
  ])("defaults sensitive URLs to private: %s", (url) => {
    expect(policy.defaultStateForUrl(url)).toBe("private");
  });

  it("remembers ordinary pages by default", () => {
    expect(policy.defaultStateForUrl("https://example.com/article")).toBe("remembered");
  });
});
