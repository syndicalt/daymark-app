import { recallPages } from "../background/daymarkClient";
import { MemoryStateBadge } from "./MemoryStateBadge";
import { RecallSearch, type RecallResult } from "./RecallSearch";
import { TrailList } from "./TrailList";

export function App() {
  async function recall(query: string): Promise<RecallResult[]> {
    const response = (await recallPages({ query, limit: 10 })) as { results: RecallResult[] };
    return response.results;
  }

  return (
    <main>
      <MemoryStateBadge state="remembered" />
      <RecallSearch recall={recall} />
      <TrailList trails={[]} />
    </main>
  );
}
