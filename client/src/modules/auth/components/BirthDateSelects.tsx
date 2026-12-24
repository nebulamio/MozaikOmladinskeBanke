import { forwardRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { BIRTH_YEAR_MIN, REGISTRATION_MIN_AGE_YEARS } from "@shared/constants/user.const";
import type { GroupControlProps } from "../../../components/form/FieldGroup";
import { SelectInput } from "../../../components/form/SelectInput";

const DAYS_IN_LONGEST_MONTH = 31;
/** Vrijednost je dio ISO datuma, a ujedno ključ naziva u katalogu. */
export const MONTHS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"] as const;
const EMPTY_PARTS = { year: "", month: "", day: "" };

/** Dijelovi sačuvanog datuma `YYYY-MM-DD`; bez njega su svi izbori prazni. */
function toParts(birthDate: string | undefined): typeof EMPTY_PARTS {
  const [year, month, day] = birthDate?.split("-") ?? [];
  return year && month && day ? { year, month, day } : EMPTY_PARTS;
}

export const twoDigits = (value: number) => String(value).padStart(2, "0");

export const DAY_OPTIONS = Array.from({ length: DAYS_IN_LONGEST_MONTH }, (_, index) => ({
  value: twoDigits(index + 1),
  label: String(index + 1),
}));

export function getYearOptions() {
  // Godina po UTC-u, kao u provjeri godina u `shared/validation/birthDate.ts`.
  const latestYear = new Date().getUTCFullYear() - REGISTRATION_MIN_AGE_YEARS;
  return Array.from({ length: latestYear - BIRTH_YEAR_MIN + 1 }, (_, index) => {
    const year = String(latestYear - index);
    return { value: year, label: year };
  });
}

interface BirthDateSelectsProps {
  /** `YYYY-MM-DD`, ili prazno dok nisu izabrana sva tri dijela. */
  onChange: (birthDate: string) => void;
  /** Sačuvan datum pri uređivanju. */
  defaultValue?: string;
  control: GroupControlProps;
}

export const BirthDateSelects = forwardRef<HTMLSelectElement, BirthDateSelectsProps>(function BirthDateSelects(
  { onChange, defaultValue, control },
  ref,
) {
  const { t } = useTranslation();
  const [parts, setParts] = useState(() => toParts(defaultValue));
  const monthOptions = MONTHS.map((month) => ({ value: month, label: t(`month.${month}`) }));

  function change(part: Partial<typeof EMPTY_PARTS>): void {
    const next = { ...parts, ...part };
    setParts(next);
    const { year, month, day } = next;
    onChange(year && month && day ? [year, month, day].join("-") : "");
  }

  return (
    <div className="flex flex-wrap gap-2 *:w-auto *:flex-auto *:shrink-0">
      <SelectInput
        ref={ref}
        placeholder={t("field.selectDay")}
        options={DAY_OPTIONS}
        autoComplete="bday-day"
        {...control}
        value={parts.day}
        onChange={(event) => change({ day: event.target.value })}
      />
      <SelectInput
        placeholder={t("field.selectMonth")}
        options={monthOptions}
        autoComplete="bday-month"
        {...control}
        value={parts.month}
        onChange={(event) => change({ month: event.target.value })}
      />
      <SelectInput
        placeholder={t("field.selectYear")}
        options={getYearOptions()}
        autoComplete="bday-year"
        {...control}
        value={parts.year}
        onChange={(event) => change({ year: event.target.value })}
      />
    </div>
  );
});
