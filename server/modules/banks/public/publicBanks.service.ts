import type { PublicBankDetails, PublicBankListItem, PublicBankYear } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import type { PublicBankListQuery } from "@shared/validation/bank.schema";
import { db } from "../../../db/client";
import { findPublicLogos } from "../bankLogos.repository";
import { getBankYear } from "../bankYears.service";
import { bankNotFound, bankYearNotFound } from "../banksErrors";
import { findTeam } from "../team/bankTeam.repository";
import { findPublicBank, findPublicBanks, findPublicYearKey, findPublicYears } from "./publicBanks.repository";

export async function listPublicBanks(query: PublicBankListQuery): Promise<ListResponse<PublicBankListItem>> {
  const { items, total } = await findPublicBanks(db, query);
  const logos = await findPublicLogos(db, items.map(({ id }) => id));
  return {
    items: items.map(({ id, ...bank }) => ({ ...bank, logo: logos.get(id) ?? null })),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export async function getPublicBank(slug: string): Promise<PublicBankDetails> {
  const found = await findPublicBank(db, slug);
  if (!found) throw bankNotFound();
  const { id, ...bank } = found;
  const [logos, years] = await Promise.all([findPublicLogos(db, [id]), findPublicYears(db, id)]);
  return { ...bank, logo: logos.get(id) ?? null, years: years.map(({ year }) => year) };
}

/** Polja se navode jedno po jedno, da lični podaci iz godine i tima ne dođu u javni odgovor. */
export async function getPublicBankYear(slug: string, year: number): Promise<PublicBankYear> {
  const key = await findPublicYearKey(db, slug, year);
  if (!key) throw bankYearNotFound();
  const [{ details, budget }, team] = await Promise.all([getBankYear(key), findTeam(db, key)]);
  return {
    mayorName: details.mayorName,
    representativeName: details.representativeName,
    description: details.description,
    plannedGrants: {
      [GRANT_TYPE.ORANGE]: details.orangePlannedCount,
      [GRANT_TYPE.BLUE]: details.bluePlannedCount,
    },
    budget,
    team: team.map(({ firstName, lastName, teamRole }) => ({ firstName, lastName, teamRole })),
  };
}
