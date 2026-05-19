import { buildApp } from "../../apps/sidecar/src/app";
import { expect, test } from "@playwright/test";
import type { FastifyInstance } from "fastify";

let sidecar: FastifyInstance;
const sidecarUrl = "http://127.0.0.1:17633";

test.beforeAll(async () => {
  sidecar = buildApp({ databasePath: ":memory:", embedderKind: "test" });
  await sidecar.listen({ host: "127.0.0.1", port: 17633 });
});

test.afterAll(async () => {
  await sidecar.close();
});

test("user can find a page from a memory fragment", async ({ page, request }) => {
  await request.post(`${sidecarUrl}/memory/pages`, {
    data: {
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

  await page.goto("/");
  await page.getByRole("searchbox", { name: "Find from memory" }).fill("pricing page with $19 plan");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page.getByText("Pricing")).toBeVisible();
  await expect(page.getByText("example.com")).toBeVisible();
  await expect(page.getByText("The Pro plan costs $19 per month.")).not.toBeVisible();
});
