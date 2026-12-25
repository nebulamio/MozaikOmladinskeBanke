import { useTranslation } from "react-i18next";
import type { GrantType } from "@shared/constants/bank.const";
import { formatWholeAmount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface BankCardProps {
  /** Puni naziv, npr. „Omladinska banka Zvornik“. */
  name: string;
  place: string;
  /** Plan banke za godinu i vrstu granta poziva. */
  budget: number;
  grantType: GrantType;
  isAcceptingApplications: boolean;
}

/** Banka poziva: naziv i budžet. Banke još nemaju grb, pa na njegovom mjestu stoji prvo slovo mjesta. */
export function BankCard({ name, place, budget, grantType, isAcceptingApplications }: BankCardProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const [initial = ""] = [...place];
  return (
    <li className="flex items-start gap-3 rounded-card bg-card p-4.5 text-ink">
      <span
        aria-hidden="true"
        className="grid size-11.5 shrink-0 place-items-center rounded-field bg-initials font-heading text-base font-bold text-brand-deep"
      >
        {initial.toLocaleUpperCase()}
      </span>
      <div className="min-w-0 space-y-0.5">
        <h3 className="font-heading text-base leading-snug font-semibold wrap-anywhere">{name}</h3>
        <p className="text-base font-bold">{formatWholeAmount(budget)}</p>
        <p className="text-hint text-muted">{t(`banks.budget.${grantType}`)}</p>
        {!isAcceptingApplications && <p className="pt-1.5 text-hint font-semibold">{t("banks.inactive")}</p>}
      </div>
    </li>
  );
}
