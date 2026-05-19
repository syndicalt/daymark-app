import type { MemoryState } from "@daymark/contracts";

const LABELS: Record<MemoryState, string> = {
  remembered: "Remembered",
  session_only: "Session only",
  private: "Private",
  forgotten: "Forgotten",
};

export function MemoryStateBadge({ state }: { state: MemoryState }) {
  return <span aria-label={`Memory state: ${LABELS[state]}`}>{LABELS[state]}</span>;
}
