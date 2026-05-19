import { RecallQuerySchema } from "@daymark/contracts";
import type { FastifyInstance } from "fastify";
import type { RecallSearchService } from "../search/RecallSearchService";

export function registerRecallRoutes(app: FastifyInstance, recallSearch: RecallSearchService): void {
  app.post("/recall", async (request) => {
    const query = RecallQuerySchema.parse(request.body);
    return { results: await recallSearch.recall(query) };
  });
}
