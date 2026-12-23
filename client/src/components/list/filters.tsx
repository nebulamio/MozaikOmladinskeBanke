import { useEffect, useId, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SEARCH_MAX_LENGTH } from "@shared/constants/list.const";
import { INPUT_STYLE } from "../form/inputStyles";

const SEARCH_DELAY_MS = 300;

/** Filteri iznad liste; na uskom ekranu idu jedan ispod drugog. */
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="mb-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{children}</div>;
}

function LabeledFilter({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

/** Javlja upisani tekst tek kad kucanje stane, da se ne šalje zahtjev za svako slovo. */
export function SearchFilter({ onChange }: { onChange: (text: string | undefined) => void }) {
  const { t } = useTranslation();
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function schedule(text: string): void {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onChange(text.trim() || undefined), SEARCH_DELAY_MS);
  }

  return (
    <LabeledFilter label={t("list.search")}>
      {(id) => (
        <input
          id={id}
          type="search"
          maxLength={SEARCH_MAX_LENGTH}
          onChange={(event) => schedule(event.target.value)}
          className={INPUT_STYLE}
        />
      )}
    </LabeledFilter>
  );
}

interface SelectFilterProps {
  label: string;
  /** Natpis kad ništa nije izabrano; zadano „Sve“. */
  emptyLabel?: string;
  options: readonly { value: string; label: string }[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

export function SelectFilter({ label, emptyLabel, options, value, onChange }: SelectFilterProps) {
  const { t } = useTranslation();
  return (
    <LabeledFilter label={label}>
      {(id) => (
        <select
          id={id}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value || undefined)}
          className={INPUT_STYLE}
        >
          <option value="">{emptyLabel ?? t("list.all")}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </LabeledFilter>
  );
}

interface DateRangeFilterProps {
  label: string;
  from: string | undefined;
  to: string | undefined;
  onChange: (range: { from: string | undefined; to: string | undefined }) => void;
}

/** Datumi su `YYYY-MM-DD`; oba kraja su uključena. */
export function DateRangeFilter({ label, from, to, onChange }: DateRangeFilterProps) {
  const { t } = useTranslation();
  const errorId = useId();
  // `min` i `max` ograničavaju samo kalendar, ne i upis tastaturom.
  const isReversed = from !== undefined && to !== undefined && from > to;
  const errorProps = { "aria-invalid": isReversed, "aria-describedby": isReversed ? errorId : undefined };
  return (
    <fieldset className="min-w-0 sm:col-span-2">
      <legend className="mb-1 font-semibold">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="date"
          aria-label={t("list.from")}
          {...errorProps}
          max={to}
          value={from ?? ""}
          onChange={(event) => onChange({ from: event.target.value || undefined, to })}
          className={INPUT_STYLE}
        />
        <input
          type="date"
          aria-label={t("list.to")}
          {...errorProps}
          min={from}
          value={to ?? ""}
          onChange={(event) => onChange({ from, to: event.target.value || undefined })}
          className={INPUT_STYLE}
        />
      </div>
      {isReversed && (
        <p id={errorId} className="mt-1 text-hint font-medium text-danger">
          {t("list.dateRangeReversed")}
        </p>
      )}
    </fieldset>
  );
}
