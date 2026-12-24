import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import { teamJoinError } from "@shared/access/teamRules";
import type { BankPerson } from "@shared/api/bankContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { LoadError } from "../../../../components/ui/LoadError";
import { LoadingState } from "../../../../components/ui/LoadingState";
import { getErrorMessage } from "../../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { fullName } from "../../../access/fullName";
import { PersonCell } from "../../../access/PersonCell";
import { useCan } from "../../../access/useMyAccess";
import { useCurrentUser } from "../../../auth/useCurrentUser";
import { useAddTeamMember, useBankTeam } from "../useBankTeam";
import { AddMemberForm } from "./AddMemberForm";
import { TeamList } from "./TeamList";
import { TeamSection } from "./TeamSection";

interface YearTeamTabProps {
  bank: { id: number; place: string };
  year: number;
  /** Šalje izmjenu i poslije uspjeha prikazuje poruku. */
  onSave: (send: () => Promise<void>, done: string) => Promise<void>;
  onRemoved: (message: string) => void;
}

/** Tim banke u jednoj godini; svaka izmjena se upisuje odmah. */
export function YearTeamTab({ bank, year, onSave, onRemoved }: YearTeamTabProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const canAssign = useCan(ACTION.BANK_PEOPLE_ASSIGN);
  const { data: me } = useCurrentUser();
  const ref = { id: bank.id, year };
  const { data: team, error, refetch } = useBankTeam(ref);
  const addMember = useAddTeamMember();

  /** Ista pravila kao na serveru. */
  function blockedReason({ id, isActive, assignments }: BankPerson): string | undefined {
    if (id === me?.id) return getErrorMessage(ErrorKey.ACCESS.OWN_ACCESS);
    if (!isActive) return getErrorMessage(ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE);
    const heldRole = assignments[0]?.teamRole;
    // Ko nema ulogu može dobiti bilo koju; ko je ima, u novoj banci dobija istu.
    const reason = heldRole ? teamJoinError(assignments, bank.id, heldRole) : null;
    return reason === null ? undefined : getErrorMessage(reason);
  }

  if (!team) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  return (
    <>
      {canAssign && (
        <AddMemberForm
          year={year}
          blockedReason={blockedReason}
          onAdd={(member, personName) =>
            onSave(
              () => addMember({ ref, member }),
              t("team.added", { person: personName, bank: t("name", { place: bank.place }) }),
            )
          }
        />
      )}
      <TeamSection title={t("team.members", { year })} onRemoved={onRemoved}>
        {(askToRemove) =>
          team.length === 0 ? (
            <p className="text-muted">{t("team.empty")}</p>
          ) : (
            <TeamList
              items={team.map((member) => ({
                id: member.id,
                content: <PersonCell person={member} />,
                teamRole: member.teamRole,
                // Vlastitu dodjelu niko ne mijenja.
                remove:
                  canAssign && member.id !== me?.id
                    ? {
                        label: t("team.remove", { name: fullName(member) }),
                        onClick: () =>
                          askToRemove({
                            userId: member.id,
                            personName: fullName(member),
                            bankId: bank.id,
                            place: bank.place,
                            year,
                            teamRole: member.teamRole,
                          }),
                      }
                    : undefined,
              }))}
            />
          )
        }
      </TeamSection>
    </>
  );
}
