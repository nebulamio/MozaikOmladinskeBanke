import { and, desc, eq, lte } from "drizzle-orm";
import type { PublicBankDetails, PublicBankListItem } from "@shared/api/bankContract";
import { bankYears, banks } from "@shared/schema/index";
import type { PublicBankListQuery } from "@shared/validation/bank.schema";
import type { DbExecutor } from "../../../db/client";
import { containsFoldedText } from "../../../db/search";
import { bankNameSql, currentYearSql } from "../banks.repository";

type WithBankId<T> = Omit<T, "logo"> & { id: number };

/** Banke jednog statusa po abecedi; ID služi samo za logotipe i ne ide u odgovor. */
export async function findPublicBanks(
  executor: DbExecutor,
  { page, pageSize, q, status }: PublicBankListQuery,
): Promise<{ items: WithBankId<PublicBankListItem>[]; total: number }> {
  const where = and(eq(banks.status, status), q === undefined ? undefined : containsFoldedText(bankNameSql, q));
  const [items, total] = await Promise.all([
    executor
      .select({ id: banks.id, slug: banks.slug, place: banks.place })
      .from(banks)
      .where(where)
      .orderBy(banks.place, banks.id)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(banks, where),
  ]);
  return { items, total };
}

/** Kao u starom sistemu, stranica postoji za banku bilo kojeg statusa. */
export async function findPublicBank(
  executor: DbExecutor,
  slug: string,
): Promise<WithBankId<Omit<PublicBankDetails, "years">> | undefined> {
  const [bank] = await executor
    .select({
      id: banks.id,
      slug: banks.slug,
      place: banks.place,
      municipalityType: banks.municipalityType,
      address: banks.address,
    })
    .from(banks)
    .where(eq(banks.slug, slug));
  return bank;
}

/** Javne su godine do tekuće; plan budućih vidi samo osoba s pravom na ekranu Banke. */
const isPublicYear = lte(bankYears.year, currentYearSql);

/** Javne godine banke, od najnovije. */
export async function findPublicYears(executor: DbExecutor, bankId: number): Promise<number[]> {
  const rows = await executor
    .select({ year: bankYears.year })
    .from(bankYears)
    .where(and(eq(bankYears.bankId, bankId), isPublicYear))
    .orderBy(desc(bankYears.year));
  return rows.map(({ year }) => year);
}

/** Opis iz najnovije javne godine. */
export async function findPublicDescription(executor: DbExecutor, bankId: number): Promise<string | null> {
  const [newest] = await executor
    .select({ description: bankYears.description })
    .from(bankYears)
    .where(and(eq(bankYears.bankId, bankId), isPublicYear))
    .orderBy(desc(bankYears.year))
    .limit(1);
  return newest?.description ?? null;
}

/** Podaci javne godine; telefon i email načelnika ili načelnice se i ne čitaju. */
export async function findPublicYear(executor: DbExecutor, slug: string, year: number) {
  const [found] = await executor
    .select({
      key: { bankId: bankYears.bankId, year: bankYears.year },
      details: {
        mayorName: bankYears.mayorName,
        representativeName: bankYears.representativeName,
        description: bankYears.description,
      },
    })
    .from(bankYears)
    .innerJoin(banks, eq(banks.id, bankYears.bankId))
    .where(and(eq(banks.slug, slug), eq(bankYears.year, year), isPublicYear));
  return found;
}
