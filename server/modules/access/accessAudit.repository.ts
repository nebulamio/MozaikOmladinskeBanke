import type { AccessAuditType } from "@shared/constants/accessAudit.const";
import { accessAudit } from "@shared/schema/index";
import type { Transaction } from "../../db/client";

/** Upisuje se u istoj transakciji kao i izmjena; `details` nosi stanje prije i poslije. */
export async function insertAccessAudit(
  tx: Transaction,
  entry: {
    type: AccessAuditType;
    /** `null` = seed. */
    actorId: number | null;
    userId?: number;
    packageId?: number;
    details: Record<string, unknown>;
  },
): Promise<void> {
  await tx.insert(accessAudit).values(entry);
}
