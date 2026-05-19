import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("extension manifest", () => {
  it("packages built background and content scripts", () => {
    const manifestPath = path.resolve(process.cwd(), "public/manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
      background: { service_worker: string };
      content_scripts: Array<{ js: string[] }>;
    };

    expect(manifest.background.service_worker).toBe("assets/background.js");
    expect(manifest.content_scripts[0]?.js).toEqual(["assets/contentScript.js"]);
  });
});
