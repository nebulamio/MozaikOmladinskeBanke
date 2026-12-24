import { and, eq } from "drizzle-orm";
import type { OwnProfile } from "@shared/api/accountContract";
import { isNotDeleted } from "@shared/schema/audit";
import { userProfiles, users } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";
import { personalDataColumns } from "../auth/user.repository";

export async function findOwnProfile(executor: DbExecutor, userId: number): Promise<OwnProfile | undefined> {
  const [row] = await executor
    .select({
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      personal: personalDataColumns,
    })
    .from(users)
    .leftJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(and(eq(users.id, userId), isNotDeleted(users.deletedAt)));
  return row;
}
