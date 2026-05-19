const IGNORED_SELECTORS = "script, style, noscript, svg, canvas";

export interface ExtractedPageMemory {
  url: string;
  title: string;
  text: string;
}

export function extractPageMemory(url: string): ExtractedPageMemory {
  const clone = document.body.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(IGNORED_SELECTORS).forEach((node) => node.remove());

  return {
    url,
    title: document.title.trim(),
    text: normalizeText(clone.innerText || clone.textContent || ""),
  };
}

function normalizeText(value: string): string {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}
