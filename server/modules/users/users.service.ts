import type { UserDetails, UserListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { ACCESS_AUDIT_TYPE, type AccessAuditType } from "@shared/constants/accessAudit.const";
import { USER_STATUS, type UserStatus } from "@shared/constants/user.const";
import type { UserListQuery } from "@shared/validation/user.schema";
import { db, type Transaction } from "../../db/client";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { assertNotOwnAccount } from "../access/accessRules.service";
import { findPackagesOfUsers } from "../access/people.repository";
import { deleteUserAuthCodes } from "../auth/authCode.repository";
import { deleteUserSessions } from "../auth/session.repository";
import { lockAccount, type Account } from "../auth/user.repository";
import { findUserDetails, findUsersPage, updateUserStatus } from "./users.repository";
import { userNotFound } from "./usersErrors";

const AUDIT_TYPE_BY_STATUS = {
  [USER_STATUS.SUSPENDED]: ACCESS_AUDIT_TYPE.USER_SUSPENDED,
  [USER_STATUS.ACTIVE]: ACCESS_AUDIT_TYPE.USER_ACTIVATED,
} as const satisfies Record<UserStatus, AccessAuditType>;

export async function listUsers(query: UserListQuery): Promise<ListResponse<UserListItem>> {
  const { rows, total } = await findUsersPage(db, query);
  const packagesByUser = await findPackagesOfUsers(
    db,
    rows.map(({ id }) => id),
  );
  const items = rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    lastLoginAt: row.lastLoginAt?.toISOString() ?? null,
    packages: packagesByUser.get(row.id) ?? [],
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getUserDetails(userId: number): Promise<UserDetails> {
  const [row, packagesByUser] = await Promise.all([findUserDetails(db, userId), findPackagesOfUsers(db, [userId])]);
  if (!row) throw userNotFound();
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    lastLoginAt: row.lastLoginAt?.toISOString() ?? null,
    packages: packagesByUser.get(userId) ?? [],
  };
}

/** Suspenzija odmah briše sesije i kodove, pa ništa izdato prije nje ne oživi poslije aktivacije. */
export async function setUserStatus(actorId: number, userId: number, status: UserStatus): Promise<void> {
  await db.transaction(async (tx) => {
    const account = await lockAccount(tx, userId);
    if (!account) throw userNotFound();
    assertNotOwnAccount(actorId, userId);
    await applyUserStatus(tx, actorId, account, status);
  });
}

/** Upis stanja za račun koji je pozivalac zaključao; osoba sama smije samo deaktivirati svoj račun (modul `account`). */
export async function applyUserStatus(
  tx: Transaction,
  actorId: number,
  account: Pick<Account, "id" | "status">,
  status: UserStatus,
): Promise<void> {
  if (account.status === status) return;

  await updateUserStatus(tx, account.id, { status, updatedBy: actorId });
  if (status === USER_STATUS.SUSPENDED) {
    await deleteUserSessions(tx, account.id);
    await deleteUserAuthCodes(tx, account.id);
  }
  await insertAccessAudit(tx, {
    type: AUDIT_TYPE_BY_STATUS[status],
    actorId,
    userId: account.id,
    details: { before: { status: account.status }, after: { status } },
  });
}
