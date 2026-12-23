import type { CurrentUser } from "@shared/api/authContract";

/** Ime i email u redu liste. */
export function PersonCell({ person }: { person: CurrentUser }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold wrap-anywhere">{`${person.firstName} ${person.lastName}`}</p>
      <p className="wrap-anywhere text-muted">{person.email}</p>
    </div>
  );
}
