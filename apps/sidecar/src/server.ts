import { buildApp } from "./app";
import { readConfig } from "./config";

const config = readConfig();
const app = buildApp({ databasePath: config.databasePath, embedderKind: "local" });

await app.listen({ host: config.host, port: config.port });
