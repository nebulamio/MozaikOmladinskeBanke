import { and, eq, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { GRANT_BUDGET_CATEGORY, GRANT_TYPE, type BudgetCategory } from "@shared/constants/bank.const";
import { CALL_STATUS, type CallStatus } from "@shared/constants/call.const";
import { bankYearBudgets, calls } from "@shared/schema/index";
import { isNotDeleted } from "@shared/schema/audit";
import { textLiteral } from "@shared/schema/sqlConstraint";
import type { PageImage } from "@shared/validation/pageBlock.schema";

const { SCHEDULED, OPEN, CLOSED } = CALL_STATUS;

/**
 * Status koji poziv ima sada; jedino mjesto s tim pravilom, isto kao u starom sistemu:
 * kad je automatski status uključen i oba datuma prijava postoje, važe datumi, inače ručni izbor.
 */
export const callStatusSql = sql<CallStatus>`CASE
  WHEN ${calls.isStatusAutomatic} AND ${calls.applicationStartAt} IS NOT NULL AND ${calls.applicationEndAt} IS NOT NULL THEN
    CASE
      WHEN now() < ${calls.applicationStartAt} THEN ${textLiteral(SCHEDULED)}
      WHEN now() <= ${calls.applicationEndAt} THEN ${textLiteral(OPEN)}
      ELSE ${textLiteral(CLOSED)}
    END
  ELSE ${calls.status}
END`;

/** Prijave su moguće: poziv je otvoren, a sada je unutar upisanih datuma (važno kad je status ručni). */
export const isAcceptingApplicationsSql = sql<boolean>`(${callStatusSql} = ${textLiteral(OPEN)}
  AND coalesce(now() >= ${calls.applicationStartAt}, true)
  AND coalesce(now() <= ${calls.applicationEndAt}, true))`;

/** Namjena budžeta banke iz koje se finansira vrsta granta. */
export function budgetCategorySql(grantType: AnyPgColumn | SQL): SQL<BudgetCategory> {
  const cases = Object.values(GRANT_TYPE).map(
    (type) => sql`WHEN ${textLiteral(type)} THEN ${textLiteral(GRANT_BUDGET_CATEGORY[type])}`,
  );
  return sql<BudgetCategory>`CASE ${grantType} ${sql.join(cases, sql` `)} END`;
}

/** Plan budžeta banke za godinu i namjenu, svi izvori; jedino mjesto koje kaže iz čega se finansira vrsta granta. */
export const isBudgetOf = (bankId: AnyPgColumn, year: AnyPgColumn | number, category: SQL<BudgetCategory> | BudgetCategory) =>
  and(eq(bankYearBudgets.bankId, bankId), eq(bankYearBudgets.year, year), eq(bankYearBudgets.category, category));

/** Isto, za godinu i vrstu granta poziva. */
export const isCallBudgetOf = (bankId: AnyPgColumn) => isBudgetOf(bankId, calls.year, budgetCategorySql(calls.grantType));

export const sumAmountSql = sql<number>`coalesce(sum(${bankYearBudgets.amount}), 0)`.mapWith(Number);

export const isActiveCall = isNotDeleted(calls.deletedAt);

export const imageColumns = { imageId: calls.imageId, imageWidth: calls.imageWidth, imageHeight: calls.imageHeight };

/** Baza garantuje da slika ima ili sve tri vrijednosti ili nijednu (`calls_image_check`). */
export function toPageImage(row: { imageId: string | null; imageWidth: number | null; imageHeight: number | null }): PageImage | null {
  const { imageId, imageWidth, imageHeight } = row;
  return imageId === null || imageWidth === null || imageHeight === null
    ? null
    : { id: imageId, width: imageWidth, height: imageHeight };
}
