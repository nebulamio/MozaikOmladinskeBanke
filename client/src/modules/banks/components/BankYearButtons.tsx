import { useTranslation } from "react-i18next";
import { PlusIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const YEAR_STYLE =
  "inline-flex min-h-touch min-w-touch items-center justify-center rounded-field border border-divider bg-card px-2.5 font-semibold tabular-nums text-ink transition-colors hover:border-brand hover:bg-surface aria-[current=true]:border-brand-strong aria-[current=true]:bg-brand-strong aria-[current=true]:text-on-brand md:min-h-8 md:min-w-8 md:text-hint";

interface BankYearButtonsProps {
  /** Puni naziv banke, za čitač ekrana. */
  bankName: string;
  years: readonly number[];
  /** Godina na koju se odnosi ostatak reda ili otvoreni prozor; ispunjena je bojom. */
  activeYear?: number;
  onOpen: (year: number) => void;
  /** Izostavljeno kad osoba ne može dodati godinu. */
  onAdd?: () => void;
}

/** Godine banke kao dugmad; plus dodaje sljedeću. */
export function BankYearButtons({ bankName, years, activeYear, onOpen, onAdd }: BankYearButtonsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  return (
    <ul aria-label={t("year.years")} className="flex flex-wrap gap-1.5 md:min-w-30">
      {years.map((year) => (
        <li key={year}>
          <button
            type="button"
            onClick={() => onOpen(year)}
            aria-current={year === activeYear}
            aria-label={t("year.open", { name: bankName, year })}
            className={YEAR_STYLE}
          >
            {year}
          </button>
        </li>
      ))}
      {onAdd && (
        <li>
          <button type="button" onClick={onAdd} aria-label={t("year.add", { name: bankName })} className={`${YEAR_STYLE} border-dashed border-field`}>
            <PlusIcon className="size-4" />
          </button>
        </li>
      )}
    </ul>
  );
}
