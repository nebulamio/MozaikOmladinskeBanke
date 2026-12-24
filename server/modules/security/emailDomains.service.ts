import type { ListResponse } from "@shared/api/listContract";
import type { BlockedEmailDomainCreated, BlockedEmailDomainListItem } from "@shared/api/securityContract";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { BLOCKED_EMAIL_DOMAINS_DOMAIN_UNIQUE } from "@shared/schema/blockedEmailDomains.table";
import type { AddedListQuery, BlockedEmailDomainInput } from "@shared/validation/security.schema";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import {
  countUsersOfDomain,
  deleteDomain,
  findBlockedDomain as findActiveBlockedDomain,
  findDomainsPage,
  findRejectedRegistrations,
  insertDomain,
} from "./emailDomains.repository";
import type { SecurityActor } from "./securityActor";
import { domainAlreadyBlocked, domainNotFound } from "./securityErrors";

export async function listBlockedDomains(query: AddedListQuery): Promise<ListResponse<BlockedEmailDomainListItem>> {
  const { rows, total } = await findDomainsPage(db, query);
  const rejected = await findRejectedRegistrations(
    db,
    rows.map(({ domain }) => domain),
  );
  const byDomain = new Map(rejected.map((entry) => [entry.domain, entry]));
  const items = rows.map((row) => {
    const registrations = byDomain.get(row.domain);
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
      rejectedCount: registrations?.total ?? 0,
      lastRejectedAt: registrations?.lastAt.toISOString() ?? null,
    };
  });
  return { items, total, page: query.page, pageSize: query.pageSize };
}

/** Blokiran domen među datim (domen emaila i domeni iznad njega), ako postoji. */
export const findBlockedDomain = (candidates: readonly string[]): Promise<string | undefined> =>
  findActiveBlockedDomain(db, candidates);

export async function blockDomain(
  { userId, context }: SecurityActor,
  input: BlockedEmailDomainInput,
): Promise<BlockedEmailDomainCreated> {
  const { domain } = input;
  await transactUnique({ [BLOCKED_EMAIL_DOMAINS_DOMAIN_UNIQUE]: domainAlreadyBlocked }, async (tx) => {
    await insertDomain(tx, input, userId);
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.DOMAIN_BLOCKED, userId, metadata: { domain }, context });
  });
  return { domain, existingUsers: await countUsersOfDomain(db, domain) };
}

export async function unblockDomain({ userId, context }: SecurityActor, id: number): Promise<void> {
  await db.transaction(async (tx) => {
    const deleted = await deleteDomain(tx, id, userId);
    if (!deleted) throw domainNotFound();
    const metadata = { domain: deleted.domain };
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.DOMAIN_UNBLOCKED, userId, metadata, context });
  });
}
