import type { CSSProperties } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { DayPicker, type DateRange, type Locale as CalendarLocale } from "react-day-picker";
import { bs, enUS } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@shared/constants/locale.const";
import { formatDate } from "../../i18n/formatDate";
import { BUTTON_STYLE } from "../ui/buttonStyles";
import { CalendarIcon } from "../ui/icons";
import { Popover } from "../ui/Popover";
import { FILTER_STYLE, LABEL_STYLE, WIDE_STYLE } from "./filterStyles";
import type { Range } from "./filters";

const CALENDAR_LOCALE: Record<Locale, CalendarLocale> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: enUS,
};
/** Boje aplikacije i dani koji stanu u karticu i na najužem telefonu. Kroz `style`, jer stilovi kalendara nadjačavaju klase. */
const CALENDAR_STYLE: CSSProperties & Record<`--rdp-${string}`, string> = {
  "--rdp-accent-color": "var(--color-brand-strong)",
  "--rdp-accent-background-color": "var(--color-surface)",
  "--rdp-day-width": "2.375rem",
  "--rdp-day-height": "2.5rem",
  "--rdp-day_button-width": "2.375rem",
  "--rdp-day_button-height": "2.375rem",
};
const DATE_PART_LENGTH = 2;

/** Lokalna ponoć, da se dan ne pomjeri zbog vremenske zone. */
const toDay = (date: string | undefined) => (date === undefined ? undefined : new Date(`${date}T00:00:00`));

const pad = (value: number) => String(value).padStart(DATE_PART_LENGTH, "0");
const toDate = (day: Date | undefined) =>
  day === undefined ? undefined : `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;

interface DateRangeFilterProps extends Range {
  label: string;
  onChange: (range: Range) => void;
}

/**
 * Jedno polje za raspon datuma: prvi klik u kalendaru bira početak (lista je tada „od“ tog dana), drugi kraj,
 * a naredni počinje novi raspon. Datumi su `YYYY-MM-DD`, oba uključena.
 */
export function DateRangeFilter({ label, from, to, onChange }: DateRangeFilterProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === LOCALES.EN ? LOCALES.EN : DEFAULT_LOCALE;
  const selected: DateRange = { from: toDay(from), to: toDay(to) };
  const text = describeRange({ from, to }, t);

  return (
    <div className={WIDE_STYLE}>
      <span className={LABEL_STYLE}>{label}</span>
      <Popover
        anchor="field"
        panelLabel={label}
        label={t("list.dateRangeLabel", { label, range: text })}
        buttonClassName={`${FILTER_STYLE} flex items-center justify-between gap-2 text-left`}
        trigger={
          <>
            <span className={`truncate ${from === undefined && to === undefined ? "text-muted" : ""}`}>{text}</span>
            <CalendarIcon className="size-4 shrink-0 text-muted" />
          </>
        }
      >
        {(close) => (
          <div className="p-3">
            <DayPicker
              mode="range"
              resetOnSelect
              locale={CALENDAR_LOCALE[locale]}
              selected={selected}
              defaultMonth={selected.to ?? selected.from}
              onSelect={(range) => onChange({ from: toDate(range?.from), to: toDate(range?.to) })}
              className="mx-auto w-fit"
              style={CALENDAR_STYLE}
              modifiersClassNames={{ today: "underline" }}
            />
            <div className="mt-2 flex justify-between gap-2 border-t border-soft pt-3">
              <button
                type="button"
                onClick={() => onChange({ from: undefined, to: undefined })}
                className={BUTTON_STYLE.secondary}
              >
                {t("list.dateRangeClear")}
              </button>
              <button type="button" onClick={close} className={BUTTON_STYLE.primary}>
                {t("list.dateRangeDone")}
              </button>
            </div>
          </div>
        )}
      </Popover>
    </div>
  );
}

function describeRange({ from, to }: Range, t: TFunction): string {
  if (from === undefined && to === undefined) return t("list.allDates");
  if (from === undefined || to === undefined) {
    return from === undefined
      ? t("list.dateUntil", { date: formatDate(to ?? "") })
      : t("list.dateSince", { date: formatDate(from) });
  }
  return from === to ? formatDate(from) : t("list.dateRange", { from: formatDate(from), to: formatDate(to) });
}
