import type { CurrentUser } from "@shared/api/authContract";
import { fullName } from "./fullName";

/** Ime i email u redu liste. */
export function PersonCell({ person }: { person: CurrentUser }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold wrap-anywhere">{fullName(person)}</p>
      <p className="wrap-anywhere text-muted">{person.email}</p>
    </div>
  );
}
