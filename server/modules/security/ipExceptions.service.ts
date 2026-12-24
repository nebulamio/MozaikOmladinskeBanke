import type { ListResponse } from "@shared/api/listContract";
import type { IpExceptionListItem } from "@shared/api/securityContract";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { IP_EXCEPTIONS_RANGE_UNIQUE } from "@shared/schema/ipAccess.table";
import type { AddedListQuery, IpExceptionInput } from "@shared/validation/security.schema";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db, type Transaction } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import { refreshAccessRules, wouldBeRejected } from "./accessRules.service";
import {
  deleteException,
  findExceptionsPage,
  insertException,
  lockException,
  updateException,
} from "./ipExceptions.repository";
import type { SecurityActor } from "./securityActor";
import { exceptionAlreadyExists, exceptionNotFound, exceptionOwnAccess } from "./securityErrors";

export async function listExceptions(query: AddedListQuery): Promise<ListResponse<IpExceptionListItem>> {
  const { rows, total } = await findExceptionsPage(db, query);
  const items = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

/** Upis i njegov trag idu zajedno, a nova pravila važe odmah poslije njih. */
async function saveException(change: (tx: Transaction) => Promise<void>): Promise<void> {
  await transactUnique({ [IP_EXCEPTIONS_RANGE_UNIQUE]: exceptionAlreadyExists }, change);
  refreshAccessRules();
}

/** Izuzetak može biti jedino što osobu pušta u aplikaciju; izmjena kojom bi zaključala sebe se poništava. */
async function assertStillAdmitted(tx: Transaction, ip: string | null): Promise<void> {
  if (await wouldBeRejected(tx, ip)) throw exceptionOwnAccess();
}

export async function createException({ userId, context }: SecurityActor, input: IpExceptionInput): Promise<void> {
  await saveException(async (tx) => {
    await insertException(tx, input, userId);
    const { range } = input;
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.EXCEPTION_CREATED, userId, metadata: { range }, context });
  });
}

export async function changeException({ userId, context }: SecurityActor, id: number, input: IpExceptionInput): Promise<void> {
  await saveException(async (tx) => {
    const current = await lockException(tx, id);
    if (!current) throw exceptionNotFound();
    await updateException(tx, id, input, userId);
    await assertStillAdmitted(tx, context.ip);
    const metadata = { range: input.range, previousRange: current.range };
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.EXCEPTION_UPDATED, userId, metadata, context });
  });
}

export async function removeException({ userId, context }: SecurityActor, id: number): Promise<void> {
  await saveException(async (tx) => {
    const current = await lockException(tx, id);
    if (!current) throw exceptionNotFound();
    await deleteException(tx, id, userId);
    await assertStillAdmitted(tx, context.ip);
    const { range } = current;
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.EXCEPTION_REMOVED, userId, metadata: { range }, context });
  });
}
