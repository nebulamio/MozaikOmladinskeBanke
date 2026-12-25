import type { PublicCall, PublicCallDetails, PublicCallStats } from "@shared/api/callContract";
import type { ListResponse } from "@shared/api/listContract";
import type { PublicCallListQuery } from "@shared/validation/callQuery.schema";
import { withoutHiddenBlocks } from "@shared/validation/pageBlock.schema";
import { db } from "../../db/client";
import { findCallPage } from "./callPage.repository";
import { readCallPage } from "./callPage.service";
import { callNotFound } from "./callsErrors";
import { countPublicCalls, findPublicCall, findPublicCallBanks, findPublicCalls } from "./publicCalls.repository";

export async function listPublicCalls(query: PublicCallListQuery): Promise<ListResponse<PublicCall>> {
  const { items, total } = await findPublicCalls(db, query);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export const getPublicCallStats = (): Promise<PublicCallStats> => countPublicCalls(db);

/** Javno: bez sakrivenih blokova. Nečitljiv sadržaj ne ruši stranicu, nego se prikazuju samo podaci poziva. */
export async function getPublicCall(slug: string): Promise<PublicCallDetails> {
  const call = await findPublicCall(db, slug);
  if (!call) throw callNotFound();
  const [banks, saved] = await Promise.all([findPublicCallBanks(db, call.id), findCallPage(db, call.id)]);
  return { ...call, banks, page: saved ? withoutHiddenBlocks(readCallPage(call.id, saved.content)) : null };
}
