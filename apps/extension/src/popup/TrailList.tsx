interface TrailSummary {
  id: string;
  name: string;
}

export function TrailList({ trails }: { trails: TrailSummary[] }) {
  return (
    <ol aria-label="Trails">
      {trails.map((trail) => (
        <li key={trail.id}>{trail.name}</li>
      ))}
    </ol>
  );
}
