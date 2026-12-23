import type { CurrentUser } from "@shared/api/authContract";
import type { ListResponse } from "@shared/api/listContract";
import type { UserBanks } from "@shared/api/userBanksContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import type { UserBanksInput, UserBanksListQuery } from "@shared/validation/userBanks.schema";
import { db } from "../../db/client";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { assertNotOwnAccess } from "../access/accessRules.service";
import { difference } from "../access/difference";
import { findPerson } from "../access/people.repository";
import { lockAccount } from "../auth/user.repository";
import { bankYearNotFound } from "../banks/banksErrors";
import { findBankOptions } from "../banks/team/bankPeople.repository";
import { findAssignmentsOfUsers } from "../banks/team/bankTeam.repository";
import { userNotFound } from "../users/usersErrors";
import { addUserBanks, findBanksOfUsers, findPeoplePage, removeUserBanks } from "./userBanks.repository";

export async function listUserBanks(query: UserBanksListQuery): Promise<ListResponse<UserBanks>> {
  const { people, total } = await findPeoplePage(db, query);
  return { items: await withBanks(people, query.year), total, page: query.page, pageSize: query.pageSize };
}

export async function getUserBanks(userId: number, year: number): Promise<UserBanks> {
  const person = await findPerson(db, userId);
  const [found] = person ? await withBanks([person], year) : [];
  if (!found) throw userNotFound();
  return found;
}

async function withBanks(people: readonly CurrentUser[], year: number): Promise<UserBanks[]> {
  const userIds = people.map(({ id }) => id);
  const [assigned, team] = await Promise.all([
    findBanksOfUsers(db, userIds, year),
    findAssignmentsOfUsers(db, userIds, year),
  ]);
  return people.map((person) => ({
    ...person,
    assigned: assigned.get(person.id) ?? [],
    team: team.get(person.id) ?? [],
  }));
}

/** Upisuje cijelo novo stanje jedne godine kao razliku od trenutnog; banke iz tima se ovdje ne diraju. */
export async function updateUserBanks(actorId: number, userId: number, input: UserBanksInput): Promise<void> {
  const { year, bankIds } = input;
  assertNotOwnAccess(actorId, userId);
  await db.transaction(async (tx) => {
    if (!(await lockAccount(tx, userId)) || !(await findPerson(tx, userId))) throw userNotFound();
    const before = ((await findBanksOfUsers(tx, [userId], year)).get(userId) ?? []).map(({ id }) => id);
    const { added, removed } = difference(before, bankIds);
    if (added.length === 0 && removed.length === 0) return;
    const available = new Set((await findBankOptions(tx, year)).map(({ id }) => id));
    if (!added.every((id) => available.has(id))) throw bankYearNotFound();

    await removeUserBanks(tx, { userId, year }, removed);
    await addUserBanks(tx, { userId, year }, added, actorId);
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.USER_BANKS_CHANGED,
      actorId,
      userId,
      details: { year, before, after: bankIds },
    });
  });
}
