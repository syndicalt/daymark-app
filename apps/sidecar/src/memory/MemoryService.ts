import type { PageMemoryInput } from "@daymark/contracts";
import type { Embedder } from "../embeddings/Embedder";
import { MemoryPolicy } from "./MemoryPolicy";
import { MemoryRepository } from "./MemoryRepository";

export class MemoryService {
  private readonly policy = new MemoryPolicy();

  constructor(
    private readonly repository: MemoryRepository,
    private readonly embedder: Embedder,
  ) {}

  async rememberPage(input: PageMemoryInput) {
    const memoryState = this.policy.defaultStateForUrl(input.url);
    const embedding =
      memoryState === "remembered" ? await this.embedder.embed(`${input.title}\n${input.text}`) : [];

    return this.repository.insertPageMemory({
      ...input,
      memoryState,
      embedding,
    });
  }
}
