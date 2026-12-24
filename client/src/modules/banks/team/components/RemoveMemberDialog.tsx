import { useTranslation } from "react-i18next";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { ConfirmDialog } from "../../../../components/ui/ConfirmDialog";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { removeTeamMember } from "../bankTeam.api";
import { useRefreshTeam } from "../useBankTeam";

export interface RemovedMember {
  userId: number;
  personName: string;
  bankId: number;
  place: string;
  year: number;
  teamRole: TeamRole;
}

interface RemoveMemberDialogProps {
  member: RemovedMember;
  onRemoved: (message: string) => void;
  onClose: () => void;
}

/** Potvrda prije uklanjanja: osoba gubi sva prava koja ima kroz ovu ulogu. */
export function RemoveMemberDialog({ member, onRemoved, onClose }: RemoveMemberDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const refresh = useRefreshTeam();
  const { userId, personName, bankId, place, year, teamRole } = member;
  const names = { person: personName, bank: t("name", { place }), year, role: t(`teamRole.${teamRole}`) };
  return (
    <ConfirmDialog
      title={t("team.removeTitle")}
      text={t("team.removeText", names)}
      confirmLabel={t("team.removeConfirm")}
      isDangerous
      onConfirm={async () => {
        await removeTeamMember({ id: bankId, year }, userId);
        await refresh();
      }}
      onDone={() => onRemoved(t("team.removed", names))}
      onClose={onClose}
    />
  );
}
