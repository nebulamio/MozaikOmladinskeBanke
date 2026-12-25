import type { PublicBankDetails, PublicBankListItem, PublicBankYear } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import type { PublicBankListQuery } from "@shared/validation/bank.schema";
import { db } from "../../../db/client";
import { findPublicLogos } from "../bankLogos.repository";
import { findBudget, findGrants } from "../bankYears.repository";
import { bankNotFound, bankYearNotFound } from "../banksErrors";
import { findTeam } from "../team/bankTeam.repository";
import { findPublicBank, findPublicBanks, findPublicYear, findPublicYears } from "./publicBanks.repository";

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
  return { ...bank, logo: logos.get(id) ?? null, years };
}

/** Polja tima se navode jedno po jedno, da email ne dođe u javni odgovor. */
export async function getPublicBankYear(slug: string, year: number): Promise<PublicBankYear> {
  const found = await findPublicYear(db, slug, year);
  if (!found) throw bankYearNotFound();
  const { key, details } = found;
  const [grants, budget, team] = await Promise.all([findGrants(db, key), findBudget(db, key), findTeam(db, key)]);
  return {
    ...details,
    plannedGrants: {
      [GRANT_TYPE.ORANGE]: grants.orangePlannedCount,
      [GRANT_TYPE.BLUE]: grants.bluePlannedCount,
    },
    budget,
    team: team.map(({ firstName, lastName, teamRole }) => ({ firstName, lastName, teamRole })),
  };
}
