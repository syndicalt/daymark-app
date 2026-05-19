import type { FastifyInstance } from "fastify";
import type { MemoryRepository } from "../memory/MemoryRepository";
import type { TrailRepository } from "../trails/TrailRepository";
import type { TrailService } from "../trails/TrailService";

export function registerTrailRoutes(
  app: FastifyInstance,
  trailService: TrailService,
  trailRepository: TrailRepository,
  memoryRepository: MemoryRepository,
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
    memoryRepository.forgetPages(trailRepository.pageIdsForTrail(request.params.trailId));
    trailRepository.forgetTrail(request.params.trailId);
    return reply.code(204).send();
  });
}
