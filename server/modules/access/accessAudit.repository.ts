import { desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { AccessAuditType } from "@shared/constants/accessAudit.const";
import { accessAudit, users } from "@shared/schema/index";
import type { AccessHistoryQuery } from "@shared/validation/user.schema";
import { inChunks } from "../../db/chunks";
import type { DbExecutor, Transaction } from "../../db/client";
import type { AccessAuditDetails } from "./accessAuditDetails";

type AccessAuditEntry = {
  [Type in AccessAuditType]: {
    type: Type;
    /** `null` = seed. */
    actorId: number | null;
    userId?: number;
    packageId?: number;
    details: AccessAuditDetails<Type>;
  };
}[AccessAuditType];

/** Upisuje se u istoj transakciji kao i izmjena; `details` nosi stanje prije i poslije. */
export async function insertAccessAudit(tx: Transaction, entry: AccessAuditEntry): Promise<void> {
  await tx.insert(accessAudit).values(entry);
}

/** Za grupne izmjene: jedan zapis po dodjeli. */
export async function insertAccessAudits(tx: Transaction, entries: readonly AccessAuditEntry[]): Promise<void> {
  for (const rows of inChunks(entries)) await tx.insert(accessAudit).values(rows);
}

const actors = alias(users, "actors");

/** Izmjene nad jednom osobom, najnovije prvo. */
export async function findAccessHistoryPage(executor: DbExecutor, userId: number, { page, pageSize }: AccessHistoryQuery) {
  const ofUser = eq(accessAudit.userId, userId);
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: accessAudit.id,
        type: accessAudit.type,
        createdAt: accessAudit.createdAt,
        details: accessAudit.details,
        actor: { firstName: actors.firstName, lastName: actors.lastName },
      })
      .from(accessAudit)
      .leftJoin(actors, eq(actors.id, accessAudit.actorId))
      .where(ofUser)
      .orderBy(desc(accessAudit.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(accessAudit, ofUser),
  ]);
  return { rows, total };
}
