import Fastify from "fastify";
import { LocalEmbedder } from "./embeddings/LocalEmbedder";
import { TestEmbedder } from "./embeddings/TestEmbedder";
import { openDatabase } from "./db/connection";
import { MemoryRepository } from "./memory/MemoryRepository";
import { MemoryService } from "./memory/MemoryService";
import { TabArchiveService } from "./memory/TabArchiveService";
import { registerHealthRoutes } from "./routes/healthRoutes";
import { registerMemoryRoutes } from "./routes/memoryRoutes";
import { registerPageToolsRoutes } from "./routes/pageToolsRoutes";
import { registerRecallRoutes } from "./routes/recallRoutes";
import { registerTabArchiveRoutes } from "./routes/tabArchiveRoutes";
import { registerTrailRoutes } from "./routes/trailRoutes";
import { RecallSearchService } from "./search/RecallSearchService";
import { TrailRepository } from "./trails/TrailRepository";
import { TrailService } from "./trails/TrailService";

export interface AppOptions {
  databasePath: string;
  embedderKind: "local" | "test";
}

export function buildApp(options: AppOptions) {
  const app = Fastify({ logger: false });
  const db = openDatabase(options.databasePath);
  const embedder = options.embedderKind === "test" ? new TestEmbedder() : new LocalEmbedder();
  const memoryRepository = new MemoryRepository(db);
  const memoryService = new MemoryService(memoryRepository, embedder);
  const recallSearch = new RecallSearchService(memoryRepository, embedder);
  const trailRepository = new TrailRepository(db);
  const trailService = new TrailService(trailRepository);
  const tabArchiveService = new TabArchiveService(db);

  app.addHook("onClose", async () => {
    db.close();
  });

  registerHealthRoutes(app);
  registerMemoryRoutes(app, memoryService, memoryRepository);
  registerPageToolsRoutes(app);
  registerRecallRoutes(app, recallSearch);
  registerTabArchiveRoutes(app, tabArchiveService);
  registerTrailRoutes(app, trailService, trailRepository);

  return app;
}
