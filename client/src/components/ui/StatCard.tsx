/** Jedan broj u pregledu, npr. na početnoj ili iznad liste. */
export function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse justify-end rounded-panel border border-divider bg-card p-4 shadow-panel">
      <dt className="font-semibold">{label}</dt>
      <dd className="font-heading text-2xl font-bold text-brand-deep">{value}</dd>
    </div>
  );
}
