import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { SelectInput } from "../../components/form/SelectInput";
import { FILTER_STYLE, LABEL_STYLE, WIDE_STYLE } from "../../components/list/filterStyles";
import type { Range } from "../../components/list/filters";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { CalendarIcon } from "../../components/ui/icons";
import { Popover } from "../../components/ui/Popover";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { DAY_OPTIONS, getYearOptions, MONTHS, twoDigits } from "../auth/components/BirthDateSelects";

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
  const isReversed = range.from !== undefined && range.to !== undefined && range.from > range.to;
  const text = describe();

  function change(next: Record<Edge, Parts>): void {
    setParts(next);
    onChange({ from: toDate(next.from, "from"), to: toDate(next.to, "to") });
  }

  function describe(): string {
    const [start, end] = EDGES.map((edge) => {
      const { year, month, day } = parts[edge];
      const monthKey = MONTHS.find((value) => value === month);
      if (!year) return undefined;
      if (!monthKey) return t("birth.year", { year });
      if (!day) return t("birth.month", { month: tCommon(`month.${monthKey}`), year });
      return t("birth.day", { day: Number(day), month: Number(month), year });
    });
    if (start === undefined && end === undefined) return tCommon("list.allDates");
    if (start === undefined) return tCommon("list.dateUntil", { date: end });
    if (end === undefined) return tCommon("list.dateSince", { date: start });
    return start === end ? start : tCommon("list.dateRange", { from: start, to: end });
  }

  return (
    <div className={WIDE_STYLE}>
      <span className={LABEL_STYLE}>{label}</span>
      <Popover
        anchor="field"
        panelLabel={label}
        label={tCommon("list.dateRangeLabel", { label, range: isReversed ? `${text}. ${t("birth.reversed")}` : text })}
        buttonClassName={`${FILTER_STYLE} flex items-center justify-between gap-2 text-left ${isReversed ? "border-danger" : ""}`}
        trigger={
          <>
            <span className={`truncate ${range.from === undefined && range.to === undefined ? "text-muted" : ""}`}>
              {text}
            </span>
            <CalendarIcon className="size-4 shrink-0 text-muted" />
          </>
        }
      >
        {(close) => (
          <div className="grid gap-3 p-3">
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
            <div className="flex justify-between gap-2 border-t border-soft pt-3">
              <button
                type="button"
                onClick={() => change({ from: EMPTY, to: EMPTY })}
                className={BUTTON_STYLE.secondary}
              >
                {tCommon("list.dateRangeClear")}
              </button>
              <button type="button" onClick={close} className={BUTTON_STYLE.primary}>
                {tCommon("list.dateRangeDone")}
              </button>
            </div>
          </div>
        )}
      </Popover>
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
          options={getYearOptions()}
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
