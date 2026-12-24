import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { BankListItem, BankYear } from "@shared/api/bankContract";
import { BUDGET_FIELDS } from "@shared/constants/bankYearFields.const";
import { Alert } from "../../../components/ui/Alert";
import { Dialog } from "../../../components/ui/Dialog";
import { Detail } from "../../../components/ui/DetailList";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useLeaveGuard } from "../../../components/ui/useLeaveGuard";
import { formatAmount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { YearTeamTab } from "../team/components/YearTeamTab";
import { useBankTeam } from "../team/useBankTeam";
import type { BankYearRef } from "../banks.api";
import { YEAR_PART, yearState, type YearPart } from "../bankYears";
import { useBankYear } from "../useBankYear";
import { useSaveBankYear } from "../useBankYearForms";
import { BankYearButtons } from "./BankYearButtons";
import { BudgetPlan } from "./BudgetPlan";
import { YearBudgetTab } from "./YearBudgetTab";
import { YearDetailsTab } from "./YearDetailsTab";
import { YearDetailsView } from "./YearDetailsView";

const PART_STYLE =
  "min-h-touch border-b-3 border-transparent px-3 font-semibold text-muted hover:text-ink aria-pressed:border-brand-strong aria-pressed:text-brand-strong md:min-h-control";

interface BankYearDialogProps {
  bank: BankListItem;
  year: number;
  initialPart?: YearPart;
  /** Npr. da je godina upravo dodana. */
  initialMessage?: string;
  onOpenYear: (year: number) => void;
  onAddYear?: () => void;
  onClose: () => void;
}

/** Panel jedne godine banke; poslije čuvanja ostaje otvoren. */
export function BankYearDialog(props: BankYearDialogProps) {
  const { bank, year, initialPart = YEAR_PART.DETAILS, initialMessage, onOpenYear, onAddYear, onClose } = props;
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const [part, setPart] = useState<YearPart>(initialPart);
  const [message, setMessage] = useState<string | null>(initialMessage ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const { setHasChanges, leave, question } = useLeaveGuard();
  const ref: BankYearRef = { id: bank.id, year };
  const { data, error, refetch } = useBankYear(ref);
  const { data: team } = useBankTeam(ref);
  const bankName = t("name", { place: bank.place });

  async function save(send: () => Promise<void>, done: string): Promise<void> {
    setIsSaving(true);
    setMessage(null);
    try {
      await send();
      setMessage(done);
    } finally {
      setIsSaving(false);
    }
  }

  /** Dok traje čuvanje panel ostaje na istom mjestu, da poruka o uspjehu ili grešci stigne tamo gdje pripada. */
  function leaveWhenSaved(action: () => void): void {
    if (!isSaving) leave(action);
  }

  /** Prelazak na drugi dio ili godinu briše poruku o ranijem čuvanju. */
  function move(action: () => void): void {
    leaveWhenSaved(() => {
      setMessage(null);
      action();
    });
  }

  // Stalna funkcija: forma je zove samo kad izmjene nastanu ili nestanu, pa ne briše poruku o čuvanju.
  const trackChanges = useCallback(
    (hasChanges: boolean) => {
      setHasChanges(hasChanges);
      if (hasChanges) setMessage(null);
    },
    [setHasChanges],
  );

  return (
    <>
      <Dialog
        title={bankName}
        eyebrow={`${t("year.title", { year })} · ${t(`year.state.${yearState(year)}`)}`}
        layout="panel"
        onClose={() => leaveWhenSaved(onClose)}
      >
        <BankYearButtons
          bankName={bankName}
          years={bank.years}
          activeYear={year}
          onOpen={(next) => next !== year && move(() => onOpenYear(next))}
          onAdd={onAddYear && (() => move(onAddYear))}
        />
        <div role="group" aria-label={t("year.parts")} className="mt-3 mb-5 flex gap-1 border-b border-divider">
          {Object.values(YEAR_PART).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === part}
              onClick={() => item !== part && move(() => setPart(item))}
              className={PART_STYLE}
            >
              {t(`year.${item}`)}
              {item === YEAR_PART.TEAM && team && ` (${team.length})`}
            </button>
          ))}
        </div>
        <Alert tone="success">{message}</Alert>
        {part === YEAR_PART.TEAM ? (
          <YearTeamTab key={year} bank={bank} year={year} onSave={save} onRemoved={setMessage} />
        ) : data ? (
          <YearContent key={year} yearRef={ref} data={data} part={part} onDirtyChange={trackChanges} onSave={save} />
        ) : error ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : (
          <LoadingState />
        )}
      </Dialog>
      {question}
    </>
  );
}

interface YearContentProps {
  yearRef: BankYearRef;
  data: BankYear;
  part: Exclude<YearPart, typeof YEAR_PART.TEAM>;
  onDirtyChange: (hasChanges: boolean) => void;
  /** Šalje izmjene i poslije uspjeha prikazuje poruku. */
  onSave: (send: () => Promise<void>, done: string) => Promise<void>;
}

function YearContent({ yearRef, data, part, onDirtyChange, onSave }: YearContentProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const canEdit = useCan(ACTION.BANKS_EDIT_YEAR);
  const { saveDetails, saveBudget } = useSaveBankYear(yearRef, data.version);
  const { details, budget, municipalityType } = data;

  if (part === YEAR_PART.DETAILS) {
    if (!canEdit) return <YearDetailsView details={details} municipalityType={municipalityType} />;
    return (
      <YearDetailsTab
        details={details}
        municipalityType={municipalityType}
        save={(input) => onSave(() => saveDetails(input), t("done.yearSaved"))}
        onDirtyChange={onDirtyChange}
      />
    );
  }
  if (!canEdit) {
    return (
      <BudgetPlan
        values={budget}
        renderAmount={(source, category) => {
          const amount = budget[BUDGET_FIELDS[source][category]];
          return (
            <dl>
              <Detail label={t(`budget.category.${category}`)}>{amount === null ? t("notEntered") : formatAmount(amount)}</Detail>
            </dl>
          );
        }}
      />
    );
  }
  return (
    <YearBudgetTab
      budget={budget}
      save={(input) => onSave(() => saveBudget(input), t("done.budgetSaved"))}
      onDirtyChange={onDirtyChange}
    />
  );
}
