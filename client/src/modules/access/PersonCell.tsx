import type { CurrentUser } from "@shared/api/authContract";
import { Avatar } from "../../components/ui/Avatar";
import { fullName } from "./fullName";

/** Inicijali, ime i email u redu liste. */
export function PersonCell({ person }: { person: CurrentUser }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar firstName={person.firstName} lastName={person.lastName} />
      <div className="min-w-0">
        <p className="font-semibold wrap-anywhere">{fullName(person)}</p>
        <p className="text-hint wrap-anywhere text-muted">{person.email}</p>
      </div>
    </div>
  );
}
