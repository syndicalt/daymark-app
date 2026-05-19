import type { FastifyInstance } from "fastify";
import type { TrailRepository } from "../trails/TrailRepository";
import type { TrailService } from "../trails/TrailService";

export function registerTrailRoutes(
  app: FastifyInstance,
  trailService: TrailService,
  trailRepository: TrailRepository,
): void {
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

  app.delete<{ Params: { trailId: string } }>("/trails/:trailId", async (request, reply) => {
    trailRepository.forgetTrail(request.params.trailId);
    return reply.code(204).send();
  });
}
