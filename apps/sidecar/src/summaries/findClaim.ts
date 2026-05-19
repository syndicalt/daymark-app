export function findClaim(text: string, claim: string): string | null {
  const normalizedClaim = claim.toLowerCase();
  return (
    text
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .find((sentence) => sentence.toLowerCase().includes(normalizedClaim)) ?? null
  );
}
