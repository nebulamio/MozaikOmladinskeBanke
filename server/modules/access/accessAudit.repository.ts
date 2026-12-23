import type { AccessAuditType } from "@shared/constants/accessAudit.const";
import { accessAudit } from "@shared/schema/index";
import { inChunks } from "../../db/chunks";
import type { Transaction } from "../../db/client";

interface AccessAuditEntry {
  type: AccessAuditType;
  /** `null` = seed. */
  actorId: number | null;
  userId?: number;
  packageId?: number;
  details: Record<string, unknown>;
}

/** Upisuje se u istoj transakciji kao i izmjena; `details` nosi stanje prije i poslije. */
export async function insertAccessAudit(tx: Transaction, entry: AccessAuditEntry): Promise<void> {
  await tx.insert(accessAudit).values(entry);
}

/** Za grupne izmjene: jedan zapis po dodjeli. */
export async function insertAccessAudits(tx: Transaction, entries: readonly AccessAuditEntry[]): Promise<void> {
  for (const rows of inChunks(entries)) await tx.insert(accessAudit).values(rows);
}
