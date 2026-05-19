import type { Embedder } from "./Embedder";

export class TestEmbedder implements Embedder {
  async embed(text: string): Promise<number[]> {
    const lower = text.toLowerCase();
    return [
      text.length / 1000,
      text.includes("$") ? 1 : 0,
      lower.includes("browser") ? 1 : 0,
      lower.includes("pricing") ? 1 : 0,
      lower.includes("standing desk") ? 1 : 0,
    ];
  }
}
