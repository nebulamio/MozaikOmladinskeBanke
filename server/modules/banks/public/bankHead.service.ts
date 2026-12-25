import { BANK_NAME_PREFIX, BANKS_PATH, bankPath } from "@shared/constants/bank.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { BANK_LIST_TEXTS } from "@shared/i18n/bankListTexts";
import { normalizePath } from "@shared/pages/normalizePath";
import { db } from "../../../db/client";
import { getRecordHead, renderListHead, type RecordHeadData } from "../../public-pages/head/recordHead";
import { findPublicLogos } from "../bankLogos.repository";
import { findPublicBank, findPublicDescription } from "./publicBanks.repository";

const TEXTS = BANK_LIST_TEXTS[DEFAULT_LOCALE];
const LIST_TEXTS = { title: TEXTS.title, description: TEXTS.lead };

/** Oznake u `<head>` za listu banaka i stranicu jedne banke; `null` = adresa nije nijedna od njih. */
export async function getBanksHead(requestPath: string): Promise<string | null> {
  if (normalizePath(requestPath) === BANKS_PATH) return renderListHead(BANKS_PATH, LIST_TEXTS);
  return getRecordHead(requestPath, { pathOf: bankPath, recordName: "bank", fallback: LIST_TEXTS, find: findBank });
}

/** Naziv banke, opis najnovije javne godine i logo. */
async function findBank(slug: string): Promise<RecordHeadData | null> {
  const bank = await findPublicBank(db, slug);
  if (!bank) return null;
  const [logos, description] = await Promise.all([findPublicLogos(db, [bank.id]), findPublicDescription(db, bank.id)]);
  const title = `${BANK_NAME_PREFIX} ${bank.place}`;
  return { title, description: description || `${title} — ${TEXTS.bankOnPlatform}`, image: logos.get(bank.id) ?? null, seo: null };
}
