import type { StoredPageMemory } from "../memory/MemoryRepository";

export interface RecallResult extends StoredPageMemory {
  score: number;
  snippet: string;
}

export function rankRecallResults(
  queryEmbedding: number[],
  pages: StoredPageMemory[],
  limit: number,
): RecallResult[] {
  return pages
    .map((page) => ({
      ...page,
      score: cosineSimilarity(queryEmbedding, page.embedding),
      snippet: makeSnippet(page.text),
    }))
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

function makeSnippet(text: string): string {
  return text.split("\n").find((line) => line.trim().length > 0)?.trim() ?? "";
}
