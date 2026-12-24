import type { ListResponse } from "@shared/api/listContract";
import type { AllowedCountryListItem, RejectedCountry } from "@shared/api/securityContract";
import { ALWAYS_ALLOWED_COUNTRY, INITIAL_ALLOWED_COUNTRIES } from "@shared/constants/country.const";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { ALLOWED_COUNTRIES_CODE_UNIQUE } from "@shared/schema/allowedCountries.table";
import type { AddedListQuery, AllowedCountryInput, RejectedCountryListQuery } from "@shared/validation/security.schema";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import { findAllowedCountryCodes } from "./accessRules.repository";
import { refreshAccessRules } from "./accessRules.service";
import {
  deleteAllowedCountry,
  findAllowedCountriesPage,
  findRejectedCountriesPage,
  insertAllowedCountry,
  insertInitialCountries,
  lockAllowedCountry,
} from "./countries.repository";
import { countryOfIp } from "./ipCountry";
import type { SecurityActor } from "./securityActor";
import { countryAlreadyAllowed, countryAlwaysAllowed, countryNotFound, countryOwnLocation } from "./securityErrors";

/** Uz migraciju i seed; na bazi koja listu već ima ne radi ništa. */
export function seedAllowedCountries(): Promise<number> {
  return db.transaction((tx) => insertInitialCountries(tx, INITIAL_ALLOWED_COUNTRIES));
}

export async function listAllowedCountries(query: AddedListQuery): Promise<ListResponse<AllowedCountryListItem>> {
  const { rows, total } = await findAllowedCountriesPage(db, query);
  const items = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

/** Svi dozvoljeni kodovi odjednom, da ih izbor zemlje ne nudi ponovo. */
export const listAllowedCountryCodes = (): Promise<string[]> => findAllowedCountryCodes(db);

export async function listRejectedCountries(query: RejectedCountryListQuery): Promise<ListResponse<RejectedCountry>> {
  const { rows, total } = await findRejectedCountriesPage(db, query);
  const items = rows.map((row) => ({ ...row, lastAt: row.lastAt.toISOString() }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function allowCountry({ userId, context }: SecurityActor, { code }: AllowedCountryInput): Promise<void> {
  await transactUnique({ [ALLOWED_COUNTRIES_CODE_UNIQUE]: countryAlreadyAllowed }, async (tx) => {
    await insertAllowedCountry(tx, code, userId);
    const metadata = { countryCode: code };
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.COUNTRY_ALLOWED, userId, metadata, context });
  });
  refreshAccessRules();
}

export async function removeCountry({ userId, context }: SecurityActor, id: number): Promise<void> {
  await db.transaction(async (tx) => {
    const country = await lockAllowedCountry(tx, id);
    if (!country) throw countryNotFound();
    if (country.code === ALWAYS_ALLOWED_COUNTRY) throw countryAlwaysAllowed();
    if (country.code === countryOfIp(context.ip)) throw countryOwnLocation();
    await deleteAllowedCountry(tx, id, userId);
    const metadata = { countryCode: country.code };
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.COUNTRY_REMOVED, userId, metadata, context });
  });
  refreshAccessRules();
}
