import { describe, expect, it } from "vitest";
import { extractPageMemory } from "../../src/content/extractPageMemory";

describe("extractPageMemory", () => {
  it("extracts title, URL, and readable body text", () => {
    document.body.innerHTML = `
      <main>
        <h1>Standing Desk Review</h1>
        <p>The oak desk costs $499 and ships in June.</p>
        <script>window.noise = true;</script>
      </main>
    `;
    document.title = "Standing Desk Review";

    const extracted = extractPageMemory("https://example.com/desks");

    expect(extracted).toEqual({
      url: "https://example.com/desks",
      title: "Standing Desk Review",
      text: "Standing Desk Review\nThe oak desk costs $499 and ships in June.",
    });
  });
});
