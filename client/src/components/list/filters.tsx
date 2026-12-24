import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SEARCH_MAX_LENGTH } from "@shared/constants/list.const";
import { INPUT_STYLE } from "../form/inputStyles";
import { preventEnterSubmit } from "../form/preventEnterSubmit";
import { useDelayedText } from "../form/useDelayedText";
import { SearchIcon } from "../ui/icons";

const FILTER_STYLE = `${INPUT_STYLE} md:min-h-control`;
/** Isti izgled kao zaglavlje tabele. */
const LABEL_STYLE = "mb-1.5 block text-xs font-semibold tracking-wider text-muted uppercase";
/** Pretraga i raspon zauzimaju dvije kolone. */
const WIDE_STYLE = "min-w-0 @md:col-span-2";

interface FilterBarProps {
  children: ReactNode;
  /** Glavna radnja ekrana, npr. novi zapis. */
  action?: ReactNode;
}

/** Filteri u vrhu kartice s listom, u jednakim kolonama: jedna, dvije, četiri ili šest, prema širini kartice. */
export function FilterBar({ children, action }: FilterBarProps) {
  return (
    <div className="@container border-b border-divider">
      <div className="grid items-start gap-x-3 gap-y-3.5 p-3.5 @md:grid-cols-2 @2xl:grid-cols-4 @5xl:grid-cols-6">
        {action && (
          // Prva i na ekranu i za tastaturu: na uskom ekranu iznad filtera, a na širokom gore desno, u ravni s poljima.
          <div className="flex flex-col self-end @md:col-span-2 @2xl:col-span-1 @2xl:col-start-[-2] @2xl:row-start-1 @2xl:items-end @2xl:whitespace-nowrap">
            {action}
          </div>
        )}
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

interface SelectInputProps extends Omit<SelectFilterProps, "label">, FieldProps {}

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

type FieldProps = Pick<ComponentPropsWithoutRef<"input">, "id" | "aria-label" | "aria-invalid" | "aria-describedby">;

interface Range {
  from: string | undefined;
  to: string | undefined;
}

interface RangeFilterProps extends Range {
  label: string;
  /** Poruka kad je „od“ poslije „do“. */
  reversedText: string;
  onChange: (range: Range) => void;
}

interface RangeGroupProps extends Pick<RangeFilterProps, "label" | "reversedText"> {
  isReversed: boolean;
  from: (props: FieldProps) => ReactNode;
  to: (props: FieldProps) => ReactNode;
}

/** Dva polja pod jednim natpisom; oba kraja raspona su uključena. */
function RangeGroup({ label, reversedText, isReversed, from, to }: RangeGroupProps) {
  const { t } = useTranslation();
  const labelId = useId();
  const errorId = useId();
  const errorProps = { "aria-invalid": isReversed, "aria-describedby": isReversed ? errorId : undefined };
  return (
    <div role="group" aria-labelledby={labelId} className={WIDE_STYLE}>
      <span id={labelId} className={LABEL_STYLE}>
        {label}
      </span>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
        {from({ ...errorProps, "aria-label": t("list.from") })}
        <span aria-hidden="true" className="text-muted">
          –
        </span>
        {to({ ...errorProps, "aria-label": t("list.to") })}
      </div>
      {/* Ne prekida čitač ekrana: dok se godina kuca, raspon je nakratko obrnut. */}
      <div aria-live="polite">
        {isReversed && (
          <p id={errorId} className="mt-1.5 text-hint font-medium text-danger">
            {reversedText}
          </p>
        )}
      </div>
    </div>
  );
}

/** Raspon izabran iz spiska, npr. godina rođenja; vrijednosti su iste dužine, pa se porede kao tekst. */
export function SelectRangeFilter({
  label,
  reversedText,
  options,
  from,
  to,
  onChange,
}: RangeFilterProps & Pick<SelectFilterProps, "options">) {
  const { t } = useTranslation();
  return (
    <RangeGroup
      label={label}
      reversedText={reversedText}
      isReversed={isRangeReversed({ from, to })}
      from={(props) => (
        <SelectInput
          {...props}
          emptyLabel={t("list.from")}
          options={options}
          value={from}
          onChange={(value) => onChange({ from: value, to })}
        />
      )}
      to={(props) => (
        <SelectInput
          {...props}
          emptyLabel={t("list.to")}
          options={options}
          value={to}
          onChange={(value) => onChange({ from, to: value })}
        />
      )}
    />
  );
}

/** Datumi su `YYYY-MM-DD`. */
export function DateRangeFilter({ label, from, to, onChange }: Omit<RangeFilterProps, "reversedText">) {
  const { t } = useTranslation();
  // `min` i `max` ograničavaju samo kalendar, ne i upis tastaturom.
  return (
    <RangeGroup
      label={label}
      reversedText={t("list.dateRangeReversed")}
      isReversed={isRangeReversed({ from, to })}
      from={(props) => <DateInput {...props} max={to} value={from} onChange={(date) => onChange({ from: date, to })} />}
      to={(props) => <DateInput {...props} min={from} value={to} onChange={(date) => onChange({ from, to: date })} />}
    />
  );
}

const isRangeReversed = ({ from, to }: Range) => from !== undefined && to !== undefined && from > to;

interface DateInputProps extends FieldProps, Pick<ComponentPropsWithoutRef<"input">, "min" | "max"> {
  value: string | undefined;
  onChange: (date: string | undefined) => void;
}

function DateInput({ value, onChange, ...props }: DateInputProps) {
  return (
    <input
      {...props}
      type="date"
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value || undefined)}
      className={FILTER_STYLE}
    />
  );
}
