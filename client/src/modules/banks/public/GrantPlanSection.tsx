import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { sourcePercents } from "@shared/banks/sourcePercents";
import type { PublicBankYear } from "@shared/api/bankContract";
import {
  BUDGET_CATEGORY,
  BUDGET_SOURCE,
  GRANT_BUDGET_CATEGORY,
  GRANT_TYPE,
  type BudgetCategory,
} from "@shared/constants/bank.const";
import { BUDGET_FIELDS } from "@shared/constants/bankYearFields.const";
import type { BankYearBudget } from "@shared/validation/bankYear.schema";
import { formatAmount, formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { GRANT_FILL_STYLE } from "../../../components/ui/grantStyles";
import { BUDGET_SOURCES, budgetTotals } from "../budgetTotals";
import { BAND_STYLE, SECTION_TITLE_STYLE } from "./bankPageStyles";

const GRANT_TYPES = Object.values(GRANT_TYPE);

function PlanCard({ title, fillStyle, children }: { title: string; fillStyle: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="min-w-0 overflow-hidden rounded-panel border border-divider bg-card">
      <div aria-hidden="true" className={`h-2 ${fillStyle}`} />
      <div className="p-5 sm:p-6">
        <h3 id={titleId} className="mb-3 font-heading text-lg font-bold">
          {title}
        </h3>
        <dl className="divide-y divide-divider">{children}</dl>
      </div>
    </section>
  );
}

function PlanRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
      <dt className="text-base text-muted">{label}</dt>
      <dd className="text-base font-bold tabular-nums">{value}</dd>
    </div>
  );
}

/** Udio općine i Fondacije Mozaik u planu jedne namjene. */
function SourceRows({ budget, category }: { budget: BankYearBudget; category: BudgetCategory }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const percents = sourcePercents(
    budget[BUDGET_FIELDS[BUDGET_SOURCE.OOG][category]],
    budget[BUDGET_FIELDS[BUDGET_SOURCE.FM][category]],
  );
  return (
    <>
      {BUDGET_SOURCES.map((source) => (
        <PlanRow
          key={source}
          label={t(`grants.source.${source}`, { percent: percents[source] })}
          value={formatAmount(budget[BUDGET_FIELDS[source][category]] ?? 0)}
        />
      ))}
    </>
  );
}

/** Plan godine: broj i budžet grantova po vrsti, budžet za razvoj vještina i ukupno za grantove. */
export function GrantPlanSection({ yearData: { plannedGrants, budget } }: { yearData: PublicBankYear }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const titleId = useId();
  const { ofCategory } = budgetTotals(budget);
  const grantCount = GRANT_TYPES.reduce((sum, type) => sum + (plannedGrants[type] ?? 0), 0);
  const grantBudget = GRANT_TYPES.reduce((sum, type) => sum + ofCategory(GRANT_BUDGET_CATEGORY[type]), 0);

  return (
    <section aria-labelledby={titleId} className={`${BAND_STYLE} before:bg-surface`}>
      <h2 id={titleId} className={SECTION_TITLE_STYLE}>
        {t("grants.title")}
      </h2>
      <div className="grid gap-3 @3xl:grid-cols-2">
        {GRANT_TYPES.map((type) => (
          <PlanCard key={type} title={t(`grants.${type}`)} fillStyle={GRANT_FILL_STYLE[type]}>
            <PlanRow label={t("grants.plannedCount")} value={formatCount(plannedGrants[type] ?? 0)} />
            <PlanRow label={t("grants.plannedBudget")} value={formatAmount(ofCategory(GRANT_BUDGET_CATEGORY[type]))} />
            <SourceRows budget={budget} category={GRANT_BUDGET_CATEGORY[type]} />
          </PlanCard>
        ))}
        <PlanCard title={t("grants.skills")} fillStyle="bg-navy">
          <PlanRow label={t("grants.total")} value={formatAmount(ofCategory(BUDGET_CATEGORY.PROGRAM))} />
          <SourceRows budget={budget} category={BUDGET_CATEGORY.PROGRAM} />
        </PlanCard>
        <PlanCard title={t("grants.total")} fillStyle="bg-accent">
          <PlanRow label={t("grants.totalCount")} value={formatCount(grantCount)} />
          <PlanRow label={t("grants.totalBudget")} value={formatAmount(grantBudget)} />
        </PlanCard>
      </div>
    </section>
  );
}
