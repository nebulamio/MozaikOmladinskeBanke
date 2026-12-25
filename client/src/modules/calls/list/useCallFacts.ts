import { useTranslation } from "react-i18next";
import type { PublicCall } from "@shared/api/callContract";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import { CALL_STATUS } from "@shared/constants/call.const";
import { MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE } from "@shared/constants/time.const";
import { formatCount, formatWholeAmount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

export interface CallFact {
  key: string;
  /** Brojka; bez nje je činjenica samo tekst. */
  value?: string;
  label: string;
}

/** Od najveće: prikazuje se prva koja je puna barem jednom. */
const TIME_LEFT_UNITS = [
  { unit: "days", ms: MS_PER_DAY },
  { unit: "hours", ms: MS_PER_HOUR },
] as const;
const SMALLEST_UNIT = { unit: "minutes", ms: MS_PER_MINUTE } as const;

/** Šta kockice i kartica govore o pozivu; pravila prikaza su ista kao u starom sistemu. */
export function useCallFacts(call: PublicCall): CallFact[] {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const { status, applicationEndAt, budget, grantType, minTeamMembers, maxTeamMembers, minAge, maxAge } = call;
  const range = (min: number, max: number) => (min === max ? formatCount(min) : t("fact.range", { min, max }));
  const facts: CallFact[] = [];

  const timeLeft = status === CALL_STATUS.OPEN && applicationEndAt ? Date.parse(applicationEndAt) - Date.now() : 0;
  if (timeLeft > 0) {
    const { unit, ms } = TIME_LEFT_UNITS.find((candidate) => timeLeft >= candidate.ms) ?? SMALLEST_UNIT;
    // Zadnja minuta se ne prikazuje kao nula.
    const count = Math.max(1, Math.floor(timeLeft / ms));
    facts.push({ key: "timeLeft", value: formatCount(count), label: t(`timeLeft.${unit}`, { count }) });
  }
  if (budget > 0) facts.push({ key: "budget", value: formatWholeAmount(budget), label: t("fact.budget") });
  if (grantType === GRANT_TYPE.BLUE) {
    facts.push({ key: "businesses", label: t("fact.businesses") });
  } else if (minTeamMembers !== null && maxTeamMembers !== null) {
    facts.push({
      key: "team",
      value: range(minTeamMembers, maxTeamMembers),
      label: t("fact.team", { count: maxTeamMembers }),
    });
  }
  // Zakazan poziv kao u starom sistemu najavljuje samo donju granicu godina.
  facts.push(
    maxAge === null || status === CALL_STATUS.SCHEDULED
      ? { key: "age", value: t("fact.from", { min: minAge }), label: t("fact.ageFrom") }
      : { key: "age", value: range(minAge, maxAge), label: t("fact.age", { count: maxAge }) },
  );
  return facts;
}
