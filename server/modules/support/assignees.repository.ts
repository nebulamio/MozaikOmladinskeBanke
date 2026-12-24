import { and, eq } from "drizzle-orm";
import { SCREEN, screenActions } from "@shared/access/catalog";
import { users } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";
import { holdsAnyAction } from "../access/access.repository";
import { canHaveAccess, isActiveAccount } from "../access/people.repository";

/** Na poruci može raditi osoba koja vidi ekran Podrška i može se prijaviti. */
function canWorkOnTickets(executor: DbExecutor) {
  return and(canHaveAccess, isActiveAccount, holdsAnyAction(executor, screenActions(SCREEN.SUPPORT)));
}

export async function findAssignees(executor: DbExecutor) {
  return executor
    .select({ id: users.id, firstName: users.firstName, lastName: users.lastName })
    .from(users)
    .where(canWorkOnTickets(executor))
    .orderBy(users.firstName, users.lastName, users.id);
}

export async function canBeAssigned(executor: DbExecutor, userId: number): Promise<boolean> {
  const [row] = await executor
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.id, userId), canWorkOnTickets(executor)));
  return row !== undefined;
}
