import type { FastifyInstance } from "fastify";
import type { TrailService } from "../trails/TrailService";

export function registerTrailRoutes(app: FastifyInstance, trailService: TrailService): void {
  app.post("/trails/assign", async (request) => {
    const input = request.body as {
      pageId: string;
      url: string;
      title: string;
      text: string;
      visitStartedAt: string;
    };
    return trailService.assignTrail(input);
  });
}
