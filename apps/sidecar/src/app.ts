import Fastify from "fastify";
import { LocalEmbedder } from "./embeddings/LocalEmbedder";
import { TestEmbedder } from "./embeddings/TestEmbedder";
import { openDatabase } from "./db/connection";
import { MemoryRepository } from "./memory/MemoryRepository";
import { MemoryService } from "./memory/MemoryService";
import { registerHealthRoutes } from "./routes/healthRoutes";
import { registerMemoryRoutes } from "./routes/memoryRoutes";
import { registerRecallRoutes } from "./routes/recallRoutes";
import { RecallSearchService } from "./search/RecallSearchService";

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

  app.addHook("onClose", async () => {
    db.close();
  });

  registerHealthRoutes(app);
  registerMemoryRoutes(app, memoryService);
  registerRecallRoutes(app, recallSearch);

  return app;
}
