import { IP_AUTO_BLOCK, IP_BLOCK_SOURCE, type FailedAttemptType } from "@shared/constants/ipAccess.const";
import { SECURITY_EVENT_TYPE, type SecurityEventMetadata } from "@shared/constants/securityEvent.const";
import { isInternalIp, parseIpRange } from "@shared/security/ipRange";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db } from "../../db/client";
import { runInBackground } from "../../lib/background";
import type { RequestContext } from "../../lib/requestContext";
import { isExceptedAddress, refreshAccessRules } from "./accessRules.service";
import { countRecentFailedAttempts, insertAutoBlock, retireExpiredBlock } from "./ipBlocks.repository";

/** Na pragu blokira adresu na određeno vrijeme; IPv6 se broji i blokira kao cijeli /64. */
async function blockAfterTooManyAttempts(context: RequestContext): Promise<void> {
  const { ip } = context;
  if (ip === null || isInternalIp(ip) || (await isExceptedAddress(ip))) return;
  const range = parseIpRange(ip)?.cidr;
  if (range === undefined) return;

  const isBlocked = await db.transaction(async (tx) => {
    const attempts = await countRecentFailedAttempts(tx, range, IP_AUTO_BLOCK.WINDOW_MINUTES);
    if (attempts < IP_AUTO_BLOCK.THRESHOLD) return false;
    await retireExpiredBlock(tx, range);
    const isInserted = await insertAutoBlock(tx, { range, source: IP_BLOCK_SOURCE.AUTO }, IP_AUTO_BLOCK.DURATION_HOURS);
    // Istovremeni pokušaj je već postavio blokadu.
    if (!isInserted) return false;
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.ADDRESS_AUTO_BLOCKED, metadata: { range, attempts }, context });
    return true;
  });
  if (isBlocked) refreshAccessRules();
}

/** Upisuje neuspjelu prijavu ili registraciju; provjera praga ne usporava odgovor. */
export async function recordFailedAttempt(entry: {
  type: FailedAttemptType;
  userId?: number;
  metadata: SecurityEventMetadata;
  context: RequestContext;
}): Promise<void> {
  await insertSecurityEvent(db, entry);
  runInBackground("automatic IP block", () => blockAfterTooManyAttempts(entry.context));
}
