import { PageMemoryInputSchema } from "@daymark/contracts";
import type { FastifyInstance } from "fastify";
import type { MemoryService } from "../memory/MemoryService";
import type { MemoryRepository } from "../memory/MemoryRepository";

export function registerMemoryRoutes(
  app: FastifyInstance,
  memoryService: MemoryService,
  memoryRepository: MemoryRepository,
): void {
  app.post("/memory/pages", async (request, reply) => {
    const input = PageMemoryInputSchema.parse(request.body);
    const page = await memoryService.rememberPage(input);
    return reply.code(201).send(page);
  });

  app.delete<{ Params: { pageId: string } }>("/memory/pages/:pageId", async (request, reply) => {
    memoryRepository.forgetPage(request.params.pageId);
    return reply.code(204).send();
  });

  app.delete<{ Body: { since: string } }>("/memory/recent", async (request, reply) => {
    memoryRepository.forgetSince(request.body.since);
    return reply.code(204).send();
  });
}
