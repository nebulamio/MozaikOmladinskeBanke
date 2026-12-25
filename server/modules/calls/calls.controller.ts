import type { Request, Response } from "express";
import type {
  CallBankOption,
  CallDetails,
  CallListItem,
  CallPageDraft,
  CreatedCall,
  PublicCall,
  PublicCallDetails,
  PublicCallStats,
} from "@shared/api/callContract";
import type { ListResponse } from "@shared/api/listContract";
import { callSchema, callUpdateSchema } from "@shared/validation/call.schema";
import { callBankOptionsQuerySchema, callListQuerySchema, publicCallListQuerySchema } from "@shared/validation/callQuery.schema";
import { callPageUpdateSchema } from "@shared/validation/callPage.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { slugParamsSchema } from "@shared/validation/slug.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getCallPageDraft, saveCallPage } from "./callPage.service";
import { callNotFound } from "./callsErrors";
import { createCall, deleteCall, getCall, listCallBankOptions, listCallYears, listCalls, updateCall } from "./calls.service";
import { getPublicCall, getPublicCallStats, listPublicCalls } from "./publicCalls.service";

const callId = (req: Request) => parseInput(idParamsSchema, req.params).id;

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<CallListItem> = await listCalls(parseInput(callListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: CallDetails = await getCall(callId(req));
  res.json(body);
}

export async function handleCreate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedCall = await createCall(user.id, parseInput(callSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await updateCall(user.id, callId(req), parseInput(callUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDelete(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await deleteCall(user.id, callId(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleYears(_req: Request, res: Response): Promise<void> {
  const body: number[] = await listCallYears();
  res.json(body);
}

export async function handleBankOptions(req: Request, res: Response): Promise<void> {
  const body: CallBankOption[] = await listCallBankOptions(parseInput(callBankOptionsQuerySchema, req.query));
  res.json(body);
}

export async function handlePageDraft(req: Request, res: Response): Promise<void> {
  const body: CallPageDraft = await getCallPageDraft(callId(req));
  res.json(body);
}

export async function handlePageSave(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await saveCallPage(user.id, callId(req), parseInput(callPageUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handlePublicList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<PublicCall> = await listPublicCalls(parseInput(publicCallListQuerySchema, req.query));
  res.json(body);
}

export async function handlePublicStats(_req: Request, res: Response): Promise<void> {
  const body: PublicCallStats = await getPublicCallStats();
  res.json(body);
}

/** Adresa neispravnog oblika nije ničiji poziv, pa posjetilac vidi „Stranica ne postoji“. */
function readCallSlug(req: Request): string {
  const params = slugParamsSchema.safeParse(req.params);
  if (!params.success) throw callNotFound();
  return params.data.slug;
}

export async function handlePublicDetails(req: Request, res: Response): Promise<void> {
  const body: PublicCallDetails = await getPublicCall(readCallSlug(req));
  res.json(body);
}
