/** Jedan broj u pregledu, npr. na početnoj ili iznad liste. */
export function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="relative flex flex-col-reverse justify-end overflow-hidden rounded-panel border border-divider bg-card p-4 shadow-panel">
      <span aria-hidden="true" className="absolute -top-8 -right-6 size-20 rounded-full bg-bubble opacity-60" />
      <dt className="relative font-semibold">{label}</dt>
      <dd className="relative font-heading text-2xl font-bold text-brand-deep">{value}</dd>
    </div>
  );
}
