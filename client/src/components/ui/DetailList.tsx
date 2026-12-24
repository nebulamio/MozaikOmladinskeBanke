import type { ReactNode } from "react";

/** Podaci samo za čitanje, naziv iznad vrijednosti. */
export function DetailList({ children }: { children: ReactNode }) {
  return <dl className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">{children}</dl>;
}

export function Detail({ label, isWide = false, children }: { label: string; isWide?: boolean; children: ReactNode }) {
  return (
    <div className={`min-w-0 rounded-field border border-divider bg-row px-3.5 py-2.5 ${isWide ? "sm:col-span-full" : ""}`}>
      <dt className="mb-0.5 text-hint text-muted">{label}</dt>
      <dd className="font-semibold wrap-anywhere">{children}</dd>
    </div>
  );
}
