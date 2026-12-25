import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { DAY_OPTIONS, getBirthYearOptions, MONTHS, twoDigits } from "../../components/form/dateParts";
import { SelectInput } from "../../components/form/SelectInput";
import { LABEL_STYLE, WIDE_STYLE } from "../../components/list/filterStyles";
import { describeRange, RangePopover, type Range } from "../../components/list/RangePopover";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

const EMPTY = { year: "", month: "", day: "" };
type Parts = typeof EMPTY;
type Edge = keyof Range;
const EDGES = ["from", "to"] as const satisfies readonly Edge[];

const FIRST = { month: "01", day: "01" } as const;
const LAST_MONTH = "12";

/** Dan 0 narednog mjeseca je zadnji dan ovog. */
const daysIn = (year: string, month: string) => new Date(Number(year), Number(month), 0).getDate();

/** Mjesec važi samo uz godinu, a dan samo uz mjesec i ne prelazi zadnji dan tog mjeseca. */
function tidy({ year, month, day }: Parts): Parts {
  if (!year) return EMPTY;
  if (!month || !day) return { year, month, day: "" };
  return { year, month, day: twoDigits(Math.min(Number(day), daysIn(year, month))) };
}

/** Bez mjeseca i dana raspon pokriva cijelu godinu, a bez dana cijeli mjesec. */
function toDate({ year, month, day }: Parts, edge: Edge): string | undefined {
  if (!year) return undefined;
  const isStart = edge === "from";
  const fullMonth = month || (isStart ? FIRST.month : LAST_MONTH);
  const fullDay = day || (isStart ? FIRST.day : twoDigits(daysIn(year, fullMonth)));
  return [year, fullMonth, fullDay].join("-");
}

const isReversedRange = ({ from, to }: Range) => from !== undefined && to !== undefined && from > to;

interface BirthRangeFilterProps {
  label: string;
  onChange: (range: Range) => void;
}

/** Raspon datuma rođenja u jednom polju: dovoljna je godina, a mjesec i dan ga sužavaju. */
export function BirthRangeFilter({ label, onChange }: BirthRangeFilterProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { t: tCommon } = useTranslation();
  const errorId = useId();
  const [parts, setParts] = useState<Record<Edge, Parts>>({ from: EMPTY, to: EMPTY });
  const range = { from: toDate(parts.from, "from"), to: toDate(parts.to, "to") };
  const isReversed = isReversedRange(range);

  function change(next: Record<Edge, Parts>): void {
    setParts(next);
    const changed = { from: toDate(next.from, "from"), to: toDate(next.to, "to") };
    // Obrnut raspon ima poruku uz polje; lista do ispravke ostaje kakva je bila.
    if (!isReversedRange(changed)) onChange(changed);
  }

  function describe(edge: Edge): string | undefined {
    const { year, month, day } = parts[edge];
    if (!year) return undefined;
    if (!month) return t("birth.year", { year });
    if (!day) return t("birth.month", { month: Number(month), year });
    return t("birth.day", { day: Number(day), month: Number(month), year });
  }

  return (
    <div className={WIDE_STYLE}>
      <RangePopover
        label={label}
        text={describeRange(describe("from"), describe("to"), tCommon)}
        isEmpty={range.from === undefined && range.to === undefined}
        error={isReversed ? t("birth.reversed") : undefined}
        onClear={() => change({ from: EMPTY, to: EMPTY })}
      >
        {EDGES.map((edge) => (
          <PartsSelects
            key={edge}
            legend={t(`birth.${edge}`)}
            parts={parts[edge]}
            isInvalid={isReversed}
            errorId={errorId}
            onChange={(changed) => change({ ...parts, [edge]: tidy(changed) })}
          />
        ))}
      </RangePopover>
      {/* Uz polje, da se vidi i kad je kartica zatvorena; ne prekida čitač ekrana dok se bira. */}
      <div aria-live="polite">
        {isReversed && (
          <p id={errorId} className="mt-1.5 text-hint font-medium text-danger">
            {t("birth.reversed")}
          </p>
        )}
      </div>
    </div>
  );
}

interface PartsSelectsProps {
  legend: string;
  parts: Parts;
  isInvalid: boolean;
  errorId: string;
  onChange: (parts: Parts) => void;
}

function PartsSelects({ legend, parts, isInvalid, errorId, onChange }: PartsSelectsProps) {
  const { t } = useTranslation();
  const { year, month, day } = parts;
  const control = {
    "aria-required": false,
    "aria-invalid": isInvalid,
    "aria-describedby": isInvalid ? errorId : undefined,
  };
  const dayCount = year && month ? daysIn(year, month) : DAY_OPTIONS.length;

  return (
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className={LABEL_STYLE}>{legend}</legend>
      <div className="col-span-2">
        <SelectInput
          {...control}
          placeholder={t("field.selectYear")}
          options={getBirthYearOptions()}
          value={year}
          onChange={(event) => onChange({ ...parts, year: event.target.value })}
        />
      </div>
      <SelectInput
        {...control}
        placeholder={t("field.selectMonth")}
        options={MONTHS.map((value) => ({ value, label: t(`month.${value}`) }))}
        disabled={!year}
        value={month}
        onChange={(event) => onChange({ ...parts, month: event.target.value })}
      />
      <SelectInput
        {...control}
        placeholder={t("field.selectDay")}
        options={DAY_OPTIONS.slice(0, dayCount)}
        disabled={!month}
        value={day}
        onChange={(event) => onChange({ ...parts, day: event.target.value })}
      />
    </fieldset>
  );
}
