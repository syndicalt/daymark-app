import type { FastifyInstance } from "fastify";
import { comparePages } from "../summaries/comparePages";
import { extractEntities } from "../summaries/extractEntities";
import { findClaim } from "../summaries/findClaim";
import { summarizePage } from "../summaries/summarizePage";

export function registerPageToolsRoutes(app: FastifyInstance): void {
  app.post<{ Body: { text: string } }>("/tools/summarize", async (request) => ({
    bullets: summarizePage(request.body.text),
  }));

  app.post<{ Body: { text: string } }>("/tools/entities", async (request) => ({
    entities: extractEntities(request.body.text),
  }));

  app.post<{ Body: { pages: Array<{ title: string; text: string }> } }>(
    "/tools/compare",
    async (request) => ({
      pages: comparePages(request.body.pages),
    }),
  );

  app.post<{ Body: { text: string; claim: string } }>("/tools/find-claim", async (request) => ({
    sentence: findClaim(request.body.text, request.body.claim),
  }));
}
