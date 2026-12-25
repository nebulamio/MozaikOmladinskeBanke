import type { BankYear, SavedBankYear } from "@shared/api/bankContract";
import { BANK_YEARS_AHEAD } from "@shared/constants/bank.const";
import { LOGO_FIELDS } from "@shared/constants/bankYearFields.const";
import type { BankYearBudgetUpdate, BankYearCreate, BankYearDetails, BankYearDetailsUpdate } from "@shared/validation/bankYear.schema";
import { db, type Transaction } from "../../db/client";
import { requireUploadedImage } from "../images/images.service";
import { saveLogos } from "./bankLogos.repository";
import { bankNotFound, bankVersionConflict, bankYearNotFound, bankYearNotNext, bankYearTooFar } from "./banksErrors";
import {
  bankYearExists,
  findBankYear,
  findYearRange,
  insertBankYear,
  lockBank,
  saveBudget,
  saveGrants,
  updateYearRow,
  type BankYearKey,
} from "./bankYears.repository";

export async function getBankYear(key: BankYearKey): Promise<BankYear> {
  const bankYear = await findBankYear(db, key);
  if (!bankYear) throw bankYearNotFound();
  return bankYear;
}

/**
 * Godina se dodaje samo redom: najnovija + 1, a banka bez godina dobija tekuću.
 * Podatke je osoba pregledala na formi; plan budžeta se prepisuje iz najnovije godine.
 */
export async function addBankYear(actorId: number, bankId: number, { year, ...details }: BankYearCreate): Promise<void> {
  await requireUploadedLogos(details);
  await db.transaction(async (tx) => {
    if (!(await lockBank(tx, bankId))) throw bankNotFound();
    const { newest, current } = await findYearRange(tx, bankId);
    if (year !== (newest === null ? current : newest + 1)) throw bankYearNotNext();
    if (year > current + BANK_YEARS_AHEAD) throw bankYearTooFar();

    await insertBankYear(tx, { bankId, year }, details, actorId);
    const previous = newest === null ? undefined : await findBankYear(tx, { bankId, year: newest });
    if (previous) await saveBudget(tx, { bankId, year }, previous.budget, actorId);
  });
}

export async function updateBankYearDetails(
  actorId: number,
  key: BankYearKey,
  { version, ...details }: BankYearDetailsUpdate,
): Promise<SavedBankYear> {
  await requireUploadedLogos(details);
  return db.transaction(async (tx) => {
    const saved = await updateYearRow(tx, key, version, actorId, details);
    if (saved === undefined) throw await yearNotUpdated(tx, key);
    await saveGrants(tx, key, details, actorId);
    await saveLogos(tx, key, details, actorId);
    return { version: saved };
  });
}

export function updateBankYearBudget(
  actorId: number,
  key: BankYearKey,
  { version, ...budget }: BankYearBudgetUpdate,
): Promise<SavedBankYear> {
  return db.transaction(async (tx) => {
    const saved = await updateYearRow(tx, key, version, actorId);
    if (saved === undefined) throw await yearNotUpdated(tx, key);
    await saveBudget(tx, key, budget, actorId);
    return { version: saved };
  });
}

async function requireUploadedLogos(details: BankYearDetails): Promise<void> {
  for (const field of Object.values(LOGO_FIELDS)) {
    const logo = details[field];
    if (logo) await requireUploadedImage(logo.id);
  }
}

async function yearNotUpdated(tx: Transaction, key: BankYearKey) {
  return (await bankYearExists(tx, key)) ? bankVersionConflict() : bankYearNotFound();
}
