import type { BankYearBudget, BankYearDetails } from "../validation/bankYear.schema";
import {
  BANK_LOGO_KIND,
  BUDGET_CATEGORY,
  BUDGET_SOURCE,
  GRANT_TYPE,
  type BankLogoKind,
  type BudgetCategory,
  type BudgetSource,
  type GrantType,
} from "./bank.const";

type DetailsField = keyof BankYearDetails;

/** Polja forme za svaku vrstu granta; u bazi je svaka vrsta jedan red. */
export const GRANT_FIELDS = {
  [GRANT_TYPE.ORANGE]: { plannedCount: "orangePlannedCount", minAmount: "orangeMinAmount", maxAmount: "orangeMaxAmount" },
  [GRANT_TYPE.BLUE]: { plannedCount: "bluePlannedCount", minAmount: "blueMinAmount", maxAmount: "blueMaxAmount" },
} as const satisfies Record<GrantType, Record<"plannedCount" | "minAmount" | "maxAmount", DetailsField>>;

/** Polje forme za svaki logo; u bazi je svaki logo jedan red. */
export const LOGO_FIELDS = {
  [BANK_LOGO_KIND.BANK]: "logoBank",
  [BANK_LOGO_KIND.MUNICIPALITY]: "logoMunicipality",
} as const satisfies Record<BankLogoKind, DetailsField>;

/** Polje forme za svaki izvor i namjenu; u bazi je svaki iznos jedan red. */
export const BUDGET_FIELDS = {
  [BUDGET_SOURCE.OOG]: {
    [BUDGET_CATEGORY.PROGRAM]: "programOog",
    [BUDGET_CATEGORY.PROJECTS]: "projectsOog",
    [BUDGET_CATEGORY.BUSINESSES]: "businessesOog",
  },
  [BUDGET_SOURCE.FM]: {
    [BUDGET_CATEGORY.PROGRAM]: "programFm",
    [BUDGET_CATEGORY.PROJECTS]: "projectsFm",
    [BUDGET_CATEGORY.BUSINESSES]: "businessesFm",
  },
} as const satisfies Record<BudgetSource, Record<BudgetCategory, keyof BankYearBudget>>;
