import { useTranslation } from "react-i18next";
import type { TeamAssignment } from "@shared/api/bankContract";
import { TeamRoleTag } from "../../banks/team/components/TeamRoleTag";

/** Banke koje osoba ima kroz tim. Uloga je u jednoj godini ista u svim bankama. */
export function TeamBanks({ team }: { team: readonly TeamAssignment[] }) {
  const { t } = useTranslation();
  const [first] = team;
  if (!first) return <span className="text-muted">{t("list.none")}</span>;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 max-md:justify-end">
      <span>{team.map(({ place }) => place).join(", ")}</span>
      <TeamRoleTag role={first.teamRole} />
    </div>
  );
}
