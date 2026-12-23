import { teamJoinError } from "@shared/access/teamRules";
import type { BankTeamMember } from "@shared/api/bankContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { USER_STATUS } from "@shared/constants/user.const";
import type { BankTeamMemberInput } from "@shared/validation/bankTeam.schema";
import { db } from "../../../db/client";
import { insertAccessAudit } from "../../access/accessAudit.repository";
import { assertNotOwnAccess } from "../../access/accessRules.service";
import { isSystemAdmin, lockAccount } from "../../auth/user.repository";
import { bankYearExists, type BankYearKey } from "../bankYears.repository";
import { bankYearNotFound } from "../banksErrors";
import { userNotFound } from "../../users/usersErrors";
import { deleteTeamMember, findAssignmentsOfUsers, findTeam, insertTeamMembers } from "./bankTeam.repository";
import { cannotJoinTeam, personNotActive, teamMemberNotFound } from "./bankTeamErrors";

export async function getTeam(key: BankYearKey): Promise<BankTeamMember[]> {
  if (!(await bankYearExists(db, key))) throw bankYearNotFound();
  return findTeam(db, key);
}

export async function addTeamMember(actorId: number, key: BankYearKey, member: BankTeamMemberInput): Promise<void> {
  const { userId, teamRole } = member;
  assertNotOwnAccess(actorId, userId);
  await db.transaction(async (tx) => {
    // Osoba ostaje zaključana, pa dvije istovremene dodjele ne mogu zaobići pravila o ulozi i broju banaka.
    const account = await lockAccount(tx, userId);
    if (!account || (await isSystemAdmin(tx, userId))) throw userNotFound();
    if (account.status !== USER_STATUS.ACTIVE || account.emailVerifiedAt === null) throw personNotActive();
    if (!(await bankYearExists(tx, key))) throw bankYearNotFound();
    const current = (await findAssignmentsOfUsers(tx, [userId], key.year)).get(userId) ?? [];
    const reason = teamJoinError(current, key.bankId, teamRole);
    if (reason !== null) throw cannotJoinTeam(reason);

    await insertTeamMembers(tx, [{ ...key, ...member }], actorId);
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.BANK_TEAM_ADDED,
      actorId,
      userId,
      details: { ...key, teamRole },
    });
  });
}

/** Osoba odmah gubi prava uloge za tu banku i godinu; sve ostalo što ima ostaje. */
export async function removeTeamMember(actorId: number, key: BankYearKey, userId: number): Promise<void> {
  assertNotOwnAccess(actorId, userId);
  await db.transaction(async (tx) => {
    const teamRole = await deleteTeamMember(tx, key, userId);
    if (teamRole === undefined) throw teamMemberNotFound();
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.BANK_TEAM_REMOVED,
      actorId,
      userId,
      details: { ...key, teamRole },
    });
  });
}
