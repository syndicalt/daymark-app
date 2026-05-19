import type { FastifyInstance } from "fastify";
import type { TabArchiveService } from "../memory/TabArchiveService";

export function registerTabArchiveRoutes(
  app: FastifyInstance,
  tabArchiveService: TabArchiveService,
): void {
  app.post<{
    Body: { pageId: string; url: string; title: string; scrollY: number; archivedAt: string };
  }>("/tabs/archive", async (request, reply) => {
    return reply.code(201).send(tabArchiveService.archiveTab(request.body));
  });
}
