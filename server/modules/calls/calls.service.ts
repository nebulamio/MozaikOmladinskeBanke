import type { CallBankOption, CallDetails, CallListItem, CreatedCall } from "@shared/api/callContract";
import type { ListResponse } from "@shared/api/listContract";
import { CALLS_SLUG_UNIQUE } from "@shared/schema/calls.table";
import { fromAppTime, toAppTime } from "@shared/time/appTime";
import type { CallInput, CallUpdate } from "@shared/validation/call.schema";
import type { CallBankOptionsQuery, CallListQuery } from "@shared/validation/callQuery.schema";
import { db, type DbExecutor } from "../../db/client";
import { findBankYearList } from "../banks/bankYears.repository";
import { transactUnique } from "../../db/transactUnique";
import { requireUploadedImage } from "../images/images.service";
import { toPageImage } from "../images/pageImage";
import { callBankNotEligible, callNotFound, callSlugTaken, callVersionConflict } from "./callsErrors";
import {
  findCall,
  findCallBankIds,
  findCallBankOptions,
  findCalls,
  insertCall,
  markCallDeleted,
  replaceCallBanks,
  updateCallRow,
  type CallValues,
} from "./calls.repository";

const UNIQUE_ERRORS = { [CALLS_SLUG_UNIQUE]: callSlugTaken };

export async function listCalls(query: CallListQuery): Promise<ListResponse<CallListItem>> {
  const { items, total } = await findCalls(db, query);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

const toFormTime = (instant: Date | null) => (instant === null ? null : toAppTime(instant));

export async function getCall(callId: number): Promise<CallDetails> {
  const [call, bankIds] = await Promise.all([findCall(db, callId), findCallBankIds(db, callId)]);
  if (!call) throw callNotFound();
  return {
    id: call.id,
    version: call.version,
    title: call.title,
    slug: call.slug,
    description: call.description,
    grantType: call.grantType,
    year: call.year,
    status: call.status,
    isStatusAutomatic: call.isStatusAutomatic,
    image: toPageImage(call),
    applicationStartAt: toFormTime(call.applicationStartAt),
    applicationEndAt: toFormTime(call.applicationEndAt),
    crowdfundingStartAt: toFormTime(call.crowdfundingStartAt),
    crowdfundingEndAt: toFormTime(call.crowdfundingEndAt),
    isBankCrowdfundingAllowed: call.isBankCrowdfundingAllowed,
    activityStartDate: call.activityStartDate,
    activityEndDate: call.activityEndDate,
    reportDeadlineDays: call.reportDeadlineDays,
    minTeamMembers: call.minTeamMembers,
    maxTeamMembers: call.maxTeamMembers,
    minAge: call.minAge,
    maxAge: call.maxAge,
    supportUrl: call.supportUrl,
    bankIds,
  };
}

/** Vrijeme iz forme je u zoni aplikacije; shema je već odbila vrijeme koje ne postoji. */
function toInstant(appTime: string | null): Date | null {
  if (appTime === null) return null;
  const instant = fromAppTime(appTime);
  if (!instant) throw new Error(`Call time "${appTime}" passed validation but is not a valid time`);
  return instant;
}

function toValues(input: CallInput): CallValues {
  const { image, bankIds: _bankIds, applicationStartAt, applicationEndAt, crowdfundingStartAt, crowdfundingEndAt, ...fields } = input;
  return {
    ...fields,
    applicationStartAt: toInstant(applicationStartAt),
    applicationEndAt: toInstant(applicationEndAt),
    crowdfundingStartAt: toInstant(crowdfundingStartAt),
    crowdfundingEndAt: toInstant(crowdfundingEndAt),
    imageId: image?.id ?? null,
    imageWidth: image?.width ?? null,
    imageHeight: image?.height ?? null,
  };
}

/** Svaka izabrana banka mora biti među onima koje forma nudi za tu godinu. */
async function requireEligibleBanks(executor: DbExecutor, input: CallInput, callId?: number): Promise<void> {
  const options = await findCallBankOptions(executor, { year: input.year, grantType: input.grantType, callId });
  const eligible = new Set(options.map(({ id }) => id));
  if (!input.bankIds.every((bankId) => eligible.has(bankId))) throw callBankNotEligible();
}

export async function createCall(actorId: number, input: CallInput): Promise<CreatedCall> {
  if (input.image) await requireUploadedImage(input.image.id);
  return transactUnique(UNIQUE_ERRORS, async (tx) => {
    await requireEligibleBanks(tx, input);
    const id = await insertCall(tx, toValues(input), actorId);
    await replaceCallBanks(tx, id, input.bankIds, actorId);
    return { id };
  });
}

export async function updateCall(actorId: number, callId: number, { version, ...input }: CallUpdate): Promise<void> {
  if (input.image) await requireUploadedImage(input.image.id);
  const isUpdated = await transactUnique(UNIQUE_ERRORS, async (tx) => {
    // Prvo red poziva: njegovo zaključavanje drži drugu izmjenu istog poziva dok ova ne završi.
    if (!(await updateCallRow(tx, callId, toValues(input), version, actorId))) return false;
    await requireEligibleBanks(tx, input, callId);
    await replaceCallBanks(tx, callId, input.bankIds, actorId);
    return true;
  });
  if (isUpdated) return;
  throw (await findCall(db, callId)) ? callVersionConflict() : callNotFound();
}

export async function deleteCall(actorId: number, callId: number): Promise<void> {
  if (!(await markCallDeleted(db, callId, actorId))) throw callNotFound();
}

export const listCallYears = (): Promise<number[]> => findBankYearList(db);

export const listCallBankOptions = (query: CallBankOptionsQuery): Promise<CallBankOption[]> =>
  findCallBankOptions(db, query);
