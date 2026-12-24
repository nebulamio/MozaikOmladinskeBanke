import { isAssignableBank, planTeamJoin } from "@shared/access/teamRules";
import type { BulkTeamAddResult, BulkTeamRemoveResult } from "@shared/api/bankContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import type { BulkTeamChange } from "@shared/validation/bankTeam.schema";
import { db, type Transaction } from "../../../db/client";
import { insertAccessAudits } from "../../access/accessAudit.repository";
import { assertNotOwnAccess } from "../../access/accessRules.service";
import { findBankOptions, lockPeople } from "./bankPeople.repository";
import { deleteTeamMembers, findAssignmentsOfUsers, insertTeamMembers, type TeamRow } from "./bankTeam.repository";

/**
 * Svaku osobu u svaku izabranu banku. Dodjela koju pravila ne dopuštaju se preskače, kao što je pregled
 * najavio; ostale se upisuju zajedno.
 */
export async function addPeopleToBanks(actorId: number, input: BulkTeamChange): Promise<BulkTeamAddResult> {
  const { year, userIds, bankIds } = input;
  for (const userId of userIds) assertNotOwnAccess(actorId, userId);
  return db.transaction(async (tx) => {
    const people = await lockPeople(tx, userIds);
    const assignments = await findAssignmentsOfUsers(tx, people.map(({ id }) => id), year);
    const assignable = new Set((await findBankOptions(tx, year)).filter(isAssignableBank).map(({ id }) => id));
    const allowedBankIds = bankIds.filter((id) => assignable.has(id));

    const rows: TeamRow[] = people.flatMap(({ id, isActive }) => {
      const person = { isActive, assignments: assignments.get(id) ?? [] };
      return planTeamJoin(person, allowedBankIds).added.map((added) => ({ ...added, userId: id, year }));
    });
    await insertTeamMembers(tx, rows, actorId);
    await auditTeamRows(tx, ACCESS_AUDIT_TYPE.BANK_TEAM_ADDED, actorId, rows);
    return { added: rows.length, skipped: userIds.length * bankIds.length - rows.length };
  });
}

/** Osobe odmah gube prava uloge u tim bankama za tu godinu; sve ostalo što imaju ostaje. */
export async function removePeopleFromBanks(actorId: number, input: BulkTeamChange): Promise<BulkTeamRemoveResult> {
  for (const userId of input.userIds) assertNotOwnAccess(actorId, userId);
  return db.transaction(async (tx) => {
    // Zaključane osobe drže isti redoslijed kao grupna dodjela.
    await lockPeople(tx, input.userIds);
    const rows = await deleteTeamMembers(tx, input);
    await auditTeamRows(tx, ACCESS_AUDIT_TYPE.BANK_TEAM_REMOVED, actorId, rows);
    return { removed: rows.length };
  });
}

type TeamAuditType = typeof ACCESS_AUDIT_TYPE.BANK_TEAM_ADDED | typeof ACCESS_AUDIT_TYPE.BANK_TEAM_REMOVED;

function auditTeamRows(tx: Transaction, type: TeamAuditType, actorId: number, rows: readonly TeamRow[]) {
  return insertAccessAudits(
    tx,
    rows.map(({ userId, ...details }) => ({ type, actorId, userId, details })),
  );
}
