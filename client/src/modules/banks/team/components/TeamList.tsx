import type { ReactNode } from "react";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { ICON_BUTTON_STYLE } from "../../../../components/ui/buttonStyles";
import { TrashIcon } from "../../../../components/ui/icons";
import { TeamRoleTag } from "./TeamRoleTag";

interface TeamListItem {
  id: number;
  /** Osoba ili banka. */
  content: ReactNode;
  teamRole: TeamRole;
  /** Izostavljeno kad se dodjela ne može ukloniti. */
  remove?: { label: string; onClick: () => void };
}

/** Dodjele s ulogom i dugmetom za uklanjanje; iste za tim banke i banke osobe. */
export function TeamList({ items }: { items: readonly TeamListItem[] }) {
  return (
    <ul className="divide-y divide-soft rounded-field border border-divider">
      {items.map(({ id, content, teamRole, remove }) => (
        <li key={id} className="flex items-center gap-2 px-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
            {content}
            <TeamRoleTag role={teamRole} />
          </div>
          {remove && (
            <button type="button" aria-label={remove.label} onClick={remove.onClick} className={ICON_BUTTON_STYLE}>
              <TrashIcon />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
