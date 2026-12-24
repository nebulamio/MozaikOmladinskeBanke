import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SEARCH_MAX_LENGTH } from "@shared/constants/list.const";
import { preventEnterSubmit } from "../form/preventEnterSubmit";
import { useDelayedText } from "../form/useDelayedText";
import { SearchIcon } from "../ui/icons";
import { FILTER_STYLE, LABEL_STYLE, WIDE_STYLE } from "./filterStyles";

interface FilterBarProps {
  children: ReactNode;
  /** Glavna radnja ekrana, npr. novi zapis. */
  action?: ReactNode;
}

/**
 * Filteri u vrhu kartice s listom, u jednakim kolonama: jedna, dvije, četiri ili šest, prema širini kartice.
 * Glavna radnja stoji u svom redu iznad njih, da se ne miješa s filterima.
 */
export function FilterBar({ children, action }: FilterBarProps) {
  return (
    <div className="@container border-b border-divider">
      {action && <div className="flex flex-col border-b border-divider p-3.5 sm:flex-row sm:justify-end">{action}</div>}
      <div className="grid items-start gap-x-3 gap-y-3.5 p-3.5 @md:grid-cols-2 @2xl:grid-cols-4 @5xl:grid-cols-6">
        {children}
      </div>
    </div>
  );
}

interface SearchFilterProps {
  /** Po čemu se traži, npr. „Traži po imenu ili emailu“. */
  placeholder: string;
  onChange: (text: string | undefined) => void;
}

export function SearchFilter({ placeholder, onChange }: SearchFilterProps) {
  const { t } = useTranslation();
  const id = useId();
  const schedule = useDelayedText((text) => onChange(text || undefined));

  return (
    <div className={WIDE_STYLE}>
      <label htmlFor={id} className={LABEL_STYLE}>
        {t("list.search")}
      </label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <input
          id={id}
          type="search"
          placeholder={placeholder}
          maxLength={SEARCH_MAX_LENGTH}
          onChange={(event) => schedule(event.target.value)}
          onKeyDown={preventEnterSubmit}
          className={`${FILTER_STYLE} pl-9`}
        />
      </div>
    </div>
  );
}

interface SelectFilterProps {
  label: string;
  /** Natpis kad ništa nije izabrano, npr. „Svi paketi“. Izostavljen kad je izbor obavezan. */
  emptyLabel?: string;
  options: readonly { value: string; label: string }[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

export function SelectFilter({ label, ...props }: SelectFilterProps) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_STYLE}>
        {label}
      </label>
      <SelectInput {...props} id={id} />
    </div>
  );
}

interface SelectInputProps extends Omit<SelectFilterProps, "label"> {
  id: string;
}

function SelectInput({ emptyLabel, options, value, onChange, ...props }: SelectInputProps) {
  return (
    <select
      {...props}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value || undefined)}
      className={FILTER_STYLE}
    >
      {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export interface Range {
  from: string | undefined;
  to: string | undefined;
}
