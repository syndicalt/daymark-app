import type { PageMemoryInput, RecallQuery } from "@daymark/contracts";

const SIDECAR_BASE_URL = "http://127.0.0.1:17632";

export async function submitPageMemory(input: PageMemoryInput): Promise<void> {
  const response = await fetch(`${SIDECAR_BASE_URL}/memory/pages`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Daymark sidecar rejected page memory: ${response.status}`);
  }
}

export async function recallPages(query: RecallQuery) {
  const response = await fetch(`${SIDECAR_BASE_URL}/recall`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(query),
  });

  if (!response.ok) {
    throw new Error(`Daymark sidecar recall failed: ${response.status}`);
  }

  return response.json() as Promise<unknown>;
}
