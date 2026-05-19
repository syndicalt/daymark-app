export interface SidecarConfig {
  host: string;
  port: number;
  databasePath: string;
}

export function readConfig(): SidecarConfig {
  return {
    host: process.env.DAYMARK_HOST ?? "127.0.0.1",
    port: Number.parseInt(process.env.DAYMARK_PORT ?? "17632", 10),
    databasePath: process.env.DAYMARK_DATABASE_PATH ?? "daymark.sqlite3",
  };
}
