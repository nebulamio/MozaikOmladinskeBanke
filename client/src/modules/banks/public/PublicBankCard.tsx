import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { PublicBankListItem } from "@shared/api/bankContract";
import { bankPath } from "@shared/constants/bank.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BankLogo } from "./BankLogo";

/** Banka na javnoj listi; cijela kartica vodi na njenu stranicu. */
export function PublicBankCard({ bank: { slug, place, logo } }: { bank: PublicBankListItem }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  return (
    <li className="flex">
      <Link
        href={bankPath(slug)}
        className="flex w-full min-w-0 items-center gap-4 rounded-panel border border-divider bg-card p-4 transition-shadow hover:shadow-raised"
      >
        <BankLogo logo={logo} place={place} size="medium" />
        <span className="min-w-0 font-heading text-lg leading-snug font-semibold wrap-anywhere">{t("name", { place })}</span>
      </Link>
    </li>
  );
}
