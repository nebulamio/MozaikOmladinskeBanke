import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { PublicBankDetails } from "@shared/api/bankContract";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BankTeamSection } from "./BankTeamSection";
import { BankYearOverview } from "./BankYearOverview";
import { GrantPlanSection } from "./GrantPlanSection";
import { fetchPublicBankYear } from "./publicBanks.api";

/** Podaci banke za izabranu godinu: općina i opis, tim i plan grantova. */
export function BankYearSections({ bank, year }: { bank: PublicBankDetails; year: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.banks.publicYear(bank.slug, year),
    queryFn: () => fetchPublicBankYear(bank.slug, year),
  });

  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  return (
    <section aria-label={t("yearData", { year })}>
      <BankYearOverview yearData={data} municipalityType={bank.municipalityType} />
      <BankTeamSection team={data.team} year={year} />
      <GrantPlanSection yearData={data} />
    </section>
  );
}
