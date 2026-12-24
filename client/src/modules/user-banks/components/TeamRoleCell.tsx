import { useTranslation } from "react-i18next";
import type { TeamAssignment } from "@shared/api/bankContract";
import { TeamRoleTag } from "../../banks/team/components/TeamRoleTag";

/** Samo uloga osobe u timu; u kojim je bankama, vidi se u uređivanju. Uloga je u jednoj godini ista u svim bankama. */
export function TeamRoleCell({ team }: { team: readonly TeamAssignment[] }) {
  const { t } = useTranslation();
  const [first] = team;
  if (!first) return <span className="text-muted">{t("list.none")}</span>;
  return <TeamRoleTag role={first.teamRole} />;
}
