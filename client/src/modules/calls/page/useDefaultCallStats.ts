import { useTranslation } from "react-i18next";
import type { PublicCall } from "@shared/api/callContract";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import type { CallPageContent } from "@shared/validation/callPage.schema";
import { formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

type CallStat = CallPageContent["stats"][number];

/** Brojke iz podataka poziva: budžet, broj banaka i godine. Važe za svako polje koje osoba koja uređuje ostavi prazno. */
export function useDefaultCallStats(call: PublicCall): [CallStat, CallStat, CallStat] {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const { grantType, budget, bankCount, minAge, maxAge } = call;
  // Plavi poziv, kao u starom sistemu, navodi samo donju granicu godina.
  const hasAgeRange = grantType === GRANT_TYPE.ORANGE && maxAge !== null;
  return [
    { value: formatCount(Math.round(budget)), label: t(`stat.budget.${grantType}`) },
    { value: formatCount(bankCount), label: t("stat.banks", { count: bankCount }) },
    {
      value: hasAgeRange ? t("stat.ageRange", { min: minAge, max: maxAge }) : t("stat.ageFrom", { min: minAge }),
      label: t("stat.years"),
    },
  ];
}
