import { useTranslation } from "react-i18next";
import type { GrantType } from "@shared/constants/bank.const";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { formatWholeAmount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BankLogo } from "../../banks/public/BankLogo";

interface BankCardProps {
  /** Puni naziv, npr. „Omladinska banka Zvornik“. */
  name: string;
  place: string;
  logo: PageImage | null;
  /** Plan banke za godinu i vrstu granta poziva. */
  budget: number;
  grantType: GrantType;
  isAcceptingApplications: boolean;
}

/** Banka poziva: logo, naziv i budžet. */
export function BankCard({ name, place, logo, budget, grantType, isAcceptingApplications }: BankCardProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  return (
    <li className="flex items-start gap-3 rounded-card bg-card p-4.5 text-ink">
      <BankLogo logo={logo} place={place} size="small" />
      <div className="min-w-0 space-y-0.5">
        <h3 className="font-heading text-base leading-snug font-semibold wrap-anywhere">{name}</h3>
        <p className="text-base font-bold">{formatWholeAmount(budget)}</p>
        <p className="text-hint text-muted">{t(`banks.budget.${grantType}`)}</p>
        {!isAcceptingApplications && <p className="pt-1.5 text-hint font-semibold">{t("banks.inactive")}</p>}
      </div>
    </li>
  );
}
