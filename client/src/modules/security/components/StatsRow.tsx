import { StatCard } from "../../../components/ui/StatCard";
import { LoadError } from "../../../components/ui/LoadError";

interface StatsRowProps<TStats> {
  query: { data: TStats | undefined; error: Error | null; refetch: () => unknown };
  /** Natpis za svaki broj, redom kojim se prikazuju. */
  labels: Record<keyof TStats & string, string>;
}

/** Brojevi iznad liste. */
export function StatsRow<TStats extends object>({ query, labels }: StatsRowProps<TStats & Record<keyof TStats, number>>) {
  const { data, error, refetch } = query;
  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : null;
  const keys = Object.keys(labels) as (keyof TStats & string)[];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {keys.map((key) => (
        <StatCard key={key} label={labels[key]} value={data[key]} />
      ))}
    </dl>
  );
}
