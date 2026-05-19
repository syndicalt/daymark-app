export interface PageComparisonInput {
  title: string;
  text: string;
}

export function comparePages(pages: PageComparisonInput[]) {
  return pages.map((page) => ({
    title: page.title,
    distinguishingLines: page.text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 3),
  }));
}
