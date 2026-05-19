import type { StoredPageMemory } from "../memory/MemoryRepository";

const MINIMUM_RECALL_SCORE = 0.2;

export interface RecallResult {
  id: string;
  title: string;
  url: string;
  visitStartedAt: string;
  score: number;
}

export function rankRecallResults(
  queryEmbedding: number[],
  pages: StoredPageMemory[],
  limit: number,
): RecallResult[] {
  return pages
    .map((page) => ({
      id: page.id,
      title: page.title,
      url: page.url,
      visitStartedAt: page.visitStartedAt,
      score: cosineSimilarity(queryEmbedding, page.embedding),
    }))
    .filter((page) => page.score >= MINIMUM_RECALL_SCORE)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length === 0 || left.length !== right.length) return 0;

  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;

  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index] ?? 0;
    const rightValue = right[index] ?? 0;
    dot += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }

  if (leftMagnitude === 0 || rightMagnitude === 0) return 0;
  return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}
