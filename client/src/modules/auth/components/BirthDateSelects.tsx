import { forwardRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { DAY_OPTIONS, getBirthYearOptions, MONTHS } from "../../../components/form/dateParts";
import type { GroupControlProps } from "../../../components/form/FieldGroup";
import { SelectInput } from "../../../components/form/SelectInput";

const EMPTY_PARTS = { year: "", month: "", day: "" };

/** Dijelovi sačuvanog datuma `YYYY-MM-DD`; bez njega su svi izbori prazni. */
function toParts(birthDate: string | undefined): typeof EMPTY_PARTS {
  const [year, month, day] = birthDate?.split("-") ?? [];
  return year && month && day ? { year, month, day } : EMPTY_PARTS;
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
        options={getBirthYearOptions()}
        autoComplete="bday-year"
        {...control}
        value={parts.year}
        onChange={(event) => change({ year: event.target.value })}
      />
    </div>
  );
});
