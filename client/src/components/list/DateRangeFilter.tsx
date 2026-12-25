import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { DayPicker, type DateRange, type Locale as CalendarLocale } from "react-day-picker";
import { bs, enUS } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { currentLocale } from "../../i18n/currentLocale";
import { formatDate } from "../../i18n/formatDate";
import { twoDigits } from "../form/dateParts";
import { WIDE_STYLE } from "./filterStyles";
import { describeRange, RangePopover, type Range } from "./RangePopover";

const CALENDAR_LOCALE: Record<Locale, CalendarLocale> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: enUS,
};
/** Dodirna površina od 44 px; samo na ekranu užem od 360 px dan se suzi, da sedam dana stane u karticu. */
const DAY_SIZE = "min(2.75rem, calc((100vw - 3.25rem) / 7))";
/** Kroz `style`, jer stilovi kalendara nadjačavaju klase. */
const CALENDAR_STYLE: CSSProperties & Record<`--rdp-${string}`, string> = {
  "--rdp-accent-color": "var(--color-brand-strong)",
  "--rdp-accent-background-color": "var(--color-surface)",
  "--rdp-day-width": DAY_SIZE,
  "--rdp-day-height": DAY_SIZE,
  "--rdp-day_button-width": DAY_SIZE,
  "--rdp-day_button-height": DAY_SIZE,
  "--rdp-nav_button-width": "var(--spacing-touch)",
  "--rdp-nav_button-height": "var(--spacing-touch)",
};

/** Lokalna ponoć, da se dan ne pomjeri zbog vremenske zone. */
const toDay = (date: string | undefined) => (date === undefined ? undefined : new Date(`${date}T00:00:00`));
const toDate = (day: Date | undefined) =>
  day === undefined ? undefined : `${day.getFullYear()}-${twoDigits(day.getMonth() + 1)}-${twoDigits(day.getDate())}`;
const toText = (date: string | undefined) => (date === undefined ? undefined : formatDate(date));

interface DateRangeFilterProps extends Range {
  label: string;
  onChange: (range: Range) => void;
}

/**
 * Jedno polje za raspon datuma: prvi klik u kalendaru bira početak (lista je tada „od“ tog dana), drugi kraj,
 * a naredni počinje novi raspon.
 */
export function DateRangeFilter({ label, from, to, onChange }: DateRangeFilterProps) {
  const { t } = useTranslation();
  const selected: DateRange = { from: toDay(from), to: toDay(to) };

  return (
    <div className={WIDE_STYLE}>
      <RangePopover
        label={label}
        text={describeRange(toText(from), toText(to), t)}
        isEmpty={from === undefined && to === undefined}
        onClear={() => onChange({ from: undefined, to: undefined })}
      >
        <DayPicker
          mode="range"
          resetOnSelect
          locale={CALENDAR_LOCALE[currentLocale()]}
          selected={selected}
          defaultMonth={selected.to ?? selected.from}
          // Klik na izabran dan kalendar javlja kao prazan raspon; i tada počinje novi, od tog dana.
          onSelect={(range, day) => onChange({ from: toDate(range?.from ?? day), to: toDate(range?.to) })}
          className="mx-auto w-fit"
          style={CALENDAR_STYLE}
          modifiersClassNames={{ today: "underline" }}
        />
      </RangePopover>
    </div>
  );
}
