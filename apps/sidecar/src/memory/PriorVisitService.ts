import type { MemoryRepository } from "./MemoryRepository";

export class PriorVisitService {
  constructor(private readonly repository: MemoryRepository) {}

  hasSeen(url: string): boolean {
    return this.repository.findPageByUrl(url) !== null;
  }
}
