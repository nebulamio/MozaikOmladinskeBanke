import type { CallPageDraft } from "@shared/api/callContract";
import { UNSAVED_PAGE_VERSION } from "@shared/constants/publicPage.const";
import { callPageSchema, collectCallPageImageIds, type CallPageContent, type CallPageUpdate } from "@shared/validation/callPage.schema";
import { db } from "../../db/client";
import { requireImages } from "../images/images.service";
import { findCallPage, insertCallPage, updateCallPage } from "./callPage.repository";
import { callNotFound, callPageUnreadable, callPageVersionConflict } from "./callsErrors";
import { findCall } from "./calls.repository";

/** `null` = sadržaj je sačuvan prije izmjene sheme i više joj ne odgovara. */
export function readCallPage(callId: number, saved: unknown): CallPageContent | null {
  const parsed = callPageSchema.safeParse(saved);
  if (parsed.success) return parsed.data;
  const places = parsed.error.issues.map(({ path }) => path.join(".")).join(", ");
  console.error(`Saved page of call ${callId} does not match its schema: ${places}`);
  return null;
}

export async function getCallPageDraft(callId: number): Promise<CallPageDraft> {
  const [call, saved] = await Promise.all([findCall(db, callId), findCallPage(db, callId)]);
  if (!call) throw callNotFound();
  if (!saved) return { content: null, version: UNSAVED_PAGE_VERSION };
  const content = readCallPage(callId, saved.content);
  // Od prazne stranice se ne kreće, jer bi čuvanje prepisalo ono što već postoji.
  if (!content) throw callPageUnreadable();
  return { content, version: saved.version };
}

export async function saveCallPage(actorId: number, callId: number, { content, version }: CallPageUpdate): Promise<void> {
  if (!(await findCall(db, callId))) throw callNotFound();
  await requireImages(collectCallPageImageIds(content));
  const isSaved =
    version === UNSAVED_PAGE_VERSION
      ? await insertCallPage(db, callId, content, actorId)
      : await updateCallPage(db, callId, content, version, actorId);
  if (!isSaved) throw callPageVersionConflict();
}
