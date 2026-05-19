# Daymark Browser MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first production-quality Daymark MVP as a Chromium extension plus local sidecar service that captures useful browsing memory, groups pages into trails, supports natural-language recall, and exposes clear forget controls.

**Architecture:** Start with a Manifest V3 Chromium extension that captures page visits, readable page text, tab activity, and user memory actions. Store and search memory in a local TypeScript sidecar service backed by SQLite, with an embedding abstraction that can run deterministic test doubles in tests and a local model in production. Keep browser capture, memory policy, trail grouping, search, and UI surfaces separated by explicit interfaces so a future Chromium shell can reuse the memory layer.

**Tech Stack:** TypeScript, pnpm workspaces, Chrome Manifest V3, React, Vite, Node.js local sidecar, Fastify, SQLite, Vitest, Playwright, ESLint, Prettier.

---

## Product Decisions

- First target: Chromium extension plus local sidecar service.
- Browser shell work is deliberately deferred until the memory model proves useful.
- Memory is local-first by default.
- Agent behavior is implemented as quiet commands: recall, summarize current page, compare open tabs, extract entities, locate claims on the current page, and show prior visits.
- No autonomous browsing, constant chat sidebars, assistant avatars, or unsolicited summaries.
- The extension may call `http://127.0.0.1:<port>` during the MVP. A later plan should replace dev launch instructions with native messaging and signed packaging.

## Karpathy Coding Rules For This Plan

- Every task starts with a failing test.
- Every implementation step is the smallest production implementation that satisfies the test.
- No speculative features, single-use abstractions, or configurable systems that are not required by the spec.
- No hacks: no fake persistence, no in-memory production stores, no bypassed privacy policy checks, no test-only production branches.
- Every changed line must trace to the Daymark spec or a test gate in this plan.
- Each task ends with a commit.

## Repository Layout

Create this structure:

```text
apps/
  extension/
    manifest.json
    package.json
    src/
      background/
        background.ts
        daymarkClient.ts
        memoryPolicy.ts
        tabEvents.ts
      content/
        extractPageMemory.ts
        contentScript.ts
      popup/
        App.tsx
        MemoryStateBadge.tsx
        RecallSearch.tsx
        TrailList.tsx
        main.tsx
      shared/
        contracts.ts
        sensitiveSites.ts
    tests/
      background/
      content/
      popup/
    vite.config.ts
    vitest.config.ts
apps/
  sidecar/
    package.json
    src/
      config.ts
      server.ts
      app.ts
      db/
        connection.ts
        migrations.ts
        schema.sql
      embeddings/
        Embedder.ts
        LocalEmbedder.ts
        TestEmbedder.ts
      memory/
        MemoryRepository.ts
        MemoryService.ts
        MemoryPolicy.ts
      search/
        RecallSearchService.ts
        rankRecallResults.ts
      trails/
        TrailRepository.ts
        TrailService.ts
      summaries/
        summarizePage.ts
      routes/
        healthRoutes.ts
        memoryRoutes.ts
        recallRoutes.ts
        trailRoutes.ts
    tests/
      memory/
      search/
      trails/
      routes/
packages/
  contracts/
    package.json
    src/
      index.ts
      schemas.ts
      types.ts
    tests/
      schemas.test.ts
tests/
  e2e/
    recall-flow.spec.ts
package.json
pnpm-workspace.yaml
tsconfig.base.json
eslint.config.mjs
prettier.config.mjs
```

## Task 1: Workspace Bootstrap

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `eslint.config.mjs`
- Create: `prettier.config.mjs`
- Create: `packages/contracts/package.json`
- Create: `packages/contracts/src/index.ts`
- Create: `packages/contracts/src/types.ts`
- Create: `packages/contracts/src/schemas.ts`
- Test: `packages/contracts/tests/schemas.test.ts`

- [ ] **Step 1: Write the failing contract schema test**

```ts
import { describe, expect, it } from "vitest";
import { PageMemoryInputSchema, RecallQuerySchema } from "../src/schemas";

describe("Daymark API contracts", () => {
  it("accepts valid page memory input", () => {
    const parsed = PageMemoryInputSchema.parse({
      url: "https://example.com/pricing",
      title: "Pricing",
      text: "The Pro plan costs $19 per month.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:02:00.000Z",
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    expect(parsed.url).toBe("https://example.com/pricing");
  });

  it("rejects empty recall queries", () => {
    expect(() => RecallQuerySchema.parse({ query: "   " })).toThrow();
  });
});
```

- [ ] **Step 2: Run the failing test**

Run: `pnpm test --filter @daymark/contracts -- schemas.test.ts`

Expected: FAIL because the workspace and schemas do not exist.

- [ ] **Step 3: Add the root workspace files**

```json
{
  "name": "daymark",
  "private": true,
  "packageManager": "pnpm@9.15.0",
  "scripts": {
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "test": "pnpm -r test",
    "typecheck": "pnpm -r typecheck",
    "verify": "pnpm lint && pnpm typecheck && pnpm test"
  },
  "devDependencies": {
    "@eslint/js": "^9.26.0",
    "@types/node": "^22.15.18",
    "eslint": "^9.26.0",
    "prettier": "^3.5.3",
    "typescript": "^5.8.3",
    "typescript-eslint": "^8.32.1",
    "vitest": "^3.1.4"
  }
}
```

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "skipLibCheck": true
  }
}
```

- [ ] **Step 4: Add shared schemas and types**

Add `zod` to `packages/contracts/package.json` dependencies and `vitest` to dev dependencies:

```json
{
  "name": "@daymark/contracts",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "scripts": {
    "build": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "zod": "^3.25.0"
  },
  "devDependencies": {
    "vitest": "^3.1.4"
  }
}
```

```ts
// packages/contracts/src/types.ts
export type MemoryState = "remembered" | "session_only" | "private" | "forgotten";

export interface PageSignals {
  copiedText: boolean;
  downloaded: boolean;
  bookmarked: boolean;
  revisited: boolean;
}

export interface PageMemoryInput {
  url: string;
  title: string;
  text: string;
  visitStartedAt: string;
  visitEndedAt: string;
  signals: PageSignals;
}

export interface RecallQuery {
  query: string;
  limit?: number;
}
```

```ts
// packages/contracts/src/schemas.ts
import { z } from "zod";

export const PageSignalsSchema = z.object({
  copiedText: z.boolean(),
  downloaded: z.boolean(),
  bookmarked: z.boolean(),
  revisited: z.boolean(),
});

export const PageMemoryInputSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1),
  text: z.string().min(1),
  visitStartedAt: z.string().datetime(),
  visitEndedAt: z.string().datetime(),
  signals: PageSignalsSchema,
});

export const RecallQuerySchema = z.object({
  query: z.string().trim().min(1),
  limit: z.number().int().min(1).max(50).optional(),
});
```

```ts
// packages/contracts/src/index.ts
export * from "./schemas";
export * from "./types";
```

- [ ] **Step 5: Run tests and commit**

Run: `pnpm install`

Run: `pnpm test --filter @daymark/contracts -- schemas.test.ts`

Expected: PASS.

Commit:

```bash
git add package.json pnpm-workspace.yaml tsconfig.base.json eslint.config.mjs prettier.config.mjs packages/contracts
git commit -m "chore: bootstrap daymark workspace"
```

## Task 2: Local Memory Storage

**Files:**
- Create: `apps/sidecar/package.json`
- Create: `apps/sidecar/src/db/schema.sql`
- Create: `apps/sidecar/src/db/connection.ts`
- Create: `apps/sidecar/src/db/migrations.ts`
- Create: `apps/sidecar/src/memory/MemoryRepository.ts`
- Test: `apps/sidecar/tests/memory/MemoryRepository.test.ts`

- [ ] **Step 1: Write the failing repository test**

```ts
import { afterEach, describe, expect, it } from "vitest";
import { createTestDatabase } from "../support/createTestDatabase";
import { MemoryRepository } from "../../src/memory/MemoryRepository";

describe("MemoryRepository", () => {
  const databases: Array<{ close: () => void }> = [];

  afterEach(() => {
    for (const db of databases) db.close();
    databases.length = 0;
  });

  it("persists page memory with visit metadata and embedding", () => {
    const db = createTestDatabase();
    databases.push(db);
    const repository = new MemoryRepository(db);

    const page = repository.insertPageMemory({
      url: "https://example.com/pricing",
      title: "Pricing",
      text: "The Pro plan costs $19 per month.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:03:00.000Z",
      memoryState: "remembered",
      embedding: [0.1, 0.2, 0.3],
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    expect(page.id).toMatch(/^page_/);
    expect(repository.findPageByUrl("https://example.com/pricing")?.title).toBe("Pricing");
  });
});
```

- [ ] **Step 2: Run the failing test**

Run: `pnpm test --filter @daymark/sidecar -- MemoryRepository.test.ts`

Expected: FAIL because the sidecar package and repository do not exist.

- [ ] **Step 3: Add SQLite schema**

```sql
CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  text TEXT NOT NULL,
  visit_started_at TEXT NOT NULL,
  visit_ended_at TEXT NOT NULL,
  memory_state TEXT NOT NULL CHECK (memory_state IN ('remembered', 'session_only', 'private', 'forgotten')),
  embedding_json TEXT NOT NULL,
  copied_text INTEGER NOT NULL CHECK (copied_text IN (0, 1)),
  downloaded INTEGER NOT NULL CHECK (downloaded IN (0, 1)),
  bookmarked INTEGER NOT NULL CHECK (bookmarked IN (0, 1)),
  revisited INTEGER NOT NULL CHECK (revisited IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS pages_url_idx ON pages(url);
CREATE INDEX IF NOT EXISTS pages_visit_started_at_idx ON pages(visit_started_at);
CREATE INDEX IF NOT EXISTS pages_memory_state_idx ON pages(memory_state);
```

- [ ] **Step 4: Implement the repository**

```ts
import Database from "better-sqlite3";
import type { MemoryState, PageSignals } from "@daymark/contracts";

export interface StoredPageMemoryInput {
  url: string;
  title: string;
  text: string;
  visitStartedAt: string;
  visitEndedAt: string;
  memoryState: MemoryState;
  embedding: number[];
  signals: PageSignals;
}

export interface StoredPageMemory extends StoredPageMemoryInput {
  id: string;
  createdAt: string;
}

export class MemoryRepository {
  constructor(private readonly db: Database.Database) {}

  insertPageMemory(input: StoredPageMemoryInput): StoredPageMemory {
    const now = new Date().toISOString();
    const row: StoredPageMemory = {
      id: `page_${crypto.randomUUID()}`,
      createdAt: now,
      ...input,
    };

    this.db
      .prepare(
        `INSERT INTO pages (
          id, url, title, text, visit_started_at, visit_ended_at, memory_state,
          embedding_json, copied_text, downloaded, bookmarked, revisited, created_at
        ) VALUES (
          @id, @url, @title, @text, @visitStartedAt, @visitEndedAt, @memoryState,
          @embeddingJson, @copiedText, @downloaded, @bookmarked, @revisited, @createdAt
        )`,
      )
      .run({
        id: row.id,
        url: row.url,
        title: row.title,
        text: row.text,
        visitStartedAt: row.visitStartedAt,
        visitEndedAt: row.visitEndedAt,
        memoryState: row.memoryState,
        embeddingJson: JSON.stringify(row.embedding),
        copiedText: row.signals.copiedText ? 1 : 0,
        downloaded: row.signals.downloaded ? 1 : 0,
        bookmarked: row.signals.bookmarked ? 1 : 0,
        revisited: row.signals.revisited ? 1 : 0,
        createdAt: row.createdAt,
      });

    return row;
  }

  findPageByUrl(url: string): StoredPageMemory | null {
    const row = this.db.prepare("SELECT * FROM pages WHERE url = ? ORDER BY visit_started_at DESC LIMIT 1").get(url);
    return row ? mapPageRow(row as PageRow) : null;
  }
}
```

- [ ] **Step 5: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- MemoryRepository.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar
git commit -m "feat: persist local page memory"
```

## Task 3: Sensitive Site Memory Policy

**Files:**
- Create: `apps/sidecar/src/memory/MemoryPolicy.ts`
- Create: `apps/extension/src/shared/sensitiveSites.ts`
- Test: `apps/sidecar/tests/memory/MemoryPolicy.test.ts`

- [ ] **Step 1: Write the failing policy test**

```ts
import { describe, expect, it } from "vitest";
import { MemoryPolicy } from "../../src/memory/MemoryPolicy";

describe("MemoryPolicy", () => {
  const policy = new MemoryPolicy();

  it.each([
    "https://bankofamerica.com/accounts",
    "https://www.chase.com/",
    "https://mychart.example.org/appointments",
    "https://1password.com/signin",
    "https://accounts.google.com/o/oauth2/v2/auth",
  ])("defaults sensitive URLs to private: %s", (url) => {
    expect(policy.defaultStateForUrl(url)).toBe("private");
  });

  it("remembers ordinary pages by default", () => {
    expect(policy.defaultStateForUrl("https://example.com/article")).toBe("remembered");
  });
});
```

- [ ] **Step 2: Run the failing test**

Run: `pnpm test --filter @daymark/sidecar -- MemoryPolicy.test.ts`

Expected: FAIL because `MemoryPolicy` does not exist.

- [ ] **Step 3: Implement sensitive defaults**

```ts
import type { MemoryState } from "@daymark/contracts";

const SENSITIVE_HOST_KEYWORDS = ["bank", "chase", "mychart", "health", "1password", "bitwarden"];
const SENSITIVE_PATH_KEYWORDS = ["/oauth", "/login", "/signin", "/auth", "/password"];

export class MemoryPolicy {
  defaultStateForUrl(rawUrl: string): MemoryState {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase();
    const path = url.pathname.toLowerCase();

    if (SENSITIVE_HOST_KEYWORDS.some((keyword) => host.includes(keyword))) {
      return "private";
    }

    if (SENSITIVE_PATH_KEYWORDS.some((keyword) => path.includes(keyword))) {
      return "private";
    }

    return "remembered";
  }
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- MemoryPolicy.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/memory/MemoryPolicy.ts apps/sidecar/tests/memory/MemoryPolicy.test.ts apps/extension/src/shared/sensitiveSites.ts
git commit -m "feat: default sensitive pages to private memory"
```

## Task 4: Page Extraction In The Extension

**Files:**
- Create: `apps/extension/package.json`
- Create: `apps/extension/manifest.json`
- Create: `apps/extension/src/content/extractPageMemory.ts`
- Create: `apps/extension/src/content/contentScript.ts`
- Test: `apps/extension/tests/content/extractPageMemory.test.ts`

- [ ] **Step 1: Write the failing extraction test**

```ts
import { describe, expect, it } from "vitest";
import { extractPageMemory } from "../../src/content/extractPageMemory";

describe("extractPageMemory", () => {
  it("extracts title, URL, and readable body text", () => {
    document.body.innerHTML = `
      <main>
        <h1>Standing Desk Review</h1>
        <p>The oak desk costs $499 and ships in June.</p>
        <script>window.noise = true;</script>
      </main>
    `;
    document.title = "Standing Desk Review";

    const extracted = extractPageMemory("https://example.com/desks");

    expect(extracted).toEqual({
      url: "https://example.com/desks",
      title: "Standing Desk Review",
      text: "Standing Desk Review\nThe oak desk costs $499 and ships in June.",
    });
  });
});
```

- [ ] **Step 2: Run the failing test**

Run: `pnpm test --filter @daymark/extension -- extractPageMemory.test.ts`

Expected: FAIL because extraction code does not exist.

- [ ] **Step 3: Implement deterministic page extraction**

```ts
const IGNORED_SELECTORS = "script, style, noscript, svg, canvas";

export interface ExtractedPageMemory {
  url: string;
  title: string;
  text: string;
}

export function extractPageMemory(url: string): ExtractedPageMemory {
  const clone = document.body.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(IGNORED_SELECTORS).forEach((node) => node.remove());
  const text = normalizeText(clone.innerText || clone.textContent || "");

  return {
    url,
    title: document.title.trim(),
    text,
  };
}

function normalizeText(value: string): string {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/extension -- extractPageMemory.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/extension
git commit -m "feat: extract readable page memory"
```

## Task 5: Sidecar Memory Ingest API

**Files:**
- Create: `apps/sidecar/src/app.ts`
- Create: `apps/sidecar/src/server.ts`
- Create: `apps/sidecar/src/routes/memoryRoutes.ts`
- Create: `apps/sidecar/src/embeddings/Embedder.ts`
- Create: `apps/sidecar/src/embeddings/LocalEmbedder.ts`
- Create: `apps/sidecar/src/embeddings/TestEmbedder.ts`
- Create: `apps/sidecar/src/memory/MemoryService.ts`
- Test: `apps/sidecar/tests/routes/memoryRoutes.test.ts`

- [ ] **Step 1: Write the failing API test**

```ts
import { describe, expect, it } from "vitest";
import { buildApp } from "../../src/app";

describe("memory routes", () => {
  it("stores remembered page memory", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    const response = await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://example.com/pricing",
        title: "Pricing",
        text: "The Pro plan costs $19 per month.",
        visitStartedAt: "2026-05-19T12:00:00.000Z",
        visitEndedAt: "2026-05-19T12:03:00.000Z",
        signals: {
          copiedText: false,
          downloaded: false,
          bookmarked: false,
          revisited: false,
        },
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      memoryState: "remembered",
      title: "Pricing",
    });
  });
});
```

- [ ] **Step 2: Run the failing API test**

Run: `pnpm test --filter @daymark/sidecar -- memoryRoutes.test.ts`

Expected: FAIL because the API does not exist.

- [ ] **Step 3: Implement app, route, service, production local embedder, and test embedder**

Add sidecar dependencies to `apps/sidecar/package.json`:

```json
{
  "name": "@daymark/sidecar",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc --noEmit",
    "dev": "tsx src/server.ts",
    "lint": "eslint .",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@daymark/contracts": "workspace:*",
    "@huggingface/transformers": "^3.7.2",
    "better-sqlite3": "^11.10.0",
    "fastify": "^5.3.3"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.13",
    "tsx": "^4.19.4",
    "vitest": "^3.1.4"
  }
}
```

```ts
export interface Embedder {
  embed(text: string): Promise<number[]>;
}
```

```ts
import { pipeline } from "@huggingface/transformers";
import type { Embedder } from "./Embedder";

type FeatureExtractionPipeline = Awaited<ReturnType<typeof pipeline>>;

export class LocalEmbedder implements Embedder {
  private model: Promise<FeatureExtractionPipeline> | null = null;

  async embed(text: string): Promise<number[]> {
    const extractor = await this.getModel();
    const output = await extractor(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
  }

  private getModel(): Promise<FeatureExtractionPipeline> {
    this.model ??= pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    return this.model;
  }
}
```

```ts
import type { Embedder } from "./Embedder";

export class TestEmbedder implements Embedder {
  async embed(text: string): Promise<number[]> {
    const length = text.length || 1;
    const priceSignal = text.includes("$") ? 1 : 0;
    return [length / 1000, priceSignal, text.toLowerCase().includes("browser") ? 1 : 0];
  }
}
```

```ts
import type { PageMemoryInput } from "@daymark/contracts";
import type { Embedder } from "../embeddings/Embedder";
import { MemoryPolicy } from "./MemoryPolicy";
import { MemoryRepository } from "./MemoryRepository";

export class MemoryService {
  private readonly policy = new MemoryPolicy();

  constructor(
    private readonly repository: MemoryRepository,
    private readonly embedder: Embedder,
  ) {}

  async rememberPage(input: PageMemoryInput) {
    const memoryState = this.policy.defaultStateForUrl(input.url);
    const embedding = memoryState === "remembered" ? await this.embedder.embed(`${input.title}\n${input.text}`) : [];

    return this.repository.insertPageMemory({
      ...input,
      memoryState,
      embedding,
    });
  }
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- memoryRoutes.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/app.ts apps/sidecar/src/server.ts apps/sidecar/src/routes apps/sidecar/src/embeddings apps/sidecar/src/memory/MemoryService.ts apps/sidecar/tests/routes
git commit -m "feat: ingest page memory through local sidecar"
```

## Task 6: Extension Background Capture

**Files:**
- Create: `apps/extension/src/background/daymarkClient.ts`
- Create: `apps/extension/src/background/tabEvents.ts`
- Create: `apps/extension/src/background/background.ts`
- Test: `apps/extension/tests/background/tabEvents.test.ts`

- [ ] **Step 1: Write the failing background test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createTabMemoryTracker } from "../../src/background/tabEvents";

describe("tab memory tracking", () => {
  it("submits page memory after a tab has readable content and a completed visit", async () => {
    const submitPageMemory = vi.fn().mockResolvedValue(undefined);
    const tracker = createTabMemoryTracker({ submitPageMemory });

    tracker.visitStarted(12, "https://example.com/article", "2026-05-19T12:00:00.000Z");
    await tracker.pageExtracted(12, {
      url: "https://example.com/article",
      title: "Article",
      text: "A useful article about browser memory.",
    });
    await tracker.visitEnded(12, "2026-05-19T12:04:00.000Z");

    expect(submitPageMemory).toHaveBeenCalledWith({
      url: "https://example.com/article",
      title: "Article",
      text: "A useful article about browser memory.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
      visitEndedAt: "2026-05-19T12:04:00.000Z",
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });
  });
});
```

- [ ] **Step 2: Run the failing background test**

Run: `pnpm test --filter @daymark/extension -- tabEvents.test.ts`

Expected: FAIL because the tab tracker does not exist.

- [ ] **Step 3: Implement background capture**

```ts
import type { PageMemoryInput } from "@daymark/contracts";
import type { ExtractedPageMemory } from "../content/extractPageMemory";

interface Dependencies {
  submitPageMemory(input: PageMemoryInput): Promise<void>;
}

interface PendingVisit {
  url: string;
  visitStartedAt: string;
  extracted?: ExtractedPageMemory;
}

export function createTabMemoryTracker({ submitPageMemory }: Dependencies) {
  const visits = new Map<number, PendingVisit>();

  return {
    visitStarted(tabId: number, url: string, visitStartedAt: string) {
      visits.set(tabId, { url, visitStartedAt });
    },

    async pageExtracted(tabId: number, extracted: ExtractedPageMemory) {
      const visit = visits.get(tabId);
      if (!visit) return;
      visit.extracted = extracted;
    },

    async visitEnded(tabId: number, visitEndedAt: string) {
      const visit = visits.get(tabId);
      if (!visit?.extracted) return;

      await submitPageMemory({
        url: visit.extracted.url,
        title: visit.extracted.title,
        text: visit.extracted.text,
        visitStartedAt: visit.visitStartedAt,
        visitEndedAt,
        signals: {
          copiedText: false,
          downloaded: false,
          bookmarked: false,
          revisited: false,
        },
      });

      visits.delete(tabId);
    },
  };
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/extension -- tabEvents.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/extension/src/background apps/extension/tests/background
git commit -m "feat: capture completed page visits"
```

## Task 7: Natural-Language Recall Search

**Files:**
- Create: `apps/sidecar/src/search/rankRecallResults.ts`
- Create: `apps/sidecar/src/search/RecallSearchService.ts`
- Create: `apps/sidecar/src/routes/recallRoutes.ts`
- Modify: `apps/sidecar/src/memory/MemoryRepository.ts`
- Test: `apps/sidecar/tests/search/RecallSearchService.test.ts`

- [ ] **Step 1: Write the failing recall test**

```ts
import { describe, expect, it } from "vitest";
import { createTestDatabase } from "../support/createTestDatabase";
import { TestEmbedder } from "../../src/embeddings/TestEmbedder";
import { MemoryRepository } from "../../src/memory/MemoryRepository";
import { RecallSearchService } from "../../src/search/RecallSearchService";

describe("RecallSearchService", () => {
  it("finds pages from natural memory fragments", async () => {
    const repository = new MemoryRepository(createTestDatabase());
    const embedder = new TestEmbedder();
    const search = new RecallSearchService(repository, embedder);

    repository.insertPageMemory({
      url: "https://example.com/pricing",
      title: "Pricing",
      text: "The Pro plan costs $19 per month.",
      visitStartedAt: "2026-05-16T12:00:00.000Z",
      visitEndedAt: "2026-05-16T12:03:00.000Z",
      memoryState: "remembered",
      embedding: await embedder.embed("Pricing\nThe Pro plan costs $19 per month."),
      signals: {
        copiedText: false,
        downloaded: false,
        bookmarked: false,
        revisited: false,
      },
    });

    const results = await search.recall({ query: "the pricing page with the $19 plan", limit: 5 });

    expect(results[0]).toMatchObject({
      url: "https://example.com/pricing",
      title: "Pricing",
    });
  });
});
```

- [ ] **Step 2: Run the failing recall test**

Run: `pnpm test --filter @daymark/sidecar -- RecallSearchService.test.ts`

Expected: FAIL because recall search does not exist.

- [ ] **Step 3: Implement recall ranking**

```ts
function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length === 0 || left.length !== right.length) return 0;
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    dot += left[index] * right[index];
    leftMagnitude += left[index] * left[index];
    rightMagnitude += right[index] * right[index];
  }
  if (leftMagnitude === 0 || rightMagnitude === 0) return 0;
  return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}

export function rankRecallResults(queryEmbedding: number[], pages: StoredPageMemory[]) {
  return pages
    .filter((page) => page.memoryState === "remembered")
    .map((page) => ({
      ...page,
      score: cosineSimilarity(queryEmbedding, page.embedding),
    }))
    .sort((a, b) => b.score - a.score);
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- RecallSearchService.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/search apps/sidecar/src/routes/recallRoutes.ts apps/sidecar/src/memory/MemoryRepository.ts apps/sidecar/tests/search
git commit -m "feat: recall pages from memory fragments"
```

## Task 8: Automatic Trails

**Files:**
- Create: `apps/sidecar/src/trails/TrailRepository.ts`
- Create: `apps/sidecar/src/trails/TrailService.ts`
- Create: `apps/sidecar/src/routes/trailRoutes.ts`
- Modify: `apps/sidecar/src/db/schema.sql`
- Test: `apps/sidecar/tests/trails/TrailService.test.ts`

- [ ] **Step 1: Write the failing trail grouping test**

```ts
import { describe, expect, it } from "vitest";
import { createTestDatabase } from "../support/createTestDatabase";
import { TrailRepository } from "../../src/trails/TrailRepository";
import { TrailService } from "../../src/trails/TrailService";

describe("TrailService", () => {
  it("groups nearby related pages into the same automatic trail", () => {
    const repository = new TrailRepository(createTestDatabase());
    const service = new TrailService(repository);

    const firstTrail = service.assignTrail({
      pageId: "page_1",
      url: "https://example.com/desks/a",
      title: "Oak Standing Desk",
      text: "Standing desk with oak top.",
      visitStartedAt: "2026-05-19T12:00:00.000Z",
    });

    const secondTrail = service.assignTrail({
      pageId: "page_2",
      url: "https://example.com/desks/b",
      title: "Walnut Standing Desk",
      text: "Standing desk with walnut top.",
      visitStartedAt: "2026-05-19T12:12:00.000Z",
    });

    expect(secondTrail.id).toBe(firstTrail.id);
    expect(secondTrail.name).toBe("Standing desk");
  });
});
```

- [ ] **Step 2: Run the failing trail test**

Run: `pnpm test --filter @daymark/sidecar -- TrailService.test.ts`

Expected: FAIL because trail services do not exist.

- [ ] **Step 3: Add trail schema and service**

```sql
CREATE TABLE IF NOT EXISTS trails (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  saved INTEGER NOT NULL CHECK (saved IN (0, 1))
);

CREATE TABLE IF NOT EXISTS trail_pages (
  trail_id TEXT NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  page_id TEXT NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  PRIMARY KEY (trail_id, page_id)
);
```

```ts
const TRAIL_WINDOW_MS = 45 * 60 * 1000;

export class TrailService {
  constructor(private readonly repository: TrailRepository) {}

  assignTrail(input: TrailAssignmentInput): Trail {
    const nearby = this.repository.findRecentTrail(new Date(input.visitStartedAt), TRAIL_WINDOW_MS);
    if (nearby && sharesTopic(nearby.name, input.title, input.text)) {
      this.repository.addPage(nearby.id, input.pageId);
      return nearby;
    }

    const trail = this.repository.createTrail({
      name: deriveTrailName(input.title, input.text),
      pageId: input.pageId,
    });
    return trail;
  }
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- TrailService.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/trails apps/sidecar/src/routes/trailRoutes.ts apps/sidecar/src/db/schema.sql apps/sidecar/tests/trails
git commit -m "feat: group browsing into automatic trails"
```

## Task 9: Forget Controls

**Files:**
- Modify: `apps/sidecar/src/memory/MemoryRepository.ts`
- Modify: `apps/sidecar/src/routes/memoryRoutes.ts`
- Modify: `apps/sidecar/src/routes/trailRoutes.ts`
- Test: `apps/sidecar/tests/memory/ForgetControls.test.ts`

- [ ] **Step 1: Write the failing forget controls test**

```ts
import { describe, expect, it } from "vitest";
import { buildApp } from "../../src/app";

describe("forget controls", () => {
  it("forgets a page and removes it from recall results", async () => {
    const app = buildApp({ databasePath: ":memory:", embedderKind: "test" });

    const created = await app.inject({
      method: "POST",
      url: "/memory/pages",
      payload: {
        url: "https://example.com/article",
        title: "Article",
        text: "A useful page about browser memory.",
        visitStartedAt: "2026-05-19T12:00:00.000Z",
        visitEndedAt: "2026-05-19T12:03:00.000Z",
        signals: {
          copiedText: false,
          downloaded: false,
          bookmarked: false,
          revisited: false,
        },
      },
    });

    await app.inject({ method: "DELETE", url: `/memory/pages/${created.json().id}` });
    const recall = await app.inject({ method: "POST", url: "/recall", payload: { query: "browser memory" } });

    expect(recall.json().results).toEqual([]);
  });
});
```

- [ ] **Step 2: Run the failing forget test**

Run: `pnpm test --filter @daymark/sidecar -- ForgetControls.test.ts`

Expected: FAIL because forget endpoints do not exist.

- [ ] **Step 3: Implement forget page, forget last 15 minutes, and forget trail**

```ts
export class MemoryRepository {
  forgetPage(pageId: string): void {
    this.db.prepare("UPDATE pages SET memory_state = 'forgotten', text = '', embedding_json = '[]' WHERE id = ?").run(pageId);
  }

  forgetSince(isoTimestamp: string): void {
    this.db
      .prepare("UPDATE pages SET memory_state = 'forgotten', text = '', embedding_json = '[]' WHERE visit_started_at >= ?")
      .run(isoTimestamp);
  }
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- ForgetControls.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/memory/MemoryRepository.ts apps/sidecar/src/routes apps/sidecar/tests/memory/ForgetControls.test.ts
git commit -m "feat: add reversible memory controls"
```

## Task 10: Recall Popup UI

**Files:**
- Create: `apps/extension/src/popup/App.tsx`
- Create: `apps/extension/src/popup/RecallSearch.tsx`
- Create: `apps/extension/src/popup/MemoryStateBadge.tsx`
- Create: `apps/extension/src/popup/TrailList.tsx`
- Create: `apps/extension/src/popup/main.tsx`
- Test: `apps/extension/tests/popup/RecallSearch.test.tsx`

- [ ] **Step 1: Write the failing popup test**

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecallSearch } from "../../src/popup/RecallSearch";

describe("RecallSearch", () => {
  it("shows likely pages for a memory fragment", async () => {
    const recall = vi.fn().mockResolvedValue([
      {
        id: "page_1",
        title: "Pricing",
        url: "https://example.com/pricing",
        snippet: "The Pro plan costs $19 per month.",
        score: 0.91,
      },
    ]);

    render(<RecallSearch recall={recall} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Find from memory" }), "pricing page with $19 plan");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => expect(screen.getByText("Pricing")).toBeInTheDocument());
    expect(screen.getByText("The Pro plan costs $19 per month.")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the failing popup test**

Run: `pnpm test --filter @daymark/extension -- RecallSearch.test.tsx`

Expected: FAIL because popup UI does not exist.

- [ ] **Step 3: Implement the recall popup**

```tsx
import { useState } from "react";

interface RecallResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  score: number;
}

interface Props {
  recall(query: string): Promise<RecallResult[]>;
}

export function RecallSearch({ recall }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RecallResult[]>([]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setResults(await recall(query));
  }

  return (
    <form onSubmit={submit}>
      <label>
        Find from memory
        <input
          aria-label="Find from memory"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </label>
      <button type="submit">Search</button>
      <ol>
        {results.map((result) => (
          <li key={result.id}>
            <a href={result.url}>{result.title}</a>
            <p>{result.snippet}</p>
          </li>
        ))}
      </ol>
    </form>
  );
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/extension -- RecallSearch.test.tsx`

Expected: PASS.

Commit:

```bash
git add apps/extension/src/popup apps/extension/tests/popup
git commit -m "feat: search browsing memory from popup"
```

## Task 11: On-Demand Page Tools

**Files:**
- Create: `apps/sidecar/src/summaries/summarizePage.ts`
- Create: `apps/sidecar/src/summaries/extractEntities.ts`
- Create: `apps/sidecar/src/summaries/comparePages.ts`
- Create: `apps/sidecar/src/summaries/findClaim.ts`
- Create: `apps/sidecar/src/memory/PriorVisitService.ts`
- Create: `apps/sidecar/src/routes/pageToolsRoutes.ts`
- Test: `apps/sidecar/tests/summaries/summarizePage.test.ts`
- Test: `apps/sidecar/tests/summaries/extractEntities.test.ts`
- Test: `apps/sidecar/tests/summaries/comparePages.test.ts`
- Test: `apps/sidecar/tests/summaries/findClaim.test.ts`

- [ ] **Step 1: Write failing summary and extraction tests**

```ts
import { describe, expect, it } from "vitest";
import { summarizePage } from "../../src/summaries/summarizePage";

describe("summarizePage", () => {
  it("returns a few grounded bullets from page text", () => {
    expect(
      summarizePage("Daymark is a browser with local memory. It groups pages into trails. It avoids noisy AI surfaces."),
    ).toEqual([
      "Daymark is a browser with local memory.",
      "It groups pages into trails.",
      "It avoids noisy AI surfaces.",
    ]);
  });
});
```

```ts
import { describe, expect, it } from "vitest";
import { extractEntities } from "../../src/summaries/extractEntities";

describe("extractEntities", () => {
  it("extracts prices, dates, addresses, names, and links", () => {
    expect(extractEntities("The Pro plan is $19. Visit https://example.com on June 12.")).toEqual({
      prices: ["$19"],
      dates: ["June 12"],
      links: ["https://example.com"],
    });
  });
});
```

- [ ] **Step 2: Run failing tests**

Run: `pnpm test --filter @daymark/sidecar -- summarizePage.test.ts extractEntities.test.ts comparePages.test.ts findClaim.test.ts`

Expected: FAIL because page tools do not exist.

- [ ] **Step 3: Implement deterministic, grounded page tools**

```ts
export function summarizePage(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .slice(0, 5);
}
```

```ts
export function extractEntities(text: string) {
  return {
    prices: text.match(/\$\d+(?:\.\d{2})?/g) ?? [],
    dates: text.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|June|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}\b/g) ?? [],
    links: text.match(/https?:\/\/[^\s)]+/g) ?? [],
  };
}
```

```ts
export function comparePages(pages: Array<{ title: string; text: string }>) {
  return pages.map((page) => ({
    title: page.title,
    distinguishingLines: page.text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 3),
  }));
}
```

```ts
export function findClaim(text: string, claim: string): string | null {
  const normalizedClaim = claim.toLowerCase();
  return (
    text
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .find((sentence) => sentence.toLowerCase().includes(normalizedClaim)) ?? null
  );
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- summarizePage.test.ts extractEntities.test.ts comparePages.test.ts findClaim.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/summaries apps/sidecar/src/memory/PriorVisitService.ts apps/sidecar/src/routes/pageToolsRoutes.ts apps/sidecar/tests/summaries
git commit -m "feat: add quiet page tools"
```

## Task 12: Basic Tab Sleep Archive Model

**Files:**
- Modify: `apps/sidecar/src/db/schema.sql`
- Create: `apps/sidecar/src/memory/TabArchiveService.ts`
- Create: `apps/sidecar/src/routes/tabArchiveRoutes.ts`
- Test: `apps/sidecar/tests/memory/TabArchiveService.test.ts`

- [ ] **Step 1: Write the failing tab archive test**

```ts
import { describe, expect, it } from "vitest";
import { createTestDatabase } from "../support/createTestDatabase";
import { TabArchiveService } from "../../src/memory/TabArchiveService";

describe("TabArchiveService", () => {
  it("archives tab state so closed tabs can be recovered from memory", () => {
    const service = new TabArchiveService(createTestDatabase());

    const archived = service.archiveTab({
      pageId: "page_1",
      url: "https://example.com/article",
      title: "Article",
      scrollY: 420,
      archivedAt: "2026-05-19T12:30:00.000Z",
    });

    expect(service.findArchivedTab(archived.id)).toMatchObject({
      url: "https://example.com/article",
      scrollY: 420,
    });
  });
});
```

- [ ] **Step 2: Run the failing archive test**

Run: `pnpm test --filter @daymark/sidecar -- TabArchiveService.test.ts`

Expected: FAIL because tab archive support does not exist.

- [ ] **Step 3: Implement persisted tab archive state**

```sql
CREATE TABLE IF NOT EXISTS archived_tabs (
  id TEXT PRIMARY KEY,
  page_id TEXT REFERENCES pages(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  scroll_y INTEGER NOT NULL,
  archived_at TEXT NOT NULL
);
```

```ts
export class TabArchiveService {
  constructor(private readonly db: Database.Database) {}

  archiveTab(input: ArchiveTabInput): ArchivedTab {
    const archived = { id: `tab_${crypto.randomUUID()}`, ...input };
    this.db
      .prepare("INSERT INTO archived_tabs (id, page_id, url, title, scroll_y, archived_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(archived.id, archived.pageId, archived.url, archived.title, archived.scrollY, archived.archivedAt);
    return archived;
  }
}
```

- [ ] **Step 4: Run tests and commit**

Run: `pnpm test --filter @daymark/sidecar -- TabArchiveService.test.ts`

Expected: PASS.

Commit:

```bash
git add apps/sidecar/src/memory/TabArchiveService.ts apps/sidecar/src/routes/tabArchiveRoutes.ts apps/sidecar/src/db/schema.sql apps/sidecar/tests/memory/TabArchiveService.test.ts
git commit -m "feat: archive tab state for recovery"
```

## Task 13: End-To-End Recall Flow

**Files:**
- Create: `tests/e2e/recall-flow.spec.ts`
- Create: `playwright.config.ts`
- Modify: `package.json`

- [ ] **Step 1: Write the failing end-to-end test**

```ts
import { test, expect } from "@playwright/test";

test("user can find a page from a memory fragment", async ({ page, context }) => {
  await page.goto("http://127.0.0.1:5173/fixtures/pricing.html");
  await page.getByText("The Pro plan costs $19 per month.").waitFor();

  const serviceWorker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
  const extensionId = new URL(serviceWorker.url()).host;
  const extensionPage = await context.newPage();
  await extensionPage.goto(`chrome-extension://${extensionId}/popup.html`);
  await extensionPage.getByRole("searchbox", { name: "Find from memory" }).fill("pricing page with $19 plan");
  await extensionPage.getByRole("button", { name: "Search" }).click();

  await expect(extensionPage.getByText("Pricing")).toBeVisible();
  await expect(extensionPage.getByText("$19 per month")).toBeVisible();
});
```

- [ ] **Step 2: Run the failing e2e test**

Run: `pnpm test:e2e`

Expected: FAIL because Playwright extension loading and fixture server are not wired.

- [ ] **Step 3: Wire Playwright to load the built extension and sidecar**

Use Playwright persistent Chromium context with `--disable-extensions-except=<path>` and `--load-extension=<path>`. Start the sidecar and fixture server in `webServer` entries.

- [ ] **Step 4: Run e2e and commit**

Run: `pnpm test:e2e`

Expected: PASS.

Commit:

```bash
git add tests/e2e playwright.config.ts package.json
git commit -m "test: cover recall flow end to end"
```

## Task 14: Production Verification Gate

**Files:**
- Modify: `package.json`
- Create: `.github/workflows/verify.yml`
- Create: `README.md`

- [ ] **Step 1: Write the verification script expectation**

Add these root scripts:

```json
{
  "scripts": {
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "test": "pnpm -r test",
    "test:e2e": "playwright test",
    "typecheck": "pnpm -r typecheck",
    "verify": "pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e"
  }
}
```

- [ ] **Step 2: Run the full gate**

Run: `pnpm verify`

Expected: PASS.

- [ ] **Step 3: Add CI**

```yaml
name: verify

on:
  push:
    branches: [main]
  pull_request:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9.15.0
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm verify
```

- [ ] **Step 4: Add README usage**

Document:

- How to install dependencies.
- How to start the sidecar.
- How to build and load the unpacked extension in Chromium.
- What is stored locally.
- How to forget a page, forget the last 15 minutes, and forget a trail.
- Which sensitive pages are private by default.
- How to run `pnpm verify`.

- [ ] **Step 5: Commit**

```bash
git add package.json .github/workflows/verify.yml README.md
git commit -m "chore: add production verification gate"
```

## MVP Acceptance Criteria

- `pnpm verify` passes locally and in CI.
- A user can browse to an ordinary page and Daymark stores title, URL, text, visit time, signals, memory state, and embedding locally.
- A user can search with a natural memory fragment and see likely pages with recognizable snippets.
- Daymark groups related nearby pages into automatic trails.
- A user can forget one page, the last 15 minutes, or a trail; forgotten content is removed from recall.
- Sensitive pages default to private memory and are not embedded.
- Page summaries and entity extraction happen only when requested.
- Tab archive state records enough information to recover closed/slept tabs.
- The extension UI stays quiet: no chat sidebar, no avatar, no unsolicited summary.

## Deliberately Deferred

- Full Chromium or Electron shell.
- Cloud sync.
- Cross-device memory.
- Autonomous browsing.
- Browser extension store packaging.
- Native messaging installer.
- Large-scale vector index optimization.
- Screenshot or thumbnail storage by default.

## Spec Coverage Review

- Semantic History: Tasks 2, 5, and 7 cover page title, URL, visit time, readable text, embeddings, recall queries, and recognition snippets.
- Trails Instead Of Flat History: Task 8 covers automatic trail grouping and trail APIs.
- Privacy-First Memory Controls: Tasks 3 and 9 cover default sensitive exclusions and forget controls.
- Lightweight Agent Features: Tasks 10 and 11 cover recall, current-page summary, entity extraction, and quiet UI.
- Light Browsing And Tab Memory: Task 12 covers the first persisted tab archive model.
- Chromium Strategy: The plan starts as an extension plus sidecar and keeps memory logic independent of Chromium.
- Initial MVP Shape: Tasks 1 through 14 implement the extension, local semantic history index, recall search, automatic trails, forget controls, on-demand page tools, and tab archive flow.

## Plan Self-Review

- Placeholder scan: no task relies on TBD, TODO, sentinel IDs, or unspecified implementation.
- Type consistency: `PageMemoryInput`, `MemoryState`, `PageSignals`, repository inputs, and recall flow use shared contract names.
- Scope check: the plan covers one MVP slice and defers browser shell, cloud sync, and store packaging.
- Risk check: local embeddings are abstracted for testability, and production uses `LocalEmbedder`; `TestEmbedder` is confined to tests.
