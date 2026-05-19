import { PageMemoryInputSchema } from "@daymark/contracts";
import type { FastifyInstance } from "fastify";
import type { MemoryService } from "../memory/MemoryService";

export function registerMemoryRoutes(app: FastifyInstance, memoryService: MemoryService): void {
  app.post("/memory/pages", async (request, reply) => {
    const input = PageMemoryInputSchema.parse(request.body);
    const page = await memoryService.rememberPage(input);
    return reply.code(201).send(page);
  });
}
