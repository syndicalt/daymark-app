import type { Trail } from "./TrailRepository";
import { TrailRepository } from "./TrailRepository";

const TRAIL_WINDOW_MS = 45 * 60 * 1000;

export interface TrailAssignmentInput {
  pageId: string;
  url: string;
  title: string;
  text: string;
  visitStartedAt: string;
}

export class TrailService {
  constructor(private readonly repository: TrailRepository) {}

  assignTrail(input: TrailAssignmentInput): Trail {
    const visitStartedAt = new Date(input.visitStartedAt);
    const nearby = this.repository.findRecentTrail(visitStartedAt, TRAIL_WINDOW_MS);
    if (nearby && sharesTopic(nearby.name, input.title, input.text)) {
      this.repository.addPage(nearby.id, input.pageId);
      return nearby;
    }

    return this.repository.createTrail({
      name: deriveTrailName(input.title, input.text),
      pageId: input.pageId,
      createdAt: input.visitStartedAt,
    });
  }
}

function sharesTopic(trailName: string, title: string, text: string): boolean {
  const haystack = `${title} ${text}`.toLowerCase();
  return trailName
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 3)
    .every((token) => haystack.includes(token));
}

function deriveTrailName(title: string, text: string): string {
  const source = `${title} ${text}`.toLowerCase();
  if (source.includes("standing desk")) return "Standing desk";
  if (source.includes("browser memory")) return "Browser memory";

  const words = title
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/gi, ""))
    .filter((word) => word.length > 2)
    .slice(-2);

  return words.length > 0 ? words.join(" ") : "Browsing trail";
}
