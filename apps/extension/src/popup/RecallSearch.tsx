import { useState } from "react";

export interface RecallResult {
  id: string;
  title: string;
  url: string;
  score: number;
  visitStartedAt: string;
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
            <p>{formatHost(result.url)}</p>
          </li>
        ))}
      </ol>
    </form>
  );
}

function formatHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}
