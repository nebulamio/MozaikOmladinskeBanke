import type { TeamAssignment } from "../api/bankContract";
import { BANK_STATUS, type BankStatus } from "../constants/bank.const";
import { ErrorKey, type ErrorKeyValue } from "../constants/errorKeys.const";
import { isOneBankRole, type TeamRole } from "../constants/teamRole.const";

/** Ista pravila za server i za prikaz na klijentu. */

/** Kao u starom sistemu, ekran „Ljudi“ dodjeljuje samo aktivne banke; u ostale se osoba dodaje na kartici Tim. */
export const isAssignableBank = ({ status }: { status: BankStatus }) => status === BANK_STATUS.ACTIVE;

/**
 * Zašto osoba ne može u tim, ili `null` ako može. U jednoj godini ima samo jednu ulogu,
 * a u više banaka može biti samo voditelj ili voditeljica.
 */
export function teamJoinError(
  current: readonly Pick<TeamAssignment, "bankId" | "teamRole">[],
  bankId: number,
  teamRole: TeamRole,
): ErrorKeyValue | null {
  if (current.some((assignment) => assignment.bankId === bankId)) return ErrorKey.BANK_TEAM.ALREADY_MEMBER;
  if (current.some((assignment) => assignment.teamRole !== teamRole)) return ErrorKey.BANK_TEAM.ROLE_CONFLICT;
  if (current.length > 0 && isOneBankRole(teamRole)) return ErrorKey.BANK_TEAM.ONE_BANK_ROLE;
  return null;
}

export interface TeamJoinPlan {
  added: { bankId: number; teamRole: TeamRole }[];
  skipped: { bankId: number; reason: ErrorKeyValue }[];
}

/** Šta grupna dodjela radi jednoj osobi: u novoj banci dobija ulogu koju već ima te godine. */
export function planTeamJoin(
  person: { isActive: boolean; assignments: readonly Pick<TeamAssignment, "bankId" | "teamRole">[] },
  bankIds: readonly number[],
): TeamJoinPlan {
  const plan: TeamJoinPlan = { added: [], skipped: [] };
  const teamRole = person.assignments[0]?.teamRole;
  for (const bankId of bankIds) {
    const reason = !person.isActive
      ? ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE
      : teamRole === undefined
        ? ErrorKey.BANK_TEAM.NO_ROLE
        : teamJoinError([...person.assignments, ...plan.added], bankId, teamRole);
    if (reason !== null) plan.skipped.push({ bankId, reason });
    else if (teamRole !== undefined) plan.added.push({ bankId, teamRole });
  }
  return plan;
}
