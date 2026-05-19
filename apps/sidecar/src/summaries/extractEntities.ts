export interface ExtractedEntities {
  prices: string[];
  dates: string[];
  links: string[];
}

export function extractEntities(text: string): ExtractedEntities {
  return {
    prices: text.match(/\$\d+(?:\.\d{2})?/g) ?? [],
    dates:
      text.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|June|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}\b/g) ??
      [],
    links: (text.match(/https?:\/\/[^\s)]+/g) ?? []).map((link) => link.replace(/[.,;:!?]+$/, "")),
  };
}
