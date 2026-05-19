import type { PageMemoryInput } from "@daymark/contracts";
import type { Embedder } from "../embeddings/Embedder";
import type { TrailService } from "../trails/TrailService";
import { MemoryPolicy } from "./MemoryPolicy";
import { MemoryRepository } from "./MemoryRepository";

export class MemoryService {
  private readonly policy = new MemoryPolicy();

  constructor(
    private readonly repository: MemoryRepository,
    private readonly embedder: Embedder,
    private readonly trailService?: TrailService,
  ) {}

  async rememberPage(input: PageMemoryInput) {
    const memoryState = this.policy.defaultStateForUrl(input.url);
    const embedding =
      memoryState === "remembered" ? await this.embedder.embed(`${input.title}\n${input.text}`) : [];

    const page = this.repository.insertPageMemory({
      ...input,
      memoryState,
      embedding,
    });

    const trail =
      memoryState === "remembered"
        ? this.trailService?.assignTrail({
            pageId: page.id,
            url: page.url,
            title: page.title,
            text: page.text,
            visitStartedAt: page.visitStartedAt,
          })
        : undefined;

    return trail ? { ...page, trail } : page;
  }
}
