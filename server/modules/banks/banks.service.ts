import type { BankDetails, BankListItem, CreatedBank } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { BANKS_CODE_UNIQUE, BANKS_PLACE_UNIQUE } from "@shared/schema/banks.table";
import type { BankInput, BankListQuery, BankUpdate } from "@shared/validation/bank.schema";
import { db } from "../../db/client";
import { isUniqueViolation } from "../../db/dbError";
import { findTeamsOfBanks } from "./team/bankTeam.repository";
import { bankCodeTaken, bankNotFound, bankPlaceTaken, bankVersionConflict } from "./banksErrors";
import {
  currentYearSql,
  findBank,
  findBanks,
  findYearsOfBanks,
  insertBank,
  insertCurrentYear,
  updateBankRow,
} from "./banks.repository";

/** O zauzetom nazivu i OB ID-u odlučuju unique indeksi, pa pravilo važi i za dva istovremena zahtjeva. */
async function withUniqueErrors<T>(change: Promise<T>): Promise<T> {
  try {
    return await change;
  } catch (error) {
    if (isUniqueViolation(error, BANKS_PLACE_UNIQUE)) throw bankPlaceTaken();
    if (isUniqueViolation(error, BANKS_CODE_UNIQUE)) throw bankCodeTaken();
    throw error;
  }
}

export async function listBanks(query: BankListQuery): Promise<ListResponse<BankListItem>> {
  const { items, total } = await findBanks(db, query);
  const bankIds = items.map(({ id }) => id);
  const [yearsByBank, teamByBank] = await Promise.all([
    findYearsOfBanks(db, bankIds),
    findTeamsOfBanks(db, bankIds, query.year ?? currentYearSql),
  ]);
  return {
    items: items.map((bank) => ({ ...bank, years: yearsByBank.get(bank.id) ?? [], team: teamByBank.get(bank.id) ?? [] })),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export async function getBank(bankId: number): Promise<BankDetails> {
  const bank = await findBank(db, bankId);
  if (!bank) throw bankNotFound();
  return bank;
}

/** Banka uvijek ima bar jednu godinu, pa se tekuća pravi zajedno s njom. */
export function createBank(actorId: number, input: BankInput): Promise<CreatedBank> {
  return withUniqueErrors(
    db.transaction(async (tx) => {
      const id = await insertBank(tx, input, actorId);
      await insertCurrentYear(tx, id, actorId);
      return { id };
    }),
  );
}

export async function updateBank(actorId: number, bankId: number, { version, ...input }: BankUpdate): Promise<void> {
  if (await withUniqueErrors(updateBankRow(db, bankId, input, version, actorId))) return;
  throw (await findBank(db, bankId)) ? bankVersionConflict() : bankNotFound();
}
