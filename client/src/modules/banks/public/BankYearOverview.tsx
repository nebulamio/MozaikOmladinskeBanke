import { useTranslation } from "react-i18next";
import type { PublicBankYear } from "@shared/api/bankContract";
import type { MunicipalityType } from "@shared/constants/bank.const";
import { formatAmount, formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { budgetTotals } from "../budgetTotals";
import { mayorSection } from "../mayorSection";

const TILE_STYLE = "flex min-h-24 min-w-0 flex-col justify-end rounded-panel px-4 py-3.5";
const TILE_VALUE_STYLE = "font-heading text-2xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-3xl";

interface BankYearOverviewProps {
  yearData: PublicBankYear;
  municipalityType: MunicipalityType;
}

/** Ko predstavlja općinu, opis godine i dvije brojke. */
export function BankYearOverview({ yearData, municipalityType }: BankYearOverviewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { mayorName, representativeName, description, team, budget } = yearData;
  const people = [
    { label: tBanks(mayorSection(municipalityType)), name: mayorName },
    { label: tBanks("year.section.representative"), name: representativeName },
  ];

  return (
    <div className="grid gap-3 pb-9 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <dl className="grid content-start gap-5 rounded-panel border border-divider bg-card p-5 sm:grid-cols-2 sm:p-7">
        {people.map(({ label, name }) => (
          <div key={label} className="min-w-0">
            <dt className="text-hint text-muted">{label}</dt>
            <dd className="text-lg font-semibold wrap-anywhere">{name ?? t("notEntered")}</dd>
          </div>
        ))}
        {description && (
          <div className="min-w-0 sm:col-span-full">
            <dt className="text-hint text-muted">{t("description")}</dt>
            <dd className="text-base whitespace-pre-line wrap-anywhere">{description}</dd>
          </div>
        )}
      </dl>
      <ul className="grid gap-3 sm:grid-cols-2 @4xl:grid-cols-1">
        <li className={`${TILE_STYLE} bg-brand-strong text-on-brand`}>
          <p className={TILE_VALUE_STYLE}>{formatCount(team.length)}</p>
          <p className="text-base">{t("stat.team")}</p>
        </li>
        <li className={`${TILE_STYLE} bg-accent text-ink`}>
          <p className={TILE_VALUE_STYLE}>{formatAmount(budgetTotals(budget).all)}</p>
          <p className="text-base">{t("stat.budget")}</p>
        </li>
      </ul>
    </div>
  );
}
