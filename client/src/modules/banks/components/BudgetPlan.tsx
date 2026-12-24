import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { BudgetCategory, BudgetSource } from "@shared/constants/bank.const";
import type { BankYearBudget } from "@shared/validation/bankYear.schema";
import { formatAmount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BUDGET_CATEGORIES, BUDGET_SOURCES, budgetTotals } from "../budgetTotals";
import { PanelSection } from "../../../components/ui/PanelSection";

const ROW_STYLE = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

function Total({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="min-w-0 rounded-field border border-divider bg-row px-3.5 py-2.5">
      <p className="mb-0.5 text-hint text-muted">{label}</p>
      <p className="font-bold wrap-anywhere tabular-nums">{formatAmount(amount)}</p>
    </div>
  );
}

interface BudgetPlanProps {
  /** Unesene vrijednosti, za zbirove. */
  values: Partial<Record<keyof BankYearBudget, unknown>>;
  /** Polje ili sam iznos za jedan izvor i namjenu. */
  renderAmount: (source: BudgetSource, category: BudgetCategory) => ReactNode;
}

/** Plan budžeta po izvoru i namjeni, sa zbirovima. */
export function BudgetPlan({ values, renderAmount }: BudgetPlanProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const totals = budgetTotals(values);
  return (
    <div className="grid gap-6">
      {BUDGET_SOURCES.map((source) => (
        <PanelSection key={source} title={t(`budget.source.${source}`)}>
          <div className={ROW_STYLE}>
            {BUDGET_CATEGORIES.map((category) => (
              <div key={category} className="min-w-0">
                {renderAmount(source, category)}
              </div>
            ))}
            <Total label={t("budget.total")} amount={totals.ofSource(source)} />
          </div>
        </PanelSection>
      ))}
      <PanelSection title={t("budget.total")}>
        <div className={ROW_STYLE}>
          {BUDGET_CATEGORIES.map((category) => (
            <Total key={category} label={t(`budget.category.${category}`)} amount={totals.ofCategory(category)} />
          ))}
          <Total label={t("budget.total")} amount={totals.all} />
        </div>
      </PanelSection>
    </div>
  );
}
