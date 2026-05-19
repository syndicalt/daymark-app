import type { RecallQuery } from "@daymark/contracts";
import type { Embedder } from "../embeddings/Embedder";
import type { MemoryRepository } from "../memory/MemoryRepository";
import { rankRecallResults } from "./rankRecallResults";

export class RecallSearchService {
  constructor(
    private readonly repository: MemoryRepository,
    private readonly embedder: Embedder,
  ) {}

  async recall(query: RecallQuery) {
    const queryEmbedding = await this.embedder.embed(query.query);
    return rankRecallResults(queryEmbedding, this.repository.listRememberedPages(), query.limit ?? 10);
  }
}
