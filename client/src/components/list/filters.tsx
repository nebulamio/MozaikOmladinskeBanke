import { useEffect, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SEARCH_MAX_LENGTH } from "@shared/constants/list.const";
import { INPUT_STYLE } from "../form/inputStyles";
import { SearchIcon } from "../ui/icons";

const SEARCH_DELAY_MS = 300;

const FILTER_STYLE = `${INPUT_STYLE} md:min-h-control`;

interface FilterBarProps {
  children: ReactNode;
  /** Glavna radnja ekrana, npr. novi zapis. */
  action?: ReactNode;
}

/** Filteri u vrhu kartice s listom; na uskom ekranu idu jedan ispod drugog. */
export function FilterBar({ children, action }: FilterBarProps) {
  return (
    <div className="flex flex-col gap-2.5 border-b border-divider p-3.5 sm:flex-row sm:flex-wrap sm:items-center">
      {children}
      {action && <div className="flex flex-col sm:ml-auto">{action}</div>}
    </div>
  );
}

interface SearchFilterProps {
  /** Po čemu se traži, npr. „Traži po imenu ili emailu“. */
  placeholder: string;
  onChange: (text: string | undefined) => void;
}

/** Javlja upisani tekst tek kad kucanje stane, da se ne šalje zahtjev za svako slovo. */
export function SearchFilter({ placeholder, onChange }: SearchFilterProps) {
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function schedule(text: string): void {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onChange(text.trim() || undefined), SEARCH_DELAY_MS);
  }

  return (
    <div className="relative w-full sm:w-64">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        maxLength={SEARCH_MAX_LENGTH}
        onChange={(event) => schedule(event.target.value)}
        className={`${FILTER_STYLE} pl-9`}
      />
    </div>
  );
}

interface SelectFilterProps {
  label: string;
  /** Natpis kad ništa nije izabrano, npr. „Svi paketi“; na ekranu zamjenjuje naziv filtera. */
  emptyLabel: string;
  options: readonly { value: string; label: string }[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

export function SelectFilter({ label, emptyLabel, options, value, onChange }: SelectFilterProps) {
  return (
    <div className="w-full sm:w-44">
      <select
        aria-label={label}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || undefined)}
        className={FILTER_STYLE}
      >
        <option value="">{emptyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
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
  const labelId = useId();
  const errorId = useId();
  // `min` i `max` ograničavaju samo kalendar, ne i upis tastaturom.
  const isReversed = from !== undefined && to !== undefined && from > to;
  const errorProps = { "aria-invalid": isReversed, "aria-describedby": isReversed ? errorId : undefined };
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span id={labelId} className="w-full text-hint text-muted sm:w-auto">
        {label}
      </span>
      <DateInput label={t("list.from")} {...errorProps} max={to} value={from} onChange={(date) => onChange({ from: date, to })} />
      <DateInput label={t("list.to")} {...errorProps} min={from} value={to} onChange={(date) => onChange({ from, to: date })} />
      {isReversed && (
        <p id={errorId} className="w-full text-hint font-medium text-danger">
          {t("list.dateRangeReversed")}
        </p>
      )}
    </div>
  );
}

interface DateInputProps extends Pick<
  ComponentPropsWithoutRef<"input">,
  "min" | "max" | "aria-invalid" | "aria-describedby"
> {
  label: string;
  value: string | undefined;
  onChange: (date: string | undefined) => void;
}

function DateInput({ label, value, onChange, ...props }: DateInputProps) {
  return (
    <label className="flex w-full min-w-0 items-center gap-2 text-hint text-muted sm:w-auto">
      <span className="min-w-5">{label}</span>
      <input
        {...props}
        type="date"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || undefined)}
        className={FILTER_STYLE}
      />
    </label>
  );
}
