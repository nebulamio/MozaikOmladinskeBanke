import { CALLS_PATH, callPath } from "@shared/constants/call.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { CALL_LIST_TEXTS } from "@shared/i18n/callListTexts";
import { normalizePath } from "@shared/pages/normalizePath";
import { db } from "../../db/client";
import { getRecordHead, renderListHead, type RecordHeadData } from "../public-pages/head/recordHead";
import { findCallPage } from "./callPage.repository";
import { readCallPage } from "./callPage.service";
import { findCallHeadData } from "./publicCalls.repository";

const { title, lead } = CALL_LIST_TEXTS[DEFAULT_LOCALE];
const LIST_TEXTS = { title, description: lead };

/** Oznake u `<head>` za listu poziva i stranicu jednog poziva; `null` = adresa nije nijedna od njih. */
export async function getCallsHead(requestPath: string): Promise<string | null> {
  if (normalizePath(requestPath) === CALLS_PATH) return renderListHead(CALLS_PATH, LIST_TEXTS);
  return getRecordHead(requestPath, { pathOf: callPath, recordName: "call", fallback: LIST_TEXTS, find: findCall });
}

async function findCall(slug: string): Promise<RecordHeadData | null> {
  const call = await findCallHeadData(db, slug);
  if (!call) return null;
  const saved = await findCallPage(db, call.id);
  const seo = saved ? readCallPage(call.id, saved.content)?.seo : undefined;
  return { title: call.title, description: call.description, image: call.image, seo: seo ?? null };
}
