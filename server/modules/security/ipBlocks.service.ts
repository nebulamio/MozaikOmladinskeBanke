import type { IpBlockListItem } from "@shared/api/securityContract";
import type { ListResponse } from "@shared/api/listContract";
import { IP_BLOCK_DURATION_KEEP, IP_BLOCK_SOURCE } from "@shared/constants/ipAccess.const";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { IP_BLOCKS_RANGE_UNIQUE } from "@shared/schema/ipAccess.table";
import { coversIp } from "@shared/security/ipRange";
import type { CreateIpBlockInput, IpBlockListQuery, UpdateIpBlockInput } from "@shared/validation/security.schema";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db, type Transaction } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import { refreshAccessRules } from "./accessRules.service";
import type { SecurityActor } from "./securityActor";
import {
  deleteBlock,
  expiryOf,
  findBlocksPage,
  insertBlock,
  lockActiveBlock,
  retireExpiredBlock,
  updateBlock,
} from "./ipBlocks.repository";
import { blockAlreadyExists, blockNotFound, blockOwnAddress } from "./securityErrors";

export async function listBlocks(query: IpBlockListQuery): Promise<ListResponse<IpBlockListItem>> {
  const { rows, total } = await findBlocksPage(db, query);
  const items = rows.map((row) => ({
    ...row,
    expiresAt: row.expiresAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

function assertNotOwnAddress(cidr: string, ownIp: string | null): void {
  if (coversIp(cidr, ownIp)) throw blockOwnAddress();
}

/** Upis i njegov trag idu zajedno, a nova pravila važe odmah poslije njih. */
async function saveBlock(change: (tx: Transaction) => Promise<void>): Promise<void> {
  await transactUnique({ [IP_BLOCKS_RANGE_UNIQUE]: blockAlreadyExists }, change);
  refreshAccessRules();
}

export async function createBlock({ userId, context }: SecurityActor, input: CreateIpBlockInput): Promise<void> {
  const { range, reason, duration } = input;
  assertNotOwnAddress(range, context.ip);
  await saveBlock(async (tx) => {
    await retireExpiredBlock(tx, range);
    await insertBlock(tx, { range, reason, source: IP_BLOCK_SOURCE.MANUAL, expiresAt: expiryOf(duration) }, userId);
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.BLOCK_CREATED, userId, metadata: { range, duration }, context });
  });
}

/** Izmijenjena automatska blokada postaje ručna, jer za nju od tada odgovara osoba. */
export async function changeBlock({ userId, context }: SecurityActor, id: number, input: UpdateIpBlockInput): Promise<void> {
  const { range, reason, duration } = input;
  assertNotOwnAddress(range, context.ip);
  await saveBlock(async (tx) => {
    const current = await lockActiveBlock(tx, id);
    if (!current) throw blockNotFound();
    await retireExpiredBlock(tx, range);
    const expiry = duration === IP_BLOCK_DURATION_KEEP ? {} : { expiresAt: expiryOf(duration) };
    await updateBlock(tx, id, { range, reason, source: IP_BLOCK_SOURCE.MANUAL, ...expiry }, userId);
    await insertSecurityEvent(tx, {
      type: SECURITY_EVENT_TYPE.BLOCK_UPDATED,
      userId,
      metadata: { range, previousRange: current.range, duration },
      context,
    });
  });
}

export async function removeBlock({ userId, context }: SecurityActor, id: number): Promise<void> {
  await saveBlock(async (tx) => {
    const current = await lockActiveBlock(tx, id);
    if (!current) throw blockNotFound();
    await deleteBlock(tx, id, userId);
    const { range } = current;
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.BLOCK_REMOVED, userId, metadata: { range }, context });
  });
}
